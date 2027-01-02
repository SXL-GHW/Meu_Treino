package com.sxlghw.meutreino;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;

public final class HydrationReminderReceiver extends BroadcastReceiver {
    private static final String PREFS = "meu_treino_hydration_v1";
    private static final String ACTION_REMINDER = "com.sxlghw.meutreino.HYDRATION_REMINDER";
    private static final String ACTION_CONFIRM = "com.sxlghw.meutreino.HYDRATION_CONFIRM";
    private static final String CHANNEL_ID = "hydration_reminders";
    private static final int REMINDER_REQUEST = 7416;
    private static final int CONFIRM_REQUEST = 7417;
    private static final int NOTIFICATION_ID = 7418;

    @Override public void onReceive(Context context, Intent intent) {
        String action = intent == null ? "" : intent.getAction();
        if (Intent.ACTION_BOOT_COMPLETED.equals(action)) {
            scheduleNext(context, true);
            return;
        }
        if (ACTION_CONFIRM.equals(action)) {
            int amount = Math.max(50, Math.min(1000, intent.getIntExtra("amount", 250)));
            addConfirmedWater(context, amount);
            MainActivity.dispatchHydrationState(context);
            scheduleNext(context, false);
            return;
        }
        if (ACTION_REMINDER.equals(action)) {
            showReminder(context);
            scheduleNext(context, false);
        }
    }

    public static void configure(Context context, String json) {
        try {
            JSONObject config = new JSONObject(json == null ? "{}" : json);
            SharedPreferences.Editor edit = prefs(context).edit();
            edit.putBoolean("enabled", config.optBoolean("enabled", false));
            edit.putString("start_time", validTime(config.optString("startTime", "08:00"), "08:00"));
            edit.putString("end_time", validTime(config.optString("endTime", "20:00"), "20:00"));
            edit.putInt("interval_minutes", clamp(config.optInt("intervalMinutes", 60), 15, 240));
            edit.putInt("confirmation_ml", clamp(config.optInt("confirmationMl", 250), 50, 1000));
            edit.putInt("goal_ml", clamp(config.optInt("goalMl", 2500), 250, 10000));
            edit.apply();
            if (config.optBoolean("enabled", false)) scheduleNext(context, true);
            else cancel(context);
        } catch (Exception ignored) { cancel(context); }
    }

    public static void updateDailyIntake(Context context, String json) {
        try {
            JSONObject payload = new JSONObject(json == null ? "{}" : json);
            String date = payload.optString("date", today());
            if (!today().equals(date)) return;
            int amount = Math.max(0, Math.min(20000, payload.optInt("consumedMl", 0)));
            prefs(context).edit().putInt("intake_" + date, amount).apply();
            MainActivity.dispatchHydrationState(context);
        } catch (Exception ignored) { }
    }

    private static void addConfirmedWater(Context context, int amount) {
        String date = today();
        SharedPreferences store = prefs(context);
        int current = store.getInt("intake_" + date, 0);
        store.edit().putInt("intake_" + date, Math.min(20000, current + amount)).apply();
    }

    public static JSONObject readState(Context context) {
        String date = today();
        SharedPreferences store = prefs(context);
        JSONObject state = new JSONObject();
        try {
            state.put("date", date);
            state.put("consumedMl", store.getInt("intake_" + date, 0));
            state.put("enabled", store.getBoolean("enabled", false));
            state.put("confirmationMl", store.getInt("confirmation_ml", 250));
        } catch (Exception ignored) { }
        return state;
    }

    private static void showReminder(Context context) {
        SharedPreferences store = prefs(context);
        if (!store.getBoolean("enabled", false) || !isWithinWindow(store, Calendar.getInstance())) return;
        createChannel(context);
        int amount = clamp(store.getInt("confirmation_ml", 250), 50, 1000);
        Intent confirm = new Intent(context, HydrationReminderReceiver.class).setAction(ACTION_CONFIRM).putExtra("amount", amount);
        PendingIntent confirmPending = PendingIntent.getBroadcast(context, CONFIRM_REQUEST, confirm,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Intent launch = context.getPackageManager().getLaunchIntentForPackage(context.getPackageName());
        PendingIntent content = launch == null ? null : PendingIntent.getActivity(context, 7419, launch,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(android.R.drawable.ic_dialog_info)
            .setContentTitle("Hora de se hidratar")
            .setContentText("Registre " + amount + " ml de água ao confirmar.")
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
            .setAutoCancel(true)
            .addAction(android.R.drawable.ic_menu_add, "Registrar " + amount + " ml", confirmPending);
        if (content != null) builder.setContentIntent(content);
        try { NotificationManagerCompat.from(context).notify(NOTIFICATION_ID, builder.build()); }
        catch (SecurityException ignored) { }
    }

    private static boolean isWithinWindow(SharedPreferences store, Calendar now) {
        int start = minuteOfDay(store.getString("start_time", "08:00"));
        int end = minuteOfDay(store.getString("end_time", "20:00"));
        int current = now.get(Calendar.HOUR_OF_DAY) * 60 + now.get(Calendar.MINUTE);
        if (start < end) return current >= start && current < end;
        return current >= start || current < end;
    }

    private static void createChannel(Context context) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) return;
        NotificationChannel channel = new NotificationChannel(CHANNEL_ID, "Lembretes de hidratação", NotificationManager.IMPORTANCE_DEFAULT);
        channel.setDescription("Lembretes para registrar o consumo diário de água.");
        manager.createNotificationChannel(channel);
    }

    private static void scheduleNext(Context context, boolean fromConfiguration) {
        SharedPreferences store = prefs(context);
        if (!store.getBoolean("enabled", false)) { cancel(context); return; }
        Calendar now = Calendar.getInstance();
        int startMinute = minuteOfDay(store.getString("start_time", "08:00"));
        int endMinute = minuteOfDay(store.getString("end_time", "20:00"));
        int nowMinute = now.get(Calendar.HOUR_OF_DAY) * 60 + now.get(Calendar.MINUTE);
        boolean overnight = startMinute > endMinute;
        boolean active = overnight
            ? (nowMinute >= startMinute || nowMinute < endMinute)
            : (nowMinute >= startMinute && nowMinute < endMinute);
        Calendar next;
        if (active) {
            next = (Calendar) now.clone();
            next.add(Calendar.MINUTE, clamp(store.getInt("interval_minutes", 60), 15, 240));
            int nextMinute = next.get(Calendar.HOUR_OF_DAY) * 60 + next.get(Calendar.MINUTE);
            boolean stillInWindow = overnight
                ? (nextMinute >= startMinute || nextMinute < endMinute)
                : (nextMinute < endMinute);
            if (!stillInWindow) next = nextStart(now, startMinute, !overnight || nowMinute >= startMinute);
        } else {
            next = nextStart(now, startMinute, nowMinute >= startMinute);
        }
        Intent intent = new Intent(context, HydrationReminderReceiver.class).setAction(ACTION_REMINDER);
        PendingIntent pending = PendingIntent.getBroadcast(context, REMINDER_REQUEST, intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        AlarmManager alarm = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarm == null) return;
        try {
            alarm.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next.getTimeInMillis(), pending);
        } catch (Exception ignored) {
            try { alarm.set(AlarmManager.RTC_WAKEUP, next.getTimeInMillis(), pending); }
            catch (Exception ignoredAgain) { }
        }
    }

    private static Calendar nextStart(Calendar now, int startMinute, boolean nextDay) {
        Calendar result = (Calendar) now.clone();
        result.set(Calendar.HOUR_OF_DAY, startMinute / 60);
        result.set(Calendar.MINUTE, startMinute % 60);
        result.set(Calendar.SECOND, 0);
        result.set(Calendar.MILLISECOND, 0);
        if (nextDay || !result.after(now)) result.add(Calendar.DAY_OF_YEAR, 1);
        return result;
    }

    private static void cancel(Context context) {
        Intent intent = new Intent(context, HydrationReminderReceiver.class).setAction(ACTION_REMINDER);
        PendingIntent pending = PendingIntent.getBroadcast(context, REMINDER_REQUEST, intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        AlarmManager alarm = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarm != null) alarm.cancel(pending);
    }

    private static int minuteOfDay(String value) {
        try {
            String[] parts = value.split(":");
            return Integer.parseInt(parts[0]) * 60 + Integer.parseInt(parts[1]);
        } catch (Exception ignored) { return 8 * 60; }
    }

    private static String validTime(String value, String fallback) {
        try {
            if (value != null && value.matches("([01]\\d|2[0-3]):[0-5]\\d")) return value;
        } catch (Exception ignored) { }
        return fallback;
    }

    private static int clamp(int value, int min, int max) { return Math.max(min, Math.min(max, value)); }
    private static SharedPreferences prefs(Context context) { return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE); }
    private static String today() { return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date()); }
}
