package com.sxlghw.meutreino.wear

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.Manifest
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.content.pm.ServiceInfo
import android.media.AudioAttributes
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager
import android.os.VibrationEffect
import android.os.VibrationAttributes
import android.os.Vibrator
import android.os.VibratorManager
import androidx.core.app.NotificationCompat
import androidx.core.app.ServiceCompat
import androidx.core.content.ContextCompat
import androidx.wear.ongoing.OngoingActivity
import androidx.wear.ongoing.Status
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.flow.collect
import kotlinx.coroutines.launch

/**
 * Keeps a user-started workout/activity session alive while the watch UI is not visible.
 * The rest countdown is owned here rather than by a Compose LaunchedEffect.
 */
class TrainingSessionService : Service() {
    companion object {
        private const val CHANNEL_ID = "meu_treino_active_session"
        private const val REST_ALERT_CHANNEL_ID = "meu_treino_rest_alerts_v2"
        private const val NOTIFICATION_ID = 2417
        private const val REST_ALERT_NOTIFICATION_ID = 2418
        private const val ACTION_SYNC = "com.sxlghw.meutreino.wear.SYNC_SESSION"

        fun sync(context: Context) {
            val intent = Intent(context, TrainingSessionService::class.java).setAction(ACTION_SYNC)
            ContextCompat.startForegroundService(context.applicationContext, intent)
        }

        fun stop(context: Context) {
            context.applicationContext.stopService(Intent(context.applicationContext, TrainingSessionService::class.java))
        }
    }

    private val handler = Handler(Looper.getMainLooper())
    private val serviceScope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
    private var foregroundStarted = false
    private var scheduledRestEndAtMs: Long? = null
    private var restRunnable: Runnable? = null
    private var restWakeLock: PowerManager.WakeLock? = null

    override fun onCreate() {
        super.onCreate()
        WatchStateStore.initialize(this)
        createNotificationChannel()
        serviceScope.launch {
            WatchStateStore.state.collect { snapshot ->
                if (!foregroundStarted) return@collect
                val workout = snapshot.workout?.takeIf { it.active && it.items.isNotEmpty() }
                val activity = snapshot.activity?.takeIf { it.active }
                if (workout == null && activity == null) {
                    stopSelf()
                    return@collect
                }
                showOngoingNotification(workout, activity)
                scheduleRest(workout?.restEndAtMs)
            }
        }
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val snapshot = WatchStateStore.state.value
        val workout = snapshot.workout?.takeIf { it.active && it.items.isNotEmpty() }
        val activity = snapshot.activity?.takeIf { it.active }
        if (workout == null && activity == null) {
            stopSelf(startId)
            return START_NOT_STICKY
        }
        showOngoingNotification(workout, activity)
        scheduleRest(workout?.restEndAtMs)
        return START_STICKY
    }

    private fun showOngoingNotification(
        workout: WatchWorkoutSession?,
        activity: WatchActivitySession?
    ) {
        val exercise = workout?.items?.getOrNull(workout.exerciseIndex)
        val title = if (workout != null) "Treino em andamento" else "Atividade em andamento"
        val detail = when {
            workout != null && workout.restEndAtMs != null ->
                "Descanso · " + workout.workoutName
            workout != null ->
                (exercise?.name ?: workout.workoutName) + " · " + workout.workoutName
            activity != null ->
                activityLabel(activity.activityType)
            else -> "Sessão ativa"
        }
        val openIntent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        val openPendingIntent = PendingIntent.getActivity(
            this,
            NOTIFICATION_ID,
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val builder = NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_stat_meutreino)
            .setContentTitle(title)
            .setContentText(detail)
            .setCategory(Notification.CATEGORY_WORKOUT)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setContentIntent(openPendingIntent)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setShowWhen(false)

        val ongoingStatus = Status.Builder()
            .addTemplate(if (workout != null) "Treino em andamento" else "Atividade em andamento")
            .build()
        val notificationsAllowed = Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU ||
            ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED
        if (notificationsAllowed) {
            OngoingActivity.Builder(applicationContext, NOTIFICATION_ID, builder)
                .setStaticIcon(R.drawable.ic_stat_meutreino)
                .setTouchIntent(openPendingIntent)
                .setStatus(ongoingStatus)
                .build()
                .apply(applicationContext)
        }

        val notification = builder.build()
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            ServiceCompat.startForeground(
                this,
                NOTIFICATION_ID,
                notification,
                ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE
            )
        } else {
            ServiceCompat.startForeground(this, NOTIFICATION_ID, notification, 0)
        }
        foregroundStarted = true
    }

    private fun scheduleRest(restEndAtMs: Long?) {
        if (restEndAtMs == scheduledRestEndAtMs) return
        cancelRestTimer()
        if (restEndAtMs == null) return

        scheduledRestEndAtMs = restEndAtMs
        val remainingMs = (restEndAtMs - System.currentTimeMillis()).coerceAtLeast(0L)
        acquireRestWakeLock(remainingMs + 8_000L)
        val task = Runnable {
            scheduledRestEndAtMs = null
            val current = WatchStateStore.state.value.workout
            if (current?.restEndAtMs != restEndAtMs) {
                releaseRestWakeLock()
                return@Runnable
            }

            vibrate()
            notifyRestFinished(current)
            val currentItem = current.items.getOrNull(current.exerciseIndex)
            val currentStillPending = currentItem != null &&
                currentItem.doneSets.distinct().size < currentItem.series
            val nextIndex = if (currentStillPending) current.exerciseIndex else {
                current.items.indices.firstOrNull { index ->
                    current.items[index].doneSets.distinct().size < current.items[index].series
                } ?: current.exerciseIndex
            }
            val updated = current.copy(
                exerciseIndex = nextIndex,
                restEndAtMs = null,
                restPaused = false,
                restRemainingSeconds = 0,
                activeSetIndex = null,
                activeSetReps = null,
                activeSetLoad = null,
                awaitingExerciseStart = true
            )
            WatchStateStore.setLocalWorkout(this, updated)
            releaseRestWakeLock()

        }
        restRunnable = task
        handler.postDelayed(task, remainingMs)
    }

    private fun cancelRestTimer() {
        restRunnable?.let(handler::removeCallbacks)
        restRunnable = null
        scheduledRestEndAtMs = null
        releaseRestWakeLock()
    }

    private fun acquireRestWakeLock(timeoutMs: Long) {
        releaseRestWakeLock()
        try {
            val powerManager = getSystemService(PowerManager::class.java) ?: return
            val lock = powerManager.newWakeLock(
                PowerManager.PARTIAL_WAKE_LOCK,
                packageName + ":rest-countdown"
            )
            lock.setReferenceCounted(false)
            lock.acquire(timeoutMs.coerceAtLeast(1_000L))
            restWakeLock = lock
        } catch (_: Exception) {
            // The foreground session still keeps the timer state; the wake lock is best-effort.
        }
    }

    private fun releaseRestWakeLock() {
        try {
            restWakeLock?.let { if (it.isHeld) it.release() }
        } catch (_: Exception) {
        } finally {
            restWakeLock = null
        }
    }

    @Suppress("DEPRECATION")
    private fun legacyVibrator(): Vibrator? =
        getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator

    private fun vibrate() {
        val vibrator: Vibrator? = try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                getSystemService(VibratorManager::class.java)?.defaultVibrator ?: legacyVibrator()
            } else {
                legacyVibrator()
            }
        } catch (_: Exception) {
            null
        }
        if (vibrator?.hasVibrator() != true) return
        try { vibrator.cancel() } catch (_: Exception) { }

        val effect = VibrationEffect.createWaveform(
            longArrayOf(0, 420, 160, 420, 160, 620),
            intArrayOf(0, 255, 0, 255, 0, 255),
            -1
        )
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            try {
                val attributes = VibrationAttributes.Builder()
                    .setUsage(VibrationAttributes.USAGE_ALARM)
                    .build()
                vibrator.vibrate(effect, attributes)
                return
            } catch (_: Exception) {
                // Try the default haptic route if alarm usage is rejected by the device.
            }
        }
        try {
            @Suppress("DEPRECATION")
            vibrator.vibrate(effect)
        } catch (_: Exception) {
            // A haptic failure must never interrupt the session.
        }
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
        val channel = NotificationChannel(
            CHANNEL_ID,
            "Sessão ativa do Meu Treino",
            NotificationManager.IMPORTANCE_LOW
        ).apply {
            description = "Mantém o treino ou atividade acessível durante a sessão."
            setShowBadge(false)
        }
        val restAlertChannel = NotificationChannel(
            REST_ALERT_CHANNEL_ID,
            "Fim do descanso",
            NotificationManager.IMPORTANCE_HIGH
        ).apply {
            description = "Alerta vibratório quando o descanso entre séries termina."
            enableVibration(true)
            vibrationPattern = longArrayOf(0, 260, 120, 260, 120, 420)
            setShowBadge(false)
        }
        getSystemService(NotificationManager::class.java)?.apply {
            createNotificationChannel(channel)
            createNotificationChannel(restAlertChannel)
        }
    }

    private fun notifyRestFinished(session: WatchWorkoutSession) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) return
        val openIntent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        val pendingIntent = PendingIntent.getActivity(
            this,
            REST_ALERT_NOTIFICATION_ID,
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val exercise = session.items.getOrNull(session.exerciseIndex)?.name ?: session.workoutName
        val notification = NotificationCompat.Builder(this, REST_ALERT_CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_stat_meutreino)
            .setContentTitle("Descanso concluído")
            .setContentText("Pronto para continuar: $exercise")
            .setCategory(Notification.CATEGORY_ALARM)
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setContentIntent(pendingIntent)
            .setAutoCancel(true)
            .setOnlyAlertOnce(false)
            .setVibrate(longArrayOf(0, 260, 120, 260, 120, 420))
            .build()
        try {
            getSystemService(NotificationManager::class.java)?.notify(REST_ALERT_NOTIFICATION_ID, notification)
        } catch (_: SecurityException) {
            // Direct haptic alert above remains available when notification access is denied.
        }
    }

    private fun activityLabel(type: String): String = when (type) {
        "corrida" -> "Corrida"
        "caminhada" -> "Caminhada"
        "bicicleta" -> "Bicicleta"
        "patins" -> "Patins"
        "natacao" -> "Natação"
        "eliptico" -> "Elíptico"
        else -> "Atividade livre"
    }

    override fun onTaskRemoved(rootIntent: Intent?) {
        // The session must continue when the activity leaves Recents.
        super.onTaskRemoved(rootIntent)
    }

    override fun onDestroy() {
        cancelRestTimer()
        serviceScope.cancel()
        if (foregroundStarted) {
            stopForeground(STOP_FOREGROUND_REMOVE)
            foregroundStarted = false
        }
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null
}
