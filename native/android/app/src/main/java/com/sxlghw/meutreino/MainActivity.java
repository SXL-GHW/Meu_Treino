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

    public static final int STEP_PERMISSION_REQUEST_CODE = 7414;
    private static SensorManager stepSensorManager;
    private static Sensor stepCounterSensor;
    private static boolean stepCounterRegistered = false;
    // Listener estático evita reter a Activity; permanece ativo em segundo plano enquanto o processo vive.
    private static final SensorEventListener STEP_COUNTER_LISTENER = new SensorEventListener() {
        @Override public void onSensorChanged(SensorEvent event) {
            if (event == null || event.sensor == null || event.sensor.getType() != Sensor.TYPE_STEP_COUNTER || event.values.length == 0) return;
            MainActivity activity = activeActivity.get();
            if (activity != null) activity.onDailyStepCounterSample(event.values[0]);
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
    }

    @Override
    public void onResume() {
        super.onResume();
        activeActivity = new WeakReference<>(this);
        ensureStepCounterMonitoring();
        scheduleCommandDelivery(350);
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
            stepCounterSensor = stepSensorManager == null ? null : stepSensorManager.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
        }
        if (stepCounterSensor == null || stepSensorManager == null) {
            dispatchStepCounterStatus(false, true, false, "Este celular não disponibiliza um sensor de passos compatível."); return;
        }
        if (!stepCounterRegistered) stepCounterRegistered = stepSensorManager.registerListener(STEP_COUNTER_LISTENER, stepCounterSensor, SensorManager.SENSOR_DELAY_NORMAL);
        dispatchStepCounterStatus(true, true, stepCounterRegistered,
            stepCounterRegistered ? "Sensor ativado. Os passos serão atualizados automaticamente." : "Não foi possível iniciar a leitura do sensor de passos.");
    }

    private void onDailyStepCounterSample(float cumulativeSteps) {
        if (!Float.isFinite(cumulativeSteps) || cumulativeSteps < 0f) return;
        String today = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
        int bootCount = 0;
        try { bootCount = Settings.Global.getInt(getContentResolver(), Settings.Global.BOOT_COUNT, 0); } catch (Exception ignored) { }
        SharedPreferences prefs = getSharedPreferences("meu_treino_step_counter", MODE_PRIVATE);
        String savedDate = prefs.getString("date", "");
        int savedBoot = prefs.getInt("boot", -1);
        float baseline = prefs.getFloat("baseline", -1f);
        if (!today.equals(savedDate) || savedBoot != bootCount || baseline < 0f || cumulativeSteps < baseline) {
            baseline = cumulativeSteps;
            prefs.edit().putString("date", today).putInt("boot", bootCount).putFloat("baseline", baseline).apply();
        }
        int dailySteps = Math.max(0, Math.round(cumulativeSteps - baseline));
        final String payload;
        try {
            JSONObject snapshot = new JSONObject();
            snapshot.put("date", today);
            snapshot.put("metrics", new JSONObject().put("steps", dailySteps));
            snapshot.put("source", "android-step-counter");
            snapshot.put("updatedAt", System.currentTimeMillis());
            payload = JSONObject.quote(snapshot.toString());
        } catch (Exception ignored) { return; }
        runOnUiThread(() -> {
            Bridge currentBridge = getBridge();
            if (currentBridge == null) return;
            currentBridge.getWebView().evaluateJavascript(
                "if(typeof window.handleDailyActivitySnapshot==='function'){window.handleDailyActivitySnapshot(" + payload + ");}", null);
        });
    }

    private void dispatchStepCounterStatus(boolean available, boolean permissionGranted, boolean active, String message) {
        JSONObject status = new JSONObject();
        try {
            status.put("available", available); status.put("permissionGranted", permissionGranted);
            status.put("active", active); status.put("message", message == null ? "" : message);
            status.put("updatedAt", System.currentTimeMillis());
        } catch (Exception ignored) { return; }
        Bridge currentBridge = getBridge();
        if (currentBridge != null) {
            String payload = JSONObject.quote(status.toString());
            currentBridge.getWebView().evaluateJavascript(
                "if(typeof window.handleStepCounterStatus==='function'){window.handleStepCounterStatus(" + payload + ");}", null);
        }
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
        if (requestCode != GPS_PERMISSION_REQUEST_CODE) return;
        boolean preciseGranted = androidx.core.content.ContextCompat.checkSelfPermission(
            this, android.Manifest.permission.ACCESS_FINE_LOCATION
        ) == android.content.pm.PackageManager.PERMISSION_GRANTED;
        dispatchGpsPermissionResult(
            preciseGranted,
            preciseGranted ? null : "O monitoramento precisa da permissão de localização precisa. Ative a opção de localização exata nas permissões do Meu Treino."
        );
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
