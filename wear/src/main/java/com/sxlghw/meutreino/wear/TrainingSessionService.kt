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
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager
import android.os.VibrationEffect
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
import org.json.JSONObject

/**
 * Keeps a user-started workout/activity session alive while the watch UI is not visible.
 * The rest countdown is owned here rather than by a Compose LaunchedEffect.
 */
class TrainingSessionService : Service() {
    companion object {
        private const val CHANNEL_ID = "meu_treino_active_session"
        private const val NOTIFICATION_ID = 2417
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
            .setSmallIcon(android.R.drawable.ic_media_play)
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
                .setStaticIcon(android.R.drawable.ic_media_play)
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
            val currentExercise = current.items.getOrNull(current.exerciseIndex)
            val exerciseCompleted = currentExercise != null &&
                currentExercise.doneSets.distinct().size >= currentExercise.series
            val shouldAdvance = exerciseCompleted && current.exerciseIndex < current.items.lastIndex
            val nextIndex = if (shouldAdvance) current.exerciseIndex + 1 else current.exerciseIndex
            val updated = current.copy(
                exerciseIndex = nextIndex,
                restEndAtMs = null,
                restPaused = false,
                restRemainingSeconds = 0,
                awaitingExerciseStart = shouldAdvance || current.awaitingExerciseStart
            )
            WatchStateStore.setLocalWorkout(this, updated)
            releaseRestWakeLock()
            if (shouldAdvance) {
                handler.postDelayed({
                    WearCommandSender.send(this, JSONObject().put("action", "next_exercise"))
                }, 450L)
            }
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

    private fun vibrate() {
        try {
            val vibrator = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                getSystemService(VibratorManager::class.java)?.defaultVibrator
            } else {
                @Suppress("DEPRECATION")
                getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
            }
            if (vibrator?.hasVibrator() == true) {
                vibrator.vibrate(VibrationEffect.createWaveform(longArrayOf(0, 180, 90, 180), -1))
            }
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
        getSystemService(NotificationManager::class.java)?.createNotificationChannel(channel)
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
