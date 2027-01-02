package com.sxlghw.meutreino;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Build;
import android.os.IBinder;
import android.provider.Settings;

import androidx.core.app.NotificationCompat;
import androidx.core.content.ContextCompat;

import org.json.JSONArray;
import org.json.JSONObject;

public final class LocationTrackingService extends Service implements LocationListener {
    public static final String ACTION_START = "com.sxlghw.meutreino.gps.START";
    public static final String ACTION_PAUSE = "com.sxlghw.meutreino.gps.PAUSE";
    public static final String ACTION_RESUME = "com.sxlghw.meutreino.gps.RESUME";
    public static final String ACTION_FINISH = "com.sxlghw.meutreino.gps.FINISH";
    public static final String ACTION_DISCARD = "com.sxlghw.meutreino.gps.DISCARD";
    public static final String ACTION_REFRESH = "com.sxlghw.meutreino.gps.REFRESH";

    private static final String PREFS = "meu_treino_gps";
    private static final String SESSION_KEY = "session_json";
    private static final String CHANNEL_ID = "meu_treino_gps_tracking_v1";
    private static final int NOTIFICATION_ID = 7412;
    private LocationManager locationManager;
    private JSONObject session;
    private boolean foregroundStarted = false;

    public static String readState(Context context) {
        String value = context.getApplicationContext()
            .getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .getString(SESSION_KEY, null);
        return value == null || value.trim().isEmpty() ? "{\"status\":\"none\"}" : value;
    }

    public static void discardFromWatch(Context context) {
        Context appContext = context.getApplicationContext();
        appContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().remove(SESSION_KEY).apply();
        appContext.stopService(new Intent(appContext, LocationTrackingService.class));
        MainActivity.dispatchGpsTrackingUpdate(
            appContext,
            "{\\"status\\":\\"none\\",\\"discardedFromWatch\\":true}"
        );
    }

    public static String readStateForUi(Context context) {
        String value = readState(context);
        try {
            JSONObject state = new JSONObject(value);
            if (!"finished".equals(state.optString("status"))) {
                JSONArray points = state.optJSONArray("routePoints");
                state.remove("routePoints");
                state.put("routePointCount", points == null ? 0 : points.length());
            }
            return state.toString();
        } catch (Exception ignored) {
            return value;
        }
    }

    private void saveState() {
        if (session == null) return;
        getSharedPreferences(PREFS, MODE_PRIVATE).edit().putString(SESSION_KEY, session.toString()).apply();
    }

    private void publishState() {
        if (session == null) {
            MainActivity.dispatchGpsTrackingUpdate(this, "{\"status\":\"none\"}");
            return;
        }
        saveState();
        try {
            JSONObject visible = new JSONObject(session.toString());
            if (!"finished".equals(session.optString("status"))) {
                JSONArray points = session.optJSONArray("routePoints");
                visible.remove("routePoints");
                visible.put("routePointCount", points == null ? 0 : points.length());
            }
            MainActivity.dispatchGpsTrackingUpdate(this, visible.toString());
        } catch (Exception ignored) {
            MainActivity.dispatchGpsTrackingUpdate(this, session.toString());
        }
    }

    private void publishError(String message) {
        try {
            JSONObject error = new JSONObject();
            error.put("status", "error");
            error.put("message", message);
            MainActivity.dispatchGpsTrackingUpdate(this, error.toString());
        } catch (Exception ignored) { }
    }

    @Override
    public void onCreate() {
        super.onCreate();
        locationManager = (LocationManager) getSystemService(LOCATION_SERVICE);
        createNotificationChannel();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent == null ? ACTION_REFRESH : intent.getAction();
        if (ACTION_START.equals(action)) {
            startNewSession(intent == null ? "corrida" : intent.getStringExtra("activityType"));
        } else if (ACTION_PAUSE.equals(action)) {
            pauseSession();
        } else if (ACTION_RESUME.equals(action)) {
            resumeSession();
        } else if (ACTION_FINISH.equals(action)) {
            finishSession();
        } else if (ACTION_DISCARD.equals(action)) {
            discardSession();
        } else {
            restoreSession();
        }
        return START_STICKY;
    }

    private boolean hasFineLocationPermission() {
        return ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION)
            == PackageManager.PERMISSION_GRANTED;
    }

    private void startNewSession(String activityType) {
        if (!hasFineLocationPermission()) {
            publishError("Para monitorar o percurso, permita o acesso à localização precisa.");
            stopSelf();
            return;
        }
        if (locationManager == null || !locationManager.isProviderEnabled(LocationManager.GPS_PROVIDER)) {
            publishError("Ative a localização/GPS do celular e tente iniciar novamente.");
            stopSelf();
            return;
        }
        try {
            long now = System.currentTimeMillis();
            session = new JSONObject();
            session.put("id", "gps-" + now);
            session.put("activityType", activityType == null || activityType.trim().isEmpty() ? "corrida" : activityType);
            session.put("status", "running");
            session.put("startedAtMs", now);
            session.put("startedDate", "");
            session.put("finishedAtMs", JSONObject.NULL);
            session.put("runningSinceMs", now);
            session.put("elapsedMs", 0L);
            session.put("elapsedSeconds", 0L);
            session.put("activeElapsedMs", 0L);
            session.put("activeElapsedSeconds", 0L);
            session.put("distanceMeters", 0.0);
            session.put("currentSpeedKmh", 0.0);
            session.put("accuracyMeters", JSONObject.NULL);
            session.put("lastFixAtMs", JSONObject.NULL);
            session.put("routePoints", new JSONArray());
            session.put("gpsSignal", "searching");
            session.put("updatedAtMs", now);
            saveState();
            startAsForeground();
            requestGpsUpdates();
            publishState();
        } catch (Exception error) {
            publishError(error.getMessage() == null ? "Não foi possível iniciar o GPS." : error.getMessage());
            stopTrackingUpdates();
            stopSelf();
        }
    }

    private void restoreSession() {
        try {
            String stored = readState(this);
            JSONObject restored = new JSONObject(stored);
            String status = restored.optString("status", "none");
            if (!"running".equals(status) && !"paused".equals(status)) {
                stopSelf();
                return;
            }
            session = restored;
            startAsForeground();
            if ("running".equals(status)) requestGpsUpdates();
            publishState();
        } catch (Exception error) {
            stopSelf();
        }
    }

    private void startAsForeground() {
        Notification notification = buildNotification();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION);
        } else {
            startForeground(NOTIFICATION_ID, notification);
        }
        foregroundStarted = true;
    }

    private void requestGpsUpdates() {
        if (!hasFineLocationPermission()) {
            publishError("A permissão de localização precisa não está mais disponível.");
            return;
        }
        if (locationManager == null || !locationManager.isProviderEnabled(LocationManager.GPS_PROVIDER)) {
            try {
                session.put("gpsSignal", "disabled");
                session.put("gpsMessage", "Ative a localização/GPS para continuar.");
                publishState();
            } catch (Exception ignored) { }
            return;
        }
        try {
            locationManager.requestLocationUpdates(LocationManager.GPS_PROVIDER, 2000L, 2.0f, this);
            try {
                session.put("gpsSignal", "searching");
                session.put("gpsMessage", "Procurando sinal de GPS...");
                session.put("updatedAtMs", System.currentTimeMillis());
                publishState();
            } catch (Exception ignored) { }
        } catch (SecurityException error) {
            publishError("O Android bloqueou o acesso ao GPS. Confira a permissão de localização precisa.");
        } catch (Exception error) {
            publishError("Não foi possível ativar o GPS: " + (error.getMessage() == null ? "erro desconhecido" : error.getMessage()));
        }
    }

    private void pauseSession() {
        if (session == null) return;
        if (!"running".equals(session.optString("status"))) return;
        accumulateElapsedTime();
        try {
            session.put("status", "paused");
            session.put("runningSinceMs", 0L);
            session.put("gpsSignal", "paused");
            session.put("updatedAtMs", System.currentTimeMillis());
        } catch (Exception ignored) { }
        stopTrackingUpdates();
        updateForegroundNotification();
        publishState();
    }

    private void resumeSession() {
        if (session == null || !"paused".equals(session.optString("status"))) return;
        if (!hasFineLocationPermission()) {
            publishError("Permita novamente a localização precisa para retomar o monitoramento.");
            return;
        }
        try {
            session.put("status", "running");
            session.put("runningSinceMs", System.currentTimeMillis());
            session.put("gpsSignal", "searching");
            session.put("gpsMessage", "Retomando sinal de GPS...");
            session.put("updatedAtMs", System.currentTimeMillis());
            startAsForeground();
            requestGpsUpdates();
            publishState();
        } catch (Exception error) {
            publishError("Não foi possível retomar o GPS.");
        }
    }

    private void finishSession() {
        if (session == null) return;
        if ("running".equals(session.optString("status"))) accumulateElapsedTime();
        try {
            long now = System.currentTimeMillis();
            session.put("status", "finished");
            session.put("runningSinceMs", 0L);
            session.put("finishedAtMs", now);
            session.put("gpsSignal", "finished");
            session.put("updatedAtMs", now);
            long elapsed = session.optLong("elapsedMs", 0L);
            double distanceKm = session.optDouble("distanceMeters", 0.0) / 1000.0;
            session.put("averageSpeedKmh", elapsed > 0 ? distanceKm / (elapsed / 3600000.0) : 0.0);
            session.put("averagePaceSecondsPerKm", distanceKm > 0 ? (elapsed / 1000.0) / distanceKm : JSONObject.NULL);
        } catch (Exception ignored) { }
        stopTrackingUpdates();
        publishState();
        stopForeground(true);
        foregroundStarted = false;
        stopSelf();
    }

    private void discardSession() {
        stopTrackingUpdates();
        getSharedPreferences(PREFS, MODE_PRIVATE).edit().remove(SESSION_KEY).apply();
        session = null;
        MainActivity.dispatchGpsTrackingUpdate(this, "{\"status\":\"none\"}");
        if (foregroundStarted) stopForeground(true);
        foregroundStarted = false;
        stopSelf();
    }

    private void accumulateElapsedTime() {
        if (session == null) return;
        long stored = session.optLong("elapsedMs", 0L);
        long runningSince = session.optLong("runningSinceMs", 0L);
        if (runningSince > 0) stored += Math.max(0L, System.currentTimeMillis() - runningSince);
        try {
            session.put("elapsedMs", stored);
            session.put("elapsedSeconds", stored / 1000L);
        } catch (Exception ignored) { }
    }

    private long currentElapsedMs() {
        if (session == null) return 0L;
        long stored = session.optLong("elapsedMs", 0L);
        if ("running".equals(session.optString("status"))) {
            stored += Math.max(0L, System.currentTimeMillis() - session.optLong("runningSinceMs", System.currentTimeMillis()));
        }
        return stored;
    }

    private void stopTrackingUpdates() {
        if (locationManager != null) {
            try { locationManager.removeUpdates(this); }
            catch (SecurityException ignored) { }
        }
    }

    @Override
    public void onLocationChanged(Location location) {
        if (session == null || !"running".equals(session.optString("status")) || location == null) return;
        float accuracy = location.hasAccuracy() ? location.getAccuracy() : 999f;
        if (accuracy > 45f) {
            try {
                session.put("accuracyMeters", accuracy);
                session.put("gpsSignal", "weak");
                session.put("gpsMessage", "Sinal fraco. Aguarde um posicionamento melhor.");
                session.put("updatedAtMs", System.currentTimeMillis());
                publishState();
            } catch (Exception ignored) { }
            return;
        }

        try {
            JSONArray points = session.optJSONArray("routePoints");
            if (points == null) points = new JSONArray();
            JSONObject previous = points.length() > 0 ? points.optJSONObject(points.length() - 1) : null;
            long now = location.getTime() > 0 ? location.getTime() : System.currentTimeMillis();
            double distanceMeters = session.optDouble("distanceMeters", 0.0);
            double currentSpeedKmh = location.hasSpeed() ? Math.max(0.0, location.getSpeed() * 3.6) : 0.0;

            boolean hasPreviousFix = session.has("lastCalcLat") && session.has("lastCalcLon");
            if (hasPreviousFix) {
                double previousLat = session.optDouble("lastCalcLat");
                double previousLon = session.optDouble("lastCalcLon");
                float[] result = new float[1];
                Location.distanceBetween(previousLat, previousLon,
                    location.getLatitude(), location.getLongitude(), result);
                double segment = result[0];
                long previousTime = session.optLong("lastCalcTimeMs", now);
                double seconds = Math.max(0.5, (now - previousTime) / 1000.0);
                if (segment >= 2.0 && segment <= 250.0) {
                    distanceMeters += segment;
                    if (currentSpeedKmh <= 0.1) currentSpeedKmh = segment / seconds * 3.6;
                }
                if ("passeio_pet".equals(session.optString("activityType")) && currentSpeedKmh >= 1.5) {
                    long activeElapsedMs = session.optLong("activeElapsedMs", 0L)
                        + Math.round(Math.min(seconds, 10.0) * 1000.0);
                    session.put("activeElapsedMs", activeElapsedMs);
                    session.put("activeElapsedSeconds", activeElapsedMs / 1000L);
                }
            }
            session.put("lastCalcLat", location.getLatitude());
            session.put("lastCalcLon", location.getLongitude());
            session.put("lastCalcTimeMs", now);

            boolean addPoint = previous == null;
            if (previous != null) {
                float[] pointDistance = new float[1];
                Location.distanceBetween(previous.optDouble("lat"), previous.optDouble("lon"),
                    location.getLatitude(), location.getLongitude(), pointDistance);
                addPoint = pointDistance[0] >= 4.0 || now - previous.optLong("timeMs", now) >= 5000L;
            }
            if (addPoint && points.length() < 5000) {
                JSONObject point = new JSONObject();
                point.put("lat", location.getLatitude());
                point.put("lon", location.getLongitude());
                point.put("altitude", location.hasAltitude() ? location.getAltitude() : JSONObject.NULL);
                point.put("accuracy", accuracy);
                point.put("timeMs", now);
                points.put(point);
            }
            long elapsed = currentElapsedMs();
            double distanceKm = distanceMeters / 1000.0;
            double averageSpeed = elapsed > 0 ? distanceKm / (elapsed / 3600000.0) : 0.0;
            session.put("distanceMeters", distanceMeters);
            session.put("routePoints", points);
            session.put("accuracyMeters", accuracy);
            session.put("lastFixAtMs", now);
            session.put("currentSpeedKmh", currentSpeedKmh);
            session.put("averageSpeedKmh", averageSpeed);
            session.put("elapsedSeconds", elapsed / 1000L);
            session.put("gpsSignal", "good");
            session.put("gpsMessage", "GPS conectado");
            session.put("updatedAtMs", System.currentTimeMillis());
            publishState();
            updateForegroundNotification();
        } catch (Exception ignored) { }
    }

    @Override
    public void onProviderDisabled(String provider) {
        if (session == null || !LocationManager.GPS_PROVIDER.equals(provider)) return;
        try {
            session.put("gpsSignal", "disabled");
            session.put("gpsMessage", "GPS desativado. Ative a localização para continuar.");
            session.put("updatedAtMs", System.currentTimeMillis());
            publishState();
        } catch (Exception ignored) { }
    }

    @Override
    public void onProviderEnabled(String provider) {
        if (session == null || !LocationManager.GPS_PROVIDER.equals(provider)) return;
        requestGpsUpdates();
    }

    @Override
    public void onStatusChanged(String provider, int status, android.os.Bundle extras) { }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager manager = getSystemService(NotificationManager.class);
        if (manager == null) return;
        NotificationChannel channel = new NotificationChannel(
            CHANNEL_ID, "Atividade monitorada por GPS", NotificationManager.IMPORTANCE_LOW);
        channel.setDescription("Indica quando o Meu Treino está registrando um percurso.");
        manager.createNotificationChannel(channel);
    }

    private Notification buildNotification() {
        String type = session == null ? "Atividade" : activityLabel(session.optString("activityType"));
        double km = session == null ? 0.0 : session.optDouble("distanceMeters", 0.0) / 1000.0;
        String status = session != null && "paused".equals(session.optString("status"))
            ? "Monitoramento pausado" : "GPS ativo";
        return new NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(android.R.drawable.ic_menu_mylocation)
            .setContentTitle("Meu Treino · " + type)
            .setContentText(status + " · " + String.format(java.util.Locale.US, "%.2f km", km))
            .setCategory(NotificationCompat.CATEGORY_SERVICE)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setShowWhen(false)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .build();
    }

    private void updateForegroundNotification() {
        if (!foregroundStarted) return;
        NotificationManager manager = getSystemService(NotificationManager.class);
        if (manager != null) manager.notify(NOTIFICATION_ID, buildNotification());
    }

    private String activityLabel(String type) {
        if ("corrida".equals(type)) return "Corrida";
        if ("caminhada".equals(type)) return "Caminhada";
        if ("bicicleta".equals(type)) return "Ciclismo";
        if ("trilha".equals(type)) return "Trilha";
        if ("patins".equals(type)) return "Patins";
        return "Atividade";
    }

    @Override
    public void onDestroy() {
        stopTrackingUpdates();
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
