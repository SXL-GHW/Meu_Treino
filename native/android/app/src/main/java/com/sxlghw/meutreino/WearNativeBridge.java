package com.sxlghw.meutreino;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.ContentValues;
import android.content.Context;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.webkit.JavascriptInterface;

import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import com.google.android.gms.wearable.Node;
import com.google.android.gms.wearable.PutDataMapRequest;
import com.google.android.gms.wearable.Wearable;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.lang.ref.WeakReference;
import java.util.List;

public final class WearNativeBridge {
    private final Context context;
    private final WeakReference<Activity> activityRef;

    public WearNativeBridge(Activity activity) {
        this.context = activity.getApplicationContext();
        this.activityRef = new WeakReference<>(activity);
    }

    @JavascriptInterface
    public void exportBackup(String json) {
        if (json == null || json.trim().isEmpty()) {
            dispatchBackupResult(false, null, "O backup está vazio e não foi salvo.");
            return;
        }
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
            dispatchBackupResult(false, null, "O salvamento automático na pasta Downloads/Meu Treino exige Android 10 ou superior.");
            return;
        }

        Uri backupUri = null;
        String fileName = "meu-treino-backup-" +
            new SimpleDateFormat("yyyy-MM-dd_HH-mm-ss-SSS", Locale.US).format(new Date()) + ".json";
        try {
            ContentValues values = new ContentValues();
            values.put(MediaStore.MediaColumns.DISPLAY_NAME, fileName);
            values.put(MediaStore.MediaColumns.MIME_TYPE, "application/json");
            values.put(MediaStore.MediaColumns.RELATIVE_PATH,
                Environment.DIRECTORY_DOWNLOADS + "/Meu Treino/");
            values.put(MediaStore.MediaColumns.IS_PENDING, 1);

            backupUri = context.getContentResolver().insert(
                MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
            if (backupUri == null) throw new IllegalStateException("O Android não criou o arquivo de backup.");

            try (OutputStream output = context.getContentResolver().openOutputStream(backupUri)) {
                if (output == null) throw new IllegalStateException("Não foi possível abrir o arquivo de backup.");
                output.write(json.getBytes(StandardCharsets.UTF_8));
                output.flush();
            }

            ContentValues published = new ContentValues();
            published.put(MediaStore.MediaColumns.IS_PENDING, 0);
            context.getContentResolver().update(backupUri, published, null, null);
            dispatchBackupResult(true, fileName, null);
        } catch (Exception error) {
            if (backupUri != null) {
                try { context.getContentResolver().delete(backupUri, null, null); }
                catch (Exception ignored) { }
            }
            String message = error.getMessage();
            dispatchBackupResult(false, null,
                message == null || message.trim().isEmpty()
                    ? "Falha ao salvar o backup em Downloads/Meu Treino." : message);
        }
    }

    private void dispatchBackupResult(boolean success, String fileName, String message) {
        Activity activity = activityRef.get();
        if (activity == null) return;
        JSONObject result = new JSONObject();
        try {
            result.put("success", success);
            if (fileName != null) result.put("fileName", fileName);
            if (message != null) result.put("message", message);
        } catch (Exception ignored) { }
        String payload = JSONObject.quote(result.toString());
        activity.runOnUiThread(() -> {
            if (!(activity instanceof MainActivity)) return;
            com.getcapacitor.Bridge bridge = ((MainActivity) activity).getBridge();
            if (bridge == null) return;
            bridge.getWebView().evaluateJavascript(
                "if(typeof window.handleNativeBackupResult==='function'){window.handleNativeBackupResult(" + payload + ");}",
                null
            );
        });
    }

    @JavascriptInterface
    public void requestGpsPermission() {
        Activity activity = activityRef.get();
        if (!(activity instanceof MainActivity)) return;
        activity.runOnUiThread(() -> {
            boolean granted = ContextCompat.checkSelfPermission(
                activity, Manifest.permission.ACCESS_FINE_LOCATION
            ) == PackageManager.PERMISSION_GRANTED;
            MainActivity main = (MainActivity) activity;
            if (granted) {
                main.dispatchGpsPermissionResult(true, null);
            } else {
                ActivityCompat.requestPermissions(
                    activity,
                    new String[] {
                        Manifest.permission.ACCESS_FINE_LOCATION,
                        Manifest.permission.ACCESS_COARSE_LOCATION
                    },
                    MainActivity.GPS_PERMISSION_REQUEST_CODE
                );
            }
        });
    }

    @JavascriptInterface
    public void startGpsTracking(String activityType) {
        if (ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_FINE_LOCATION)
            != PackageManager.PERMISSION_GRANTED) {
            Activity activity = activityRef.get();
            if (activity instanceof MainActivity) {
                ((MainActivity) activity).dispatchGpsPermissionResult(
                    false, "Permita a localização precisa antes de iniciar o monitoramento."
                );
            }
            return;
        }
        Intent intent = new Intent(context, LocationTrackingService.class);
        intent.setAction(LocationTrackingService.ACTION_START);
        intent.putExtra("activityType", activityType == null ? "corrida" : activityType);
        try {
            ContextCompat.startForegroundService(context, intent);
        } catch (Exception error) {
            dispatchGpsError("Não foi possível iniciar o serviço de GPS: " +
                (error.getMessage() == null ? "erro desconhecido" : error.getMessage()));
        }
    }

    @JavascriptInterface
    public void pauseGpsTracking() { sendGpsServiceAction(LocationTrackingService.ACTION_PAUSE); }

    @JavascriptInterface
    public void resumeGpsTracking() { sendGpsServiceAction(LocationTrackingService.ACTION_RESUME); }

    @JavascriptInterface
    public void finishGpsTracking() { sendGpsServiceAction(LocationTrackingService.ACTION_FINISH); }

    @JavascriptInterface
    public void discardGpsTracking() { sendGpsServiceAction(LocationTrackingService.ACTION_DISCARD); }

    @JavascriptInterface
    public void getGpsTrackingState() {
        MainActivity.dispatchGpsTrackingUpdate(context, LocationTrackingService.readStateForUi(context));
    }

    private void sendGpsServiceAction(String action) {
        try {
            Intent intent = new Intent(context, LocationTrackingService.class);
            intent.setAction(action);
            context.startService(intent);
        } catch (Exception error) {
            dispatchGpsError(error.getMessage() == null ? "Não foi possível controlar o monitoramento GPS." : error.getMessage());
        }
    }

    private void dispatchGpsError(String message) {
        try {
            JSONObject error = new JSONObject();
            error.put("status", "error");
            error.put("message", message);
            MainActivity.dispatchGpsTrackingUpdate(context, error.toString());
        } catch (Exception ignored) { }
    }

    @JavascriptInterface
    public void updateWorkoutState(String json) { publish("/meutreino/workout", json); }

    @JavascriptInterface
    public void updateCompletedWorkout(String json) { publish("/meutreino/completed-workout", json); }

    @JavascriptInterface
    public void updateWorkoutCatalog(String json) { publish("/meutreino/catalog", json); }

    @JavascriptInterface
    public void updateWorkoutSessionReset(String json) { publish("/meutreino/session-reset", json); }

    @JavascriptInterface
    public void updateActivityState(String json) { publish("/meutreino/activity", json); }

    @JavascriptInterface
    public void requestStepCounterPermission() {
        Activity activity = activityRef.get();
        if (!(activity instanceof MainActivity)) return;
        activity.runOnUiThread(() -> ((MainActivity) activity).requestStepCounterPermission());
    }

    @JavascriptInterface
    public void updateDailyActivityState(String json) { publish("/meutreino/daily-goals", json); }

    @JavascriptInterface
    public void configureHydrationReminders(String json) {
        Activity activity = activityRef.get();
        if (!(activity instanceof MainActivity)) return;
        activity.runOnUiThread(() -> ((MainActivity) activity).configureHydrationReminders(json));
    }

    @JavascriptInterface
    public void updateHydrationIntake(String json) {
        HydrationReminderReceiver.updateDailyIntake(context, json);
    }

    @JavascriptInterface
    public void getHydrationReminderState() {
        MainActivity.dispatchHydrationState(context);
    }



    @JavascriptInterface
    public void setSystemBarsStyle(String style) {
        Activity activity = activityRef.get();
        if (activity == null) return;
        boolean darkIcons = "LIGHT".equalsIgnoreCase(style);
        activity.runOnUiThread(() -> {
            WindowInsetsControllerCompat controller =
                WindowCompat.getInsetsController(activity.getWindow(), activity.getWindow().getDecorView());
            controller.setAppearanceLightNavigationBars(darkIcons);
            controller.setAppearanceLightStatusBars(darkIcons);
        });
    }

    @JavascriptInterface
    public void checkConnectedWearables() {
        Wearable.getNodeClient(context).getConnectedNodes()
            .addOnSuccessListener(nodes -> dispatchConnectionStatus(nodes, null))
            .addOnFailureListener(error -> dispatchConnectionStatus(null, error));
    }

    private void dispatchConnectionStatus(List<Node> nodes, Exception error) {
        Activity activity = activityRef.get();
        if (activity == null) return;
        JSONObject result = new JSONObject();
        try {
            JSONArray connected = new JSONArray();
            if (nodes != null) {
                for (Node node : nodes) {
                    connected.put(new JSONObject()
                        .put("id", node.getId())
                        .put("name", node.getDisplayName())
                        .put("nearby", node.isNearby()));
                }
            }
            result.put("connected", nodes != null && !nodes.isEmpty());
            result.put("devices", connected);
            result.put("checkedAt", System.currentTimeMillis());
            if (error != null) result.put("error", error.getMessage() == null ? "Falha ao consultar dispositivos." : error.getMessage());
        } catch (Exception ignored) {
        }
        String payload = JSONObject.quote(result.toString());
        activity.runOnUiThread(() -> {
            com.getcapacitor.Bridge bridge = ((MainActivity) activity).getBridge();
            if (bridge == null) return;
            bridge.getWebView().evaluateJavascript(
                "if(typeof window.handleWearConnectionStatus==='function'){window.handleWearConnectionStatus(" + payload + ");}",
                null
            );
        });
    }

    private void publish(String path, String json) {
        if (json == null || json.isEmpty()) return;
        try {
            PutDataMapRequest request = PutDataMapRequest.create(path);
            request.getDataMap().putString("json", json);
            request.getDataMap().putLong("updatedAtMs", System.currentTimeMillis());
            Wearable.getDataClient(context).putDataItem(request.asPutDataRequest().setUrgent());
        } catch (Exception ignored) {
            // Google Play services queues DataItems while connected peers are unavailable.
        }
    }
}
