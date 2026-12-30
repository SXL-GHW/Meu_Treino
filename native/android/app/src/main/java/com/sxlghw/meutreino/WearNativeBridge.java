package com.sxlghw.meutreino;

import android.app.Activity;
import android.content.Context;
import android.webkit.JavascriptInterface;

import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import com.google.android.gms.wearable.PutDataMapRequest;
import com.google.android.gms.wearable.Wearable;

import java.lang.ref.WeakReference;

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

    private void publish(String path, String json) {
        if (json == null || json.isEmpty()) return;
        try {
            PutDataMapRequest request = PutDataMapRequest.create(path);
            request.getDataMap().putString("json", json);
            request.getDataMap().putLong("updatedAtMs", System.currentTimeMillis());
            Wearable.getDataClient(context).putDataItem(request.asPutDataRequest().setUrgent());
        } catch (Exception ignored) {
            // Google Play services keeps DataItems synchronized across reconnects.
        }
    }
}
