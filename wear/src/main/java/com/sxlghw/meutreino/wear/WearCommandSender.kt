package com.sxlghw.meutreino.wear

import android.content.Context
import com.google.android.gms.wearable.PutDataMapRequest
import com.google.android.gms.wearable.Wearable
import org.json.JSONObject
import java.util.UUID

object WearCommandSender {
    fun send(context: Context, command: JSONObject) {
        val commandId = command.optString("commandId").takeIf { it.isNotBlank() } ?: UUID.randomUUID().toString()
        command.put("commandId", commandId)
        command.put("createdAtMs", System.currentTimeMillis())
        val request = PutDataMapRequest.create("/meutreino/commands/$commandId")
        request.dataMap.putString("json", command.toString())
        request.dataMap.putLong("createdAtMs", System.currentTimeMillis())
        Wearable.getDataClient(context.applicationContext)
            .putDataItem(request.asPutDataRequest().setUrgent())
    }
}
