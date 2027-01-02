package com.sxlghw.meutreino;

import com.google.android.gms.wearable.DataEvent;
import com.google.android.gms.wearable.DataEventBuffer;
import com.google.android.gms.wearable.DataMapItem;
import com.google.android.gms.wearable.Wearable;
import com.google.android.gms.wearable.WearableListenerService;
import com.google.android.gms.wearable.PutDataMapRequest;
import org.json.JSONObject;

public class WearCommandListenerService extends WearableListenerService {
    @Override
    public void onDataChanged(DataEventBuffer dataEvents) {
        for (DataEvent event : dataEvents) {
            if (event.getType() != DataEvent.TYPE_CHANGED) continue;
            String path = event.getDataItem().getUri().getPath();
            if (path == null) continue;
            String json = DataMapItem.fromDataItem(event.getDataItem()).getDataMap().getString("json");
            if ("/meutreino/watch-steps".equals(path)) {
                if (json != null && !json.isEmpty()) MainActivity.receiveWatchDailySteps(this, json);
                Wearable.getDataClient(this).deleteDataItems(event.getDataItem().getUri());
                continue;
            }
            if (!path.startsWith("/meutreino/commands/")) continue;
            if (json == null || json.isEmpty()) continue;
            String action;
            try { action = new JSONObject(json).optString("action", ""); }
            catch (Exception ignored) { action = ""; }
            if ("discard_gps_activity".equals(action)) {
                LocationTrackingService.discardFromWatch(this);
                try {
                    long now = System.currentTimeMillis();
                    JSONObject clear = new JSONObject().put("clear", true).put("active", false)
                        .put("activityType", "").put("startedAtMs", 0L)
                        .put("source", "gps-monitor").put("updatedAtMs", now);
                    PutDataMapRequest request = PutDataMapRequest.create("/meutreino/activity");
                    request.getDataMap().putString("json", clear.toString());
                    request.getDataMap().putLong("updatedAtMs", now);
                    Wearable.getDataClient(this).putDataItem(request.asPutDataRequest().setUrgent());
                } catch (Exception ignored) { }
            } else {
                WearCommandInbox.enqueue(this, json);
                MainActivity.dispatchPendingCommands(this);
            }
            Wearable.getDataClient(this).deleteDataItems(event.getDataItem().getUri());
        }
    }
}
