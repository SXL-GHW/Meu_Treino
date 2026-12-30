package com.sxlghw.meutreino;

import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.webkit.WebView;

import androidx.activity.EdgeToEdge;

import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeActivity;

import org.json.JSONObject;

import java.lang.ref.WeakReference;

public class MainActivity extends BridgeActivity {
    private static volatile WeakReference<MainActivity> activeActivity = new WeakReference<>(null);
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private boolean dispatchInProgress = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        Bridge currentBridge = getBridge();
        if (currentBridge != null) {
            currentBridge.getWebView().addJavascriptInterface(new WearNativeBridge(this), "NativeBridge");
        }
        activeActivity = new WeakReference<>(this);
        scheduleCommandDelivery(500);
    }

    @Override
    protected void onResume() {
        super.onResume();
        activeActivity = new WeakReference<>(this);
        scheduleCommandDelivery(350);
    }

    @Override
    protected void onDestroy() {
        if (activeActivity.get() == this) activeActivity = new WeakReference<>(null);
        mainHandler.removeCallbacksAndMessages(null);
        super.onDestroy();
    }

    public static void dispatchPendingCommands(android.content.Context context) {
        MainActivity activity = activeActivity.get();
        if (activity != null) activity.scheduleCommandDelivery(100);
    }

    private void scheduleCommandDelivery(long delayMs) {
        mainHandler.postDelayed(this::deliverPendingCommands, delayMs);
    }

    private void deliverPendingCommands() {
        if (dispatchInProgress) return;
        Bridge currentBridge = getBridge();
        if (currentBridge == null) {
            scheduleCommandDelivery(500);
            return;
        }
        String pending = WearCommandInbox.peek(this);
        if (pending == null || pending.equals("[]")) return;

        WebView webView = currentBridge.getWebView();
        final String encoded;
        try {
            encoded = JSONObject.quote(pending);
        } catch (Exception error) {
            return;
        }

        dispatchInProgress = true;
        String script = "(function(){if(typeof window.handleWearCommandBatch!=='function')return false;window.handleWearCommandBatch(" + encoded + ");return true;})()";
        webView.evaluateJavascript(script, value -> {
            dispatchInProgress = false;
            if ("true".equals(value)) {
                WearCommandInbox.acknowledge(this, pending);
                String remaining = WearCommandInbox.peek(this);
                if (remaining != null && !remaining.equals("[]")) scheduleCommandDelivery(100);
            } else {
                scheduleCommandDelivery(650);
            }
        });
    }
}
