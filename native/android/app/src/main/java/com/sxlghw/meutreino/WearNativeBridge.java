package com.sxlghw.meutreino;

import android.app.Activity;
import android.content.Context;
import android.webkit.JavascriptInterface;

import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import com.google.android.gms.wearable.Node;
import com.google.android.gms.wearable.PutDataMapRequest;
import com.google.android.gms.wearable.Wearable;

import org.json.JSONArray;
import org.json.JSONObject;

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
    public void updateWorkoutState(String json) { publish("/meutreino/workout", json); }

    @JavascriptInterface
    public void updateCompletedWorkout(String json) { publish("/meutreino/completed-workout", json); }

    @JavascriptInterface
    public void updateWorkoutCatalog(String json) { publish("/meutreino/catalog", json); }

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
