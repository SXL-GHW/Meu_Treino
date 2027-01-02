package com.sxlghw.meutreino;

import android.Manifest;
import android.content.pm.PackageManager;
import android.content.SharedPreferences;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import android.os.Handler;
import android.os.Looper;
import android.webkit.WebView;

import androidx.activity.EdgeToEdge;

import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeActivity;

import org.json.JSONObject;

import java.lang.ref.WeakReference;

public class MainActivity extends BridgeActivity {
    private static volatile WeakReference<MainActivity> activeActivity = new WeakReference<>(null);
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private boolean dispatchInProgress = false;
    private String pendingHydrationConfig = null;
    private static final int HYDRATION_NOTIFICATION_REQUEST_CODE = 7415;

    public static final int STEP_PERMISSION_REQUEST_CODE = 7414;
    private static final String STEP_PREFS = "meu_treino_step_counter_v2";
    private static SensorManager stepSensorManager;
    private static Sensor stepSensor;
    private static int stepSensorType = -1;
    private static boolean stepSensorRegistered = false;
    private static final SensorEventListener STEP_SENSOR_LISTENER = new SensorEventListener() {
        @Override public void onSensorChanged(SensorEvent event) {
            if (event == null || event.sensor == null || event.values.length == 0) return;
            MainActivity activity = activeActivity.get();
            if (activity != null) activity.onDailyStepSensorSample(event.sensor.getType(), event.values[0]);
        }
        @Override public void onAccuracyChanged(Sensor sensor, int accuracy) { }
    };

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        Bridge currentBridge = getBridge();
        if (currentBridge != null) {
            currentBridge.getWebView().addJavascriptInterface(new WearNativeBridge(this), "NativeBridge");
        }
        activeActivity = new WeakReference<>(this);
        ensureStepCounterMonitoring();
        scheduleCommandDelivery(500);
        mainHandler.postDelayed(() -> dispatchHydrationState(this), 1200);
    }

    @Override
    public void onResume() {
        super.onResume();
        activeActivity = new WeakReference<>(this);
        ensureStepCounterMonitoring();
        scheduleCommandDelivery(350);
        mainHandler.postDelayed(() -> dispatchHydrationState(this), 500);
    }

    @Override
    public void onDestroy() {
        if (activeActivity.get() == this) activeActivity = new WeakReference<>(null);
        mainHandler.removeCallbacksAndMessages(null);
        super.onDestroy();
    }

    public static final int GPS_PERMISSION_REQUEST_CODE = 7413;

    public void requestStepCounterPermission() {
        SensorManager manager = (SensorManager) getSystemService(SENSOR_SERVICE);
        Sensor sensor = manager == null ? null : manager.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
        if (sensor == null && manager != null) sensor = manager.getDefaultSensor(Sensor.TYPE_STEP_DETECTOR);
        if (sensor == null) { dispatchStepCounterStatus(false, false, false, "Este celular não disponibiliza um sensor de passos compatível."); return; }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q &&
            ContextCompat.checkSelfPermission(this, Manifest.permission.ACTIVITY_RECOGNITION) != PackageManager.PERMISSION_GRANTED) {
            ActivityCompat.requestPermissions(this, new String[]{Manifest.permission.ACTIVITY_RECOGNITION}, STEP_PERMISSION_REQUEST_CODE);
            return;
        }
        ensureStepCounterMonitoring();
    }

    private synchronized void ensureStepCounterMonitoring() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q &&
            ContextCompat.checkSelfPermission(this, Manifest.permission.ACTIVITY_RECOGNITION) != PackageManager.PERMISSION_GRANTED) {
            dispatchStepCounterStatus(true, false, false, "Toque em Ativar sensor de passos e permita o acesso à atividade física."); return;
        }
        if (stepSensorManager == null) {
            stepSensorManager = (SensorManager) getApplicationContext().getSystemService(SENSOR_SERVICE);
            stepSensor = stepSensorManager == null ? null : stepSensorManager.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
            if (stepSensor == null && stepSensorManager != null) stepSensor = stepSensorManager.getDefaultSensor(Sensor.TYPE_STEP_DETECTOR);
            stepSensorType = stepSensor == null ? -1 : stepSensor.getType();
        }
        if (stepSensor == null || stepSensorManager == null) {
            dispatchStepCounterStatus(false, true, false, "Este celular não disponibiliza um sensor de passos compatível."); return;
        }
        if (!stepSensorRegistered) stepSensorRegistered = stepSensorManager.registerListener(STEP_SENSOR_LISTENER, stepSensor, SensorManager.SENSOR_DELAY_UI);
        dispatchStepCounterStatus(true, true, stepSensorRegistered,
            stepSensorRegistered ? "Sensor ativo. Caminhe alguns passos para confirmar a leitura." : "Não foi possível iniciar a leitura do sensor de passos.");
        dispatchStoredDailySteps();
        mainHandler.postDelayed(this::dispatchStoredDailySteps, 900);
        mainHandler.postDelayed(this::dispatchStoredDailySteps, 2200);
    }

    private void onDailyStepSensorSample(int sensorType, float sensorValue) {
        if (!Float.isFinite(sensorValue) || sensorValue < 0f) return;
        String today = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
        int bootCount = 0;
        try { bootCount = Settings.Global.getInt(getContentResolver(), Settings.Global.BOOT_COUNT, 0); } catch (Exception ignored) { }
        SharedPreferences prefs = getSharedPreferences(STEP_PREFS, MODE_PRIVATE);
        String savedDate = prefs.getString("date", "");
        int savedBoot = prefs.getInt("boot", -1);
        int dailySteps = prefs.getInt("daily_steps", 0);
        long lastTotal = prefs.getLong("last_total", -1L);
        if (sensorType == Sensor.TYPE_STEP_COUNTER) {
            if (!today.equals(savedDate)) { dailySteps = 0; lastTotal = -1L; }
            if (savedBoot != bootCount || lastTotal < 0L || sensorValue < lastTotal) lastTotal = Math.round(sensorValue);
            else {
                long currentTotal = Math.round(sensorValue);
                long delta = Math.max(0L, currentTotal - lastTotal);
                dailySteps = Math.min(100000, dailySteps + (int) Math.min(delta, 100000L));
                lastTotal = currentTotal;
            }
        } else if (sensorType == Sensor.TYPE_STEP_DETECTOR) {
            if (!today.equals(savedDate)) dailySteps = 0;
            dailySteps = Math.min(100000, dailySteps + Math.max(1, Math.round(sensorValue)));
        } else return;
        int count = Math.max(0, dailySteps);
        long readAt = System.currentTimeMillis();
        prefs.edit().putString("date", today).putInt("boot", bootCount).putInt("daily_steps", count)
            .putLong("last_total", lastTotal).putLong("last_reading_at", readAt).putInt("sensor_type", sensorType).apply();
        dispatchDailyStepSnapshot(today, count, readAt);
    }

    private void dispatchStoredDailySteps() {
        String today = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
        SharedPreferences prefs = getSharedPreferences(STEP_PREFS, MODE_PRIVATE);
        int count = prefs.getString("date", "").equals(today) ? prefs.getInt("daily_steps", 0) : 0;
        dispatchDailyStepSnapshot(today, count, prefs.getLong("last_reading_at", 0L));
    }

    private void dispatchDailyStepSnapshot(String date, int dailySteps, long readAt) {
        SharedPreferences prefs = getSharedPreferences(STEP_PREFS, MODE_PRIVATE);
        int watchSteps = prefs.getString("watch_steps_date", "").equals(date)
            ? prefs.getInt("watch_daily_steps", 0) : 0;
        int phoneSteps = Math.max(0, dailySteps);
        int consolidatedSteps = Math.max(phoneSteps, watchSteps);
        long consolidatedReadingAt = Math.max(readAt, prefs.getLong("watch_last_reading_at", 0L));
        JSONObject snapshot = new JSONObject();
        try {
            JSONObject metrics = new JSONObject()
                .put("steps", consolidatedSteps)
                .put("phoneSteps", phoneSteps)
                .put("watchSteps", watchSteps);
            snapshot.put("date", date);
            snapshot.put("metrics", metrics);
            snapshot.put("source", "phone-and-watch-max-daily-cumulative");
            snapshot.put("updatedAt", System.currentTimeMillis());
            snapshot.put("lastReadingAt", consolidatedReadingAt);
        } catch (Exception ignored) { return; }
        final String payload = JSONObject.quote(snapshot.toString());
        runOnUiThread(() -> {
            Bridge currentBridge = getBridge();
            if (currentBridge == null) return;
            currentBridge.getWebView().evaluateJavascript(
                "if(typeof window.handleDailyActivitySnapshot==='function'){window.handleDailyActivitySnapshot(" + payload + ");}", null);
        });
    }

    public static void receiveWatchDailySteps(android.content.Context context, String rawJson) {
        if (context == null || rawJson == null || rawJson.isEmpty()) return;
        try {
            JSONObject incoming = new JSONObject(rawJson);
            String date = incoming.optString("date", "");
            if (date.isEmpty()) return;
            int received = Math.max(0, Math.min(100000, incoming.optInt("steps", 0)));
            long updatedAt = incoming.optLong("updatedAtMs", System.currentTimeMillis());
            SharedPreferences prefs = context.getApplicationContext()
                .getSharedPreferences(STEP_PREFS, MODE_PRIVATE);
            String savedDate = prefs.getString("watch_steps_date", "");
            int savedSteps = savedDate.equals(date) ? prefs.getInt("watch_daily_steps", 0) : 0;
            int nextSteps = Math.max(savedSteps, received);
            prefs.edit()
                .putString("watch_steps_date", date)
                .putInt("watch_daily_steps", nextSteps)
                .putLong("watch_last_reading_at", Math.max(updatedAt, prefs.getLong("watch_last_reading_at", 0L)))
                .apply();
            MainActivity activity = activeActivity.get();
            if (activity != null) activity.dispatchStoredDailySteps();
        } catch (Exception error) {
            android.util.Log.w("MeuTreino", "Falha ao receber passos diários do relógio.", error);
        }
    }

    private void dispatchStepCounterStatus(boolean available, boolean permissionGranted, boolean active, String message) {
        JSONObject status = new JSONObject();
        SharedPreferences prefs = getSharedPreferences(STEP_PREFS, MODE_PRIVATE);
        try {
            status.put("available", available);
            status.put("permissionGranted", permissionGranted);
            status.put("active", active);
            status.put("message", message == null ? "" : message);
            status.put("sensorType", stepSensorType == Sensor.TYPE_STEP_COUNTER ? "STEP_COUNTER" :
                stepSensorType == Sensor.TYPE_STEP_DETECTOR ? "STEP_DETECTOR" : "unavailable");
            status.put("lastReadingAt", prefs.getLong("last_reading_at", 0L));
            status.put("dailySteps", prefs.getInt("daily_steps", 0));
            status.put("updatedAt", System.currentTimeMillis());
        } catch (Exception ignored) { return; }
        final String payload = JSONObject.quote(status.toString());
        runOnUiThread(() -> {
            Bridge currentBridge = getBridge();
            if (currentBridge == null) return;
            currentBridge.getWebView().evaluateJavascript(
                "if(typeof window.handleStepCounterStatus==='function'){window.handleStepCounterStatus(" + payload + ");}", null);
        });
    }

    public void dispatchGpsPermissionResult(boolean granted, String message) {
        JSONObject result = new JSONObject();
        try {
            result.put("granted", granted);
            if (message != null) result.put("message", message);
        } catch (Exception ignored) { }
        String payload = JSONObject.quote(result.toString());
        Bridge currentBridge = getBridge();
        if (currentBridge != null) {
            currentBridge.getWebView().evaluateJavascript(
                "if(typeof window.handleGpsPermissionResult==='function'){window.handleGpsPermissionResult(" + payload + ");}",
                null
            );
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == STEP_PERMISSION_REQUEST_CODE) {
            boolean granted = Build.VERSION.SDK_INT < Build.VERSION_CODES.Q ||
                ContextCompat.checkSelfPermission(this, Manifest.permission.ACTIVITY_RECOGNITION) == PackageManager.PERMISSION_GRANTED;
            if (granted) ensureStepCounterMonitoring();
            else dispatchStepCounterStatus(true, false, false,
                "Permissão não concedida. Ative Atividade física em Configurações > Apps > Meu Treino > Permissões.");
            return;
        }
        if (requestCode == HYDRATION_NOTIFICATION_REQUEST_CODE) {
            boolean granted = Build.VERSION.SDK_INT < 33 ||
                ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED;
            String pending = pendingHydrationConfig;
            pendingHydrationConfig = null;
            if (granted && pending != null) HydrationReminderReceiver.configure(this, pending);
            else if (!granted) android.widget.Toast.makeText(this, "Permita notificações para receber lembretes de hidratação.", android.widget.Toast.LENGTH_LONG).show();
            dispatchHydrationState(this);
            return;
        }
        if (requestCode != GPS_PERMISSION_REQUEST_CODE) return;
        boolean preciseGranted = androidx.core.content.ContextCompat.checkSelfPermission(
            this, android.Manifest.permission.ACCESS_FINE_LOCATION
        ) == android.content.pm.PackageManager.PERMISSION_GRANTED;
        dispatchGpsPermissionResult(
            preciseGranted,
            preciseGranted ? null : "O monitoramento precisa da permissão de localização precisa. Ative a opção de localização exata nas permissões do Meu Treino."
        );
    }

    public void configureHydrationReminders(String json) {
        JSONObject config;
        try { config = new JSONObject(json == null ? "{}" : json); }
        catch (Exception error) { dispatchHydrationState(this); return; }
        boolean enabled = config.optBoolean("enabled", false);
        if (enabled && Build.VERSION.SDK_INT >= 33 &&
            ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            pendingHydrationConfig = config.toString();
            ActivityCompat.requestPermissions(this,
                new String[]{Manifest.permission.POST_NOTIFICATIONS}, HYDRATION_NOTIFICATION_REQUEST_CODE);
            return;
        }
        HydrationReminderReceiver.configure(this, config.toString());
        dispatchHydrationState(this);
    }

    public static void dispatchHydrationState(android.content.Context context) {
        MainActivity activity = activeActivity.get();
        if (activity == null) return;
        final String payload = JSONObject.quote(HydrationReminderReceiver.readState(context).toString());
        activity.runOnUiThread(() -> {
            Bridge currentBridge = activity.getBridge();
            if (currentBridge == null) return;
            currentBridge.getWebView().evaluateJavascript(
                "if(typeof window.handleHydrationReminderState==='function'){window.handleHydrationReminderState(" + payload + ");}", null);
        });
    }

    public static void dispatchGpsTrackingUpdate(android.content.Context context, String json) {
        MainActivity activity = activeActivity.get();
        if (activity == null) return;
        final String payload = JSONObject.quote(json == null ? "{\"status\":\"none\"}" : json);
        activity.runOnUiThread(() -> {
            Bridge currentBridge = activity.getBridge();
            if (currentBridge == null) return;
            currentBridge.getWebView().evaluateJavascript(
                "if(typeof window.handleGpsTrackingUpdate==='function'){window.handleGpsTrackingUpdate(" + payload + ");}",
                null
            );
        });
    }

    public static void dispatchPendingCommands(android.content.Context context) {
        MainActivity activity = activeActivity.get();
        if (activity != null) activity.scheduleCommandDelivery(100);
    }

    private void scheduleCommandDelivery(long delayMs) {
        mainHandler.postDelayed(this::deliverPendingCommands, delayMs);
    }

    private void deliverPendingCommands() {
        if (dispatchInProgress) return;
        Bridge currentBridge = getBridge();
        if (currentBridge == null) {
            scheduleCommandDelivery(500);
            return;
        }
        String pending = WearCommandInbox.peek(this);
        if (pending == null || pending.equals("[]")) return;

        WebView webView = currentBridge.getWebView();
        final String encoded;
        try {
            encoded = JSONObject.quote(pending);
        } catch (Exception error) {
            return;
        }

        dispatchInProgress = true;
        String script = "(function(){if(typeof window.handleWearCommandBatch!=='function')return false;window.handleWearCommandBatch(" + encoded + ");return true;})()";
        webView.evaluateJavascript(script, value -> {
            dispatchInProgress = false;
            if ("true".equals(value)) {
                WearCommandInbox.acknowledge(this, pending);
                String remaining = WearCommandInbox.peek(this);
                if (remaining != null && !remaining.equals("[]")) scheduleCommandDelivery(100);
            } else {
                scheduleCommandDelivery(650);
            }
        });
    }
}
