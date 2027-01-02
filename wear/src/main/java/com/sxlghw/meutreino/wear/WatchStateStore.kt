package com.sxlghw.meutreino.wear

import android.content.Context
import androidx.wear.tiles.TileService
import kotlinx.coroutines.flow.MutableStateFlow
import org.json.JSONArray
import org.json.JSONObject

data class WatchExercise(
    val uid: String,
    val name: String,
    val reps: String,
    val series: Int,
    val doneSets: List<Int>,
    val load: String,
    val bodyweight: Boolean,
    val restSeconds: Int,
    val kind: String,
    val setRecords: List<WatchSetRecord> = emptyList(),
    val equipment: String = "",
    val tip: String = "",
    val thumbnailBase64: String = "",
    val cardioStartedAtMs: Long? = null,
    val cardioDistanceKm: String = "",
    val cardioEffort: String = "",
    val cardioDetails: WatchCardioDetails? = null
)

data class WatchSetRecord(
    val setIndex: Int,
    val reps: String,
    val load: String,
    val bodyweight: Boolean
)

data class WatchCardioDetails(
    val durationSeconds: Int,
    val durationMinutes: Double,
    val distanceKm: String,
    val effortField: String,
    val effortValue: String
)

data class WatchWorkout(
    val id: String,
    val name: String,
    val duration: String,
    val weekday: String,
    val items: List<WatchExercise>
)

data class WatchWorkoutSession(
    val active: Boolean,
    val workoutId: String,
    val workoutName: String,
    val startedAtMs: Long,
    val exerciseIndex: Int,
    val items: List<WatchExercise>,
    val restEndAtMs: Long?,
    val restPaused: Boolean,
    val restRemainingSeconds: Int,
    val activeSetIndex: Int? = null,
    val activeSetReps: String? = null,
    val activeSetLoad: String? = null,
    val awaitingExerciseStart: Boolean = false,
    val updatedAtMs: Long = 0L
)

data class WatchActivitySession(
    val active: Boolean,
    val activityType: String,
    val startedAtMs: Long,
    val finishedAtMs: Long?
)

data class WatchSnapshot(
    val workouts: List<WatchWorkout> = emptyList(),
    val todayWorkoutId: String? = null,
    val workout: WatchWorkoutSession? = null,
    val activity: WatchActivitySession? = null,
    val accentColor: String = "#4F8CFF",
    val themeMode: String = "dark",
    val updatedAtMs: Long = 0L,
    val lastCompletedWorkout: String? = null
)

object WatchStateStore {
    private const val PREFS = "meu_treino_watch_state"
    private const val KEY_CATALOG = "catalog"
    private const val KEY_WORKOUT = "workout"
    private const val KEY_ACTIVITY = "activity"
    private const val KEY_LAST_COMPLETED = "last_completed_workout"
    private const val KEY_DAILY_GOALS = "daily_goals"

    val state = MutableStateFlow(WatchSnapshot())

    fun initialize(context: Context) {
        val prefs = context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val catalog = prefs.getString(KEY_CATALOG, null)
        val workout = prefs.getString(KEY_WORKOUT, null)
        val activity = prefs.getString(KEY_ACTIVITY, null)
        val lastCompleted = prefs.getString(KEY_LAST_COMPLETED, null)
        state.value = WatchSnapshot(
            workouts = catalog?.let(::parseCatalogWorkouts).orEmpty(),
            todayWorkoutId = catalog?.let(::parseTodayWorkoutId),
            workout = workout?.let(::parseWorkoutSession),
            activity = activity?.let(::parseActivitySession),
            accentColor = catalog?.let(::parseAccentColor) ?: "#4F8CFF",
            themeMode = catalog?.let(::parseThemeMode) ?: "dark",
            updatedAtMs = System.currentTimeMillis(),
            lastCompletedWorkout = lastCompleted
        )
    }

    fun receiveData(context: Context, path: String, json: String) {
        val prefs = context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        when (path) {
            "/meutreino/catalog" -> {
                prefs.edit().putString(KEY_CATALOG, json).apply()
                state.value = state.value.copy(
                    workouts = parseCatalogWorkouts(json),
                    todayWorkoutId = parseTodayWorkoutId(json),
                    accentColor = parseAccentColor(json),
                    themeMode = parseThemeMode(json),
                    updatedAtMs = System.currentTimeMillis()
                )
            }
            "/meutreino/session-reset" -> {
                val reset = try { JSONObject(json) } catch (_: Exception) { null }
                val active = state.value.workout
                val workoutId = reset?.optString("workoutId").orEmpty()
                if (reset?.optBoolean("clear", false) == true &&
                    (active == null || workoutId.isBlank() || active.workoutId == workoutId)) {
                    val lastCompleted = state.value.lastCompletedWorkout
                    val completedId = try { JSONObject(lastCompleted ?: "{}").optString("workoutId") } catch (_: Exception) { "" }
                    val clearCompleted = workoutId.isBlank() || completedId == workoutId
                    prefs.edit().apply {
                        remove(KEY_WORKOUT)
                        if (clearCompleted) remove(KEY_LAST_COMPLETED)
                    }.apply()
                    state.value = state.value.copy(
                        workout = null,
                        lastCompletedWorkout = if (clearCompleted) null else lastCompleted,
                        updatedAtMs = System.currentTimeMillis()
                    )
                }
            }
            "/meutreino/workout" -> {
                // Legacy live-session snapshots are deliberately ignored.
                // A workout in progress belongs to this device until its final result is sent.
            }
            "/meutreino/completed-workout" -> {
                val completed = try { JSONObject(json) } catch (_: Exception) { null }
                if (completed != null && completed.optString("workoutId").isNotBlank()) {
                    val active = state.value.workout
                    val completedId = completed.optString("workoutId")
                    val completedStartedAt = completed.optLong("startedAtMs", 0L)
                    val sameSession = active != null &&
                        active.workoutId == completedId &&
                        (completedStartedAt == 0L || active.startedAtMs == completedStartedAt)
                    prefs.edit().putString(KEY_LAST_COMPLETED, json).apply()
                    if (sameSession) prefs.edit().remove(KEY_WORKOUT).apply()
                    state.value = state.value.copy(
                        workout = if (sameSession) null else active,
                        lastCompletedWorkout = json,
                        updatedAtMs = System.currentTimeMillis()
                    )
                }
            }
            "/meutreino/daily-goals" -> {
                val mergedJson = mergePhoneDailyGoalsWithWatchSteps(prefs, json)
                prefs.edit().putString(KEY_DAILY_GOALS, mergedJson).apply()
                state.value = state.value.copy(updatedAtMs = System.currentTimeMillis())
                requestDailyGoalsTileUpdate(context)
            }
            "/meutreino/activity" -> {
                val incoming = parseActivitySession(json)
                val explicitClear = try { JSONObject(json).optBoolean("clear", false) } catch (_: Exception) { false }
                // Ignore empty phone snapshots while a watch-started activity is active.
                // A deliberate discard carries clear=true; a completed activity carries finishedAtMs.
                if (incoming != null || explicitClear || state.value.activity?.active != true) {
                    prefs.edit().apply {
                        if (incoming == null && explicitClear) remove(KEY_ACTIVITY) else putString(KEY_ACTIVITY, json)
                    }.apply()
                    state.value = state.value.copy(
                        activity = incoming,
                        updatedAtMs = System.currentTimeMillis()
                    )
                }
            }
        }
    }

    fun updateLocalDailySteps(context: Context, date: String, steps: Long) {
        val prefs = context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val safeSteps = steps.coerceIn(0L, 100000L)
        val storedDate = prefs.getString("watch_steps_date", "")
        val storedSteps = if (storedDate == date) prefs.getLong("watch_daily_steps", 0L) else 0L
        val nextSteps = maxOf(storedSteps, safeSteps)
        prefs.edit().putString("watch_steps_date", date).putLong("watch_daily_steps", nextSteps).apply()
        val raw = prefs.getString(KEY_DAILY_GOALS, null)
        if (raw != null) {
            try {
                val root = JSONObject(raw)
                if (root.optString("date") == date) {
                    val metrics = root.optJSONObject("metrics") ?: JSONObject()
                    val current = metrics.optLong("steps", 0L)
                    metrics.put("steps", maxOf(current, nextSteps))
                    metrics.put("watchSteps", nextSteps)
                    root.put("metrics", metrics).put("updatedAt", System.currentTimeMillis())
                    prefs.edit().putString(KEY_DAILY_GOALS, root.toString()).apply()
                    state.value = state.value.copy(updatedAtMs = System.currentTimeMillis())
                    requestDailyGoalsTileUpdate(context)
                }
            } catch (error: Exception) {
                android.util.Log.w("MeuTreinoWatch", "Falha ao atualizar os passos locais.", error)
            }
        }
    }

    private fun mergePhoneDailyGoalsWithWatchSteps(prefs: android.content.SharedPreferences, rawJson: String): String {
        return try {
            val root = JSONObject(rawJson)
            val date = root.optString("date", "")
            val storedDate = prefs.getString("watch_steps_date", "")
            if (date.isBlank() || storedDate != date) return rawJson
            val watchSteps = prefs.getLong("watch_daily_steps", 0L).coerceAtLeast(0L)
            val metrics = root.optJSONObject("metrics") ?: JSONObject()
            val phoneSteps = metrics.optLong("steps", 0L).coerceAtLeast(0L)
            metrics.put("phoneSteps", phoneSteps)
            metrics.put("watchSteps", watchSteps)
            metrics.put("steps", maxOf(phoneSteps, watchSteps))
            root.put("metrics", metrics)
            root.put("stepsMergeStrategy", "max-daily-cumulative")
            root.put("updatedAt", System.currentTimeMillis())
            root.toString()
        } catch (error: Exception) {
            android.util.Log.w("MeuTreinoWatch", "Falha ao conciliar passos do telefone e relógio.", error)
            rawJson
        }
    }

    private fun requestDailyGoalsTileUpdate(context: Context) {
        try {
            TileService.getUpdater(context.applicationContext).requestUpdate(DailyGoalsTileService::class.java)
        } catch (error: Exception) {
            android.util.Log.w("MeuTreinoWatch", "Falha ao atualizar Tile de metas.", error)
        }
    }

    fun setLocalWorkout(context: Context, workout: WatchWorkoutSession) {
        val updated = workout.copy(updatedAtMs = System.currentTimeMillis())
        val json = workoutToJson(updated).toString()
        context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .edit().putString(KEY_WORKOUT, json).remove(KEY_ACTIVITY).apply()
        state.value = state.value.copy(workout = updated, activity = null, updatedAtMs = System.currentTimeMillis())
    }

    fun updateLocalWorkout(context: Context, transform: (WatchWorkoutSession) -> WatchWorkoutSession) {
        val current = state.value.workout ?: return
        setLocalWorkout(context, transform(current))
    }

    fun clearLocalWorkout(context: Context, clearCompleted: Boolean = false) {
        context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .edit().apply {
                remove(KEY_WORKOUT)
                if (clearCompleted) remove(KEY_LAST_COMPLETED)
            }.apply()
        state.value = state.value.copy(
            workout = null,
            lastCompletedWorkout = if (clearCompleted) null else state.value.lastCompletedWorkout,
            updatedAtMs = System.currentTimeMillis()
        )
    }

    fun markWorkoutCompleted(context: Context, completedJson: String) {
        val completedId = try { JSONObject(completedJson).optString("workoutId") } catch (_: Exception) { "" }
        if (completedId.isBlank()) return
        context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .edit().putString(KEY_LAST_COMPLETED, completedJson).remove(KEY_WORKOUT).apply()
        state.value = state.value.copy(
            workout = null,
            lastCompletedWorkout = completedJson,
            updatedAtMs = System.currentTimeMillis()
        )
    }

    fun setLocalActivity(context: Context, activity: WatchActivitySession) {
        val json = JSONObject()
            .put("active", activity.active)
            .put("activityType", activity.activityType)
            .put("startedAtMs", activity.startedAtMs)
            .put("finishedAtMs", activity.finishedAtMs ?: JSONObject.NULL)
            .toString()
        context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .edit().putString(KEY_ACTIVITY, json).remove(KEY_WORKOUT).apply()
        state.value = state.value.copy(activity = activity, workout = null, updatedAtMs = System.currentTimeMillis())
    }

    fun clearLocalActivity(context: Context) {
        context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .edit().remove(KEY_ACTIVITY).apply()
        state.value = state.value.copy(activity = null, updatedAtMs = System.currentTimeMillis())
    }

    private fun mergeWorkoutProgress(
        local: WatchWorkoutSession,
        incoming: WatchWorkoutSession
    ): WatchWorkoutSession {
        // A catalog/session refresh must never rewind a workout already in progress on the watch.
        // Progress is merged only while the workout ID is unchanged; a cleared session starts fresh.
        if (local.workoutId != incoming.workoutId) return incoming

        val localByUid = local.items.associateBy { it.uid }
        val mergedByUid = incoming.items.associate { remoteItem ->
            val localItem = localByUid[remoteItem.uid]
            remoteItem.uid to if (localItem == null) remoteItem else remoteItem.copy(
                doneSets = (remoteItem.doneSets + localItem.doneSets)
                    .distinct()
                    .filter { it in 0 until remoteItem.series }
                    .sorted(),
                setRecords = (remoteItem.setRecords + localItem.setRecords)
                    .distinctBy { it.setIndex },
                cardioStartedAtMs = localItem.cardioStartedAtMs ?: remoteItem.cardioStartedAtMs,
                cardioDistanceKm = localItem.cardioDistanceKm.ifBlank { remoteItem.cardioDistanceKm },
                cardioEffort = localItem.cardioEffort.ifBlank { remoteItem.cardioEffort },
                cardioDetails = localItem.cardioDetails ?: remoteItem.cardioDetails,
                tip = remoteItem.tip.ifBlank { localItem.tip },
                thumbnailBase64 = remoteItem.thumbnailBase64.ifBlank { localItem.thumbnailBase64 }
            )
        }
        // Keep the most recently updated list order, but always merge completion data by stable exercise UID.
        val incomingIsNewer = incoming.updatedAtMs >= local.updatedAtMs
        val preferredOrder = if (incomingIsNewer) incoming.items.map { it.uid } else local.items.map { it.uid }
        val mergedItems = (preferredOrder.mapNotNull { mergedByUid[it] } +
            incoming.items.filter { it.uid !in preferredOrder }.mapNotNull { mergedByUid[it.uid] })
            .distinctBy { it.uid }
        val localCurrentUid = local.items.getOrNull(local.exerciseIndex)?.uid
        val incomingCurrentUid = incoming.items.getOrNull(incoming.exerciseIndex)?.uid
        val localCurrentIndex = mergedItems.indexOfFirst { it.uid == localCurrentUid }
        val incomingCurrentIndex = mergedItems.indexOfFirst { it.uid == incomingCurrentUid }
        val preserveLocalPosition = !incomingIsNewer || local.awaitingExerciseStart
        val exerciseIndex = when {
            preserveLocalPosition && localCurrentIndex >= 0 -> localCurrentIndex
            incomingCurrentIndex >= 0 -> incomingCurrentIndex
            else -> local.exerciseIndex.coerceIn(0, (mergedItems.size - 1).coerceAtLeast(0))
        }
        val currentItem = mergedItems.getOrNull(exerciseIndex)
        val localSelectedSet = local.activeSetIndex?.takeIf { setIndex ->
            preserveLocalPosition &&
                localCurrentUid == currentItem?.uid &&
                currentItem != null &&
                setIndex in 0 until currentItem.series &&
                setIndex !in currentItem.doneSets
        }
        val sameExercise = localCurrentUid != null && localCurrentUid == currentItem?.uid
        val preserveLocalRest = sameExercise && (local.restEndAtMs != null || local.restPaused)
        val preserveReadyStage = sameExercise && local.awaitingExerciseStart

        return incoming.copy(
            startedAtMs = local.startedAtMs,
            exerciseIndex = exerciseIndex,
            items = mergedItems,
            restEndAtMs = if (preserveLocalRest) local.restEndAtMs else incoming.restEndAtMs,
            restPaused = if (preserveLocalRest) local.restPaused else incoming.restPaused,
            restRemainingSeconds = if (preserveLocalRest && local.restPaused) local.restRemainingSeconds
                else incoming.restRemainingSeconds,
            activeSetIndex = if (localSelectedSet != null) localSelectedSet else incoming.activeSetIndex,
            activeSetReps = if (localSelectedSet != null) local.activeSetReps else incoming.activeSetReps,
            activeSetLoad = if (localSelectedSet != null) local.activeSetLoad else incoming.activeSetLoad,
            awaitingExerciseStart = preserveReadyStage || (sameExercise && incoming.awaitingExerciseStart),
            updatedAtMs = maxOf(local.updatedAtMs, incoming.updatedAtMs)
        )
    }

    private fun parseCatalogWorkouts(raw: String): List<WatchWorkout> = try {
        val root = JSONObject(raw)
        val array = root.optJSONArray("workouts") ?: JSONArray()
        buildList {
            for (i in 0 until array.length()) {
                val item = array.optJSONObject(i) ?: continue
                add(parseWorkout(item))
            }
        }
    } catch (_: Exception) { emptyList() }

    private fun parseTodayWorkoutId(raw: String): String? = try {
        JSONObject(raw).optString("todayWorkoutId").takeIf { it.isNotBlank() && it != "null" }
    } catch (_: Exception) { null }

    private fun parseAccentColor(raw: String): String = try {
        val value = JSONObject(raw).optString("accentColor", "#4F8CFF")
        if (Regex("^#[0-9A-Fa-f]{6}$").matches(value)) value else "#4F8CFF"
    } catch (_: Exception) { "#4F8CFF" }

    private fun parseThemeMode(raw: String): String = try {
        if (JSONObject(raw).optString("themeMode").equals("light", true)) "light" else "dark"
    } catch (_: Exception) { "dark" }

    private fun parseWorkout(item: JSONObject): WatchWorkout {
        val items = item.optJSONArray("items") ?: JSONArray()
        return WatchWorkout(
            id = item.optString("id"),
            name = item.optString("name", "Treino"),
            duration = item.optString("duration", "—"),
            weekday = item.optString("weekday", ""),
            items = parseExercises(items)
        )
    }

    private fun parseExercises(items: JSONArray): List<WatchExercise> = buildList {
        for (i in 0 until items.length()) {
            val item = items.optJSONObject(i) ?: continue
            val done = item.optJSONArray("doneSets") ?: JSONArray()
            val doneSets = buildList { for (j in 0 until done.length()) add(done.optInt(j)) }
            val recordsJson = item.optJSONArray("setRecords") ?: JSONArray()
            val setRecords = buildList {
                for (j in 0 until recordsJson.length()) {
                    val record = recordsJson.optJSONObject(j) ?: continue
                    val seriesNumber = record.optInt("series", j + 1)
                    if (seriesNumber < 1) continue
                    add(
                        WatchSetRecord(
                            setIndex = seriesNumber - 1,
                            reps = record.optString("reps", item.optString("reps", "")),
                            load = record.optString("load", item.optString("load", "")),
                            bodyweight = record.optBoolean("bodyweight", item.optBoolean("bodyweight", false))
                        )
                    )
                }
            }
            add(
                WatchExercise(
                    uid = item.optString("uid", "exercise-$i"),
                    name = item.optString("name", "Exercício"),
                    reps = item.optString("reps", "—"),
                    series = item.optInt("series", 3).coerceIn(1, 12),
                    doneSets = doneSets,
                    load = item.optString("load", ""),
                    bodyweight = item.optBoolean("bodyweight", false),
                    restSeconds = item.optInt("restSeconds", 0).coerceAtLeast(0),
                    kind = item.optString("kind", "strength"),
                    setRecords = setRecords,
                    equipment = item.optString("equipment", ""),
                    tip = item.optString("tip", ""),
                    thumbnailBase64 = item.optString("thumbnailBase64", ""),
                    cardioStartedAtMs = if (item.isNull("cardioStartedAtMs")) null
                        else item.optLong("cardioStartedAtMs").takeIf { it > 0L },
                    cardioDistanceKm = item.optString("cardioDistanceKm", ""),
                    cardioEffort = item.optString("cardioEffort", ""),
                    cardioDetails = item.optJSONObject("cardioDetails")?.let { details ->
                        WatchCardioDetails(
                            durationSeconds = details.optInt("durationSeconds", 0).coerceAtLeast(0),
                            durationMinutes = details.optDouble("durationMinutes", 0.0).coerceAtLeast(0.0),
                            distanceKm = details.optString("distanceKm", ""),
                            effortField = details.optString("effortField", ""),
                            effortValue = details.optString("effortValue", "")
                        )
                    }
                )
            )
        }
    }

    private fun parseWorkoutSession(raw: String): WatchWorkoutSession? {
        return try {
            val root = JSONObject(raw)
            if (!root.optBoolean("active", false)) return null
            val items = parseExercises(root.optJSONArray("items") ?: root.optJSONArray("exercises") ?: JSONArray())
            WatchWorkoutSession(
                active = true,
                workoutId = root.optString("workoutId"),
                workoutName = root.optString("workoutName", "Treino"),
                startedAtMs = root.optLong("startedAtMs", System.currentTimeMillis()),
                exerciseIndex = root.optInt("exerciseIndex", 0).coerceIn(0, (items.size - 1).coerceAtLeast(0)),
                items = items,
                restEndAtMs = if (root.isNull("restEndAtMs")) null else root.optLong("restEndAtMs"),
                restPaused = root.optBoolean("restPaused", false),
                restRemainingSeconds = root.optInt("remainingSeconds", 0).coerceAtLeast(0),
                activeSetIndex = if (root.isNull("activeSetIndex")) null else root.optInt("activeSetIndex"),
                activeSetReps = root.optString("activeSetReps").takeIf { it.isNotBlank() && it != "null" },
                activeSetLoad = if (root.isNull("activeSetLoad")) null else root.optString("activeSetLoad"),
                awaitingExerciseStart = root.optBoolean("awaitingExerciseStart", false),
                updatedAtMs = root.optLong("updatedAt", 0L)
            )
        } catch (_: Exception) { null }
    }

    private fun parseActivitySession(raw: String): WatchActivitySession? {
        return try {
            val root = JSONObject(raw)
            val active = root.optBoolean("active", false)
            val finishedAt = if (root.isNull("finishedAtMs")) null else root.optLong("finishedAtMs")
            if (!active && finishedAt == null) return null
            WatchActivitySession(
                active = active,
                activityType = root.optString("activityType", "corrida"),
                startedAtMs = root.optLong("startedAtMs", System.currentTimeMillis()),
                finishedAtMs = finishedAt
            )
        } catch (_: Exception) { null }
    }

    private fun workoutToJson(session: WatchWorkoutSession): JSONObject {
        val items = JSONArray()
        session.items.forEach { exercise ->
            val done = JSONArray()
            exercise.doneSets.forEach { done.put(it) }
            val setRecords = JSONArray()
            exercise.setRecords.forEach { record ->
                setRecords.put(
                    JSONObject()
                        .put("series", record.setIndex + 1)
                        .put("reps", record.reps)
                        .put("load", record.load)
                        .put("bodyweight", record.bodyweight)
                )
            }
            items.put(
                JSONObject()
                    .put("uid", exercise.uid)
                    .put("name", exercise.name)
                    .put("reps", exercise.reps)
                    .put("series", exercise.series)
                    .put("doneSets", done)
                    .put("setRecords", setRecords)
                    .put("load", exercise.load)
                    .put("bodyweight", exercise.bodyweight)
                    .put("restSeconds", exercise.restSeconds)
                    .put("kind", exercise.kind)
                    .put("equipment", exercise.equipment)
                    .put("tip", exercise.tip)
                    .put("thumbnailBase64", exercise.thumbnailBase64)
                    .put("cardioStartedAtMs", exercise.cardioStartedAtMs ?: JSONObject.NULL)
                    .put("cardioDistanceKm", exercise.cardioDistanceKm)
                    .put("cardioEffort", exercise.cardioEffort)
                    .put("cardioDetails", exercise.cardioDetails?.let { details ->
                        JSONObject()
                            .put("durationSeconds", details.durationSeconds)
                            .put("durationMinutes", details.durationMinutes)
                            .put("distanceKm", details.distanceKm)
                            .put("effortField", details.effortField)
                            .put("effortValue", details.effortValue)
                    } ?: JSONObject.NULL)
            )
        }
        return JSONObject()
            .put("active", session.active)
            .put("workoutId", session.workoutId)
            .put("workoutName", session.workoutName)
            .put("startedAtMs", session.startedAtMs)
            .put("exerciseIndex", session.exerciseIndex)
            .put("items", items)
            .put("restEndAtMs", session.restEndAtMs ?: JSONObject.NULL)
            .put("restPaused", session.restPaused)
            .put("remainingSeconds", session.restRemainingSeconds)
            .put("activeSetIndex", session.activeSetIndex ?: JSONObject.NULL)
            .put("activeSetReps", session.activeSetReps ?: JSONObject.NULL)
            .put("activeSetLoad", session.activeSetLoad ?: JSONObject.NULL)
            .put("awaitingExerciseStart", session.awaitingExerciseStart)
            .put("updatedAt", if (session.updatedAtMs > 0L) session.updatedAtMs else System.currentTimeMillis())
    }
}
