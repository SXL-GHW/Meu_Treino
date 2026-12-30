package com.sxlghw.meutreino;

import com.google.android.gms.wearable.DataEvent;
import com.google.android.gms.wearable.DataEventBuffer;
import com.google.android.gms.wearable.DataMapItem;
import com.google.android.gms.wearable.Wearable;
import com.google.android.gms.wearable.WearableListenerService;

public class WearCommandListenerService extends WearableListenerService {
    @Override
    public void onDataChanged(DataEventBuffer dataEvents) {
        for (DataEvent event : dataEvents) {
            if (event.getType() != DataEvent.TYPE_CHANGED) continue;
            String path = event.getDataItem().getUri().getPath();
            if (path == null || !path.startsWith("/meutreino/commands/")) continue;
            String json = DataMapItem.fromDataItem(event.getDataItem()).getDataMap().getString("json");
            if (json == null || json.isEmpty()) continue;
            WearCommandInbox.enqueue(this, json);
            Wearable.getDataClient(this).deleteDataItems(event.getDataItem().getUri());
            MainActivity.dispatchPendingCommands(this);
        }
    }
}
