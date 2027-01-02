package com.sxlghw.meutreino.wear

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/** Wake-up fallback used when the watch display is off or the device enters idle mode. */
class RestAlertReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent?) {
        val restEndAtMs = intent?.getLongExtra("restEndAtMs", 0L) ?: return
        if (restEndAtMs <= 0L) return

        val appContext = context.applicationContext
        WatchStateStore.initialize(appContext)
        val session = WatchStateStore.state.value.workout ?: return
        if (!session.active || session.restEndAtMs != restEndAtMs) return

        RestAlertDispatcher.fire(appContext, session, restEndAtMs)
    }
}
