package com.sxlghw.meutreino;

import android.app.Activity;
import android.content.ContentValues;
import android.content.Context;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.webkit.JavascriptInterface;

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
