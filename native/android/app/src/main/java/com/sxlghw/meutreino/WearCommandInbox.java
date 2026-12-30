package com.sxlghw.meutreino;

import android.content.Context;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.Iterator;
import java.util.Set;

public final class WearCommandInbox {
    private static final String PREFS = "meu_treino_wear_commands";
    private static final String PENDING = "pending";
    private static final String PROCESSED = "processed";

    private WearCommandInbox() {}

    public static synchronized void enqueue(Context context, String rawJson) {
        if (rawJson == null || rawJson.isEmpty()) return;
        SharedPreferences prefs = context.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        try {
            JSONObject incoming = new JSONObject(rawJson);
            String commandId = incoming.optString("commandId", "");
            Set<String> processed = new HashSet<>(prefs.getStringSet(PROCESSED, new HashSet<>()));
            if (!commandId.isEmpty() && processed.contains(commandId)) return;

            JSONArray pending = new JSONArray(prefs.getString(PENDING, "[]"));
            for (int i = 0; i < pending.length(); i++) {
                JSONObject existing = pending.optJSONObject(i);
                if (existing != null && !commandId.isEmpty() && commandId.equals(existing.optString("commandId"))) return;
            }
            pending.put(incoming);
            prefs.edit().putString(PENDING, pending.toString()).apply();
        } catch (JSONException ignored) {
        }
    }

    public static synchronized String peek(Context context) {
        return context.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(PENDING, "[]");
    }

    public static synchronized void acknowledge(Context context, String deliveredJson) {
        SharedPreferences prefs = context.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        try {
            JSONArray delivered = new JSONArray(deliveredJson);
            Set<String> deliveredIds = new HashSet<>();
            for (int i = 0; i < delivered.length(); i++) {
                JSONObject item = delivered.optJSONObject(i);
                if (item != null) {
                    String id = item.optString("commandId", "");
                    if (!id.isEmpty()) deliveredIds.add(id);
                }
            }

            JSONArray current = new JSONArray(prefs.getString(PENDING, "[]"));
            JSONArray remaining = new JSONArray();
            Set<String> processed = new HashSet<>(prefs.getStringSet(PROCESSED, new HashSet<>()));
            for (int i = 0; i < current.length(); i++) {
                JSONObject item = current.optJSONObject(i);
                if (item == null) continue;
                String id = item.optString("commandId", "");
                if (!id.isEmpty() && deliveredIds.contains(id)) processed.add(id);
                else remaining.put(item);
            }
            if (processed.size() > 300) {
                Iterator<String> iterator = processed.iterator();
                while (processed.size() > 200 && iterator.hasNext()) {
                    iterator.next();
                    iterator.remove();
                }
            }
            prefs.edit().putString(PENDING, remaining.toString()).putStringSet(PROCESSED, processed).apply();
        } catch (JSONException ignored) {
        }
    }
}
