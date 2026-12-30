package com.sxlghw.meutreino;

import android.content.Context;
import android.webkit.JavascriptInterface;

import com.google.android.gms.wearable.PutDataMapRequest;
import com.google.android.gms.wearable.Wearable;

public final class WearNativeBridge {
    private final Context context;

    public WearNativeBridge(Context context) {
        this.context = context.getApplicationContext();
    }

    @JavascriptInterface
    public void updateWorkoutState(String json) { publish("/meutreino/workout", json); }

    @JavascriptInterface
    public void updateWorkoutCatalog(String json) { publish("/meutreino/catalog", json); }

    @JavascriptInterface
    public void updateActivityState(String json) { publish("/meutreino/activity", json); }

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
