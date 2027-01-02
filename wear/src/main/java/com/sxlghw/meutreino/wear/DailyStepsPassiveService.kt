package com.sxlghw.meutreino.wear

import androidx.health.services.client.PassiveListenerService
import androidx.health.services.client.data.DataPointContainer
import androidx.health.services.client.data.DataType
import com.google.android.gms.wearable.PutDataMapRequest
import com.google.android.gms.wearable.Wearable
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class DailyStepsPassiveService : PassiveListenerService() {
    override fun onNewDataPointsReceived(dataPoints: DataPointContainer) {
        val dailySteps = dataPoints.getData(DataType.STEPS_DAILY)
            .maxOfOrNull { it.value }
            ?.coerceAtLeast(0L)
            ?: return
        val date = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
        val now = System.currentTimeMillis()

        WatchStateStore.updateLocalDailySteps(this, date, dailySteps)

        try {
            val payload = JSONObject()
                .put("date", date)
                .put("steps", dailySteps)
                .put("source", "wear-health-services")
                .put("updatedAtMs", now)
                .toString()
            val request = PutDataMapRequest.create("/meutreino/watch-steps")
            request.dataMap.putString("json", payload)
            request.dataMap.putLong("updatedAtMs", now)
            Wearable.getDataClient(this)
                .putDataItem(request.asPutDataRequest().setUrgent())
        } catch (error: Exception) {
            android.util.Log.w("MeuTreinoWatch", "Não foi possível sincronizar os passos do relógio.", error)
        }
    }
}
