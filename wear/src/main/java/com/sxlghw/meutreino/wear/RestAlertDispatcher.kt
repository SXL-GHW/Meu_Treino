package com.sxlghw.meutreino.wear

import android.Manifest
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.pm.PackageManager
import android.os.Build
import android.os.VibrationAttributes
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat

/**
 * Shared alert path for the foreground countdown and the display-off wake-up alarm.
 * A persistent end-time guard prevents duplicate vibration when both paths fire.
 */
object RestAlertDispatcher {
    private const val PREFS_NAME = "rest_alert_dispatcher_v1"
    private const val LAST_ALERT_KEY = "last_alert_end_at_ms"
    private const val CHANNEL_ID = "meu_treino_rest_alerts_v2"
    private const val NOTIFICATION_ID = 2418

    @Synchronized
    fun fire(context: Context, session: WatchWorkoutSession, restEndAtMs: Long) {
        if (restEndAtMs <= 0L) return
        val appContext = context.applicationContext
        val prefs = appContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        if (prefs.getLong(LAST_ALERT_KEY, 0L) == restEndAtMs) return
        if (!prefs.edit().putLong(LAST_ALERT_KEY, restEndAtMs).commit()) return

        ensureNotificationChannel(appContext)
        vibrate(appContext)
        notifyRestFinished(appContext, session)
    }

    @Suppress("DEPRECATION")
    private fun legacyVibrator(context: Context): Vibrator? =
        context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator

    private fun vibrate(context: Context) {
        val vibrator: Vibrator? = try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                context.getSystemService(VibratorManager::class.java)?.defaultVibrator ?: legacyVibrator(context)
            } else {
                legacyVibrator(context)
            }
        } catch (_: Exception) {
            null
        }
        if (vibrator?.hasVibrator() != true) return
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
                // Fall through to the default haptic route.
            }
        }
        try {
            @Suppress("DEPRECATION")
            vibrator.vibrate(effect)
        } catch (_: Exception) {
            // A haptic failure must not interrupt the session.
        }
    }

    private fun ensureNotificationChannel(context: Context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
        val channel = NotificationChannel(
            CHANNEL_ID,
            "Fim do descanso",
            NotificationManager.IMPORTANCE_HIGH
        ).apply {
            description = "Alerta vibratório quando o descanso entre séries termina."
            enableVibration(true)
            vibrationPattern = longArrayOf(0, 260, 120, 260, 120, 420)
            setShowBadge(false)
        }
        context.getSystemService(NotificationManager::class.java)?.createNotificationChannel(channel)
    }

    private fun notifyRestFinished(context: Context, session: WatchWorkoutSession) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) return
        val openIntent = android.content.Intent(context, MainActivity::class.java).apply {
            flags = android.content.Intent.FLAG_ACTIVITY_SINGLE_TOP or android.content.Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        val pendingIntent = PendingIntent.getActivity(
            context,
            NOTIFICATION_ID,
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val exercise = session.items.getOrNull(session.exerciseIndex)?.name ?: session.workoutName
        val notification = NotificationCompat.Builder(context, CHANNEL_ID)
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
            context.getSystemService(NotificationManager::class.java)?.notify(NOTIFICATION_ID, notification)
        } catch (_: SecurityException) {
            // The direct haptic alert remains available without notification access.
        }
    }
}
