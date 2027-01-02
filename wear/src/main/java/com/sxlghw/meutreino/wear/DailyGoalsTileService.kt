package com.sxlghw.meutreino.wear

import android.content.Context
import androidx.wear.protolayout.ColorBuilders.argb
import androidx.wear.protolayout.DimensionBuilders.dp
import androidx.wear.protolayout.DimensionBuilders.sp
import androidx.wear.protolayout.LayoutElementBuilders
import androidx.wear.protolayout.ModifiersBuilders
import androidx.wear.protolayout.ResourceBuilders
import androidx.wear.protolayout.TimelineBuilders
import androidx.wear.tiles.RequestBuilders
import androidx.wear.tiles.TileBuilders
import androidx.wear.tiles.TileService
import com.google.common.util.concurrent.Futures
import com.google.common.util.concurrent.ListenableFuture
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import kotlin.math.roundToInt

class DailyGoalsTileService : TileService() {
    override fun onTileRequest(requestParams: RequestBuilders.TileRequest): ListenableFuture<TileBuilders.Tile> {
        val data = readTodayPayload(this)
        val root = LayoutElementBuilders.Column.Builder()
            .addContent(text("METAS DIÁRIAS", 12f, WHITE))
            .addContent(spacer(8f))
            .addContent(metricBlock("PASSOS", data.steps, data.stepsGoal, GREEN))
            .addContent(spacer(9f))
            .addContent(metricBlock("TEMPO ATIVO", data.activeMinutes, data.activeMinutesGoal, BLUE))
            .addContent(spacer(9f))
            .addContent(metricBlock("CALORIAS ATIVAS", data.activeCalories, data.activeCaloriesGoal, ORANGE))
            .build()

        val layout = LayoutElementBuilders.Layout.Builder().setRoot(root).build()
        val timeline = TimelineBuilders.Timeline.Builder()
            .addTimelineEntry(TimelineBuilders.TimelineEntry.Builder().setLayout(layout).build())
            .build()
        return Futures.immediateFuture(
            TileBuilders.Tile.Builder()
                .setResourcesVersion("daily-goals-tile-v3")
                .setTileTimeline(timeline)
                .setFreshnessIntervalMillis(600000L)
                .build()
        )
    }

    override fun onTileResourcesRequest(requestParams: RequestBuilders.ResourcesRequest): ListenableFuture<ResourceBuilders.Resources> =
        Futures.immediateFuture(
            ResourceBuilders.Resources.Builder().setVersion("daily-goals-tile-v3").build()
        )

    private fun metricBlock(label: String, value: Double?, goal: Int, color: Int): LayoutElementBuilders.Column {
        val safeGoal = goal.coerceAtLeast(1)
        val valueText = if (value == null) {
            "Aguardando"
        } else {
            when (label) {
                "TEMPO ATIVO" -> "${formatNumber(value.roundToInt())} min"
                "CALORIAS ATIVAS" -> "${formatNumber(value.roundToInt())} kcal"
                else -> formatNumber(value.roundToInt())
            }
        }
        val percent = if (value == null) 0
            else ((value / safeGoal) * 100.0).roundToInt().coerceIn(0, 100)

        val percentText = if (value == null) "—" else "$percent%"
        val heading = LayoutElementBuilders.Row.Builder()
            .addContent(text(label, 8.5f, color))
            .addContent(spacerWidth(4f))
            .addContent(text(valueText, if (value == null) 8f else 12f, if (value == null) MUTED else WHITE))
            .addContent(spacerWidth(4f))
            .addContent(text(percentText, 8f, color))
            .build()

        return LayoutElementBuilders.Column.Builder()
            .addContent(heading)
            .addContent(spacer(3f))
            .addContent(progressBar(percent, color))
            .build()
    }

    private fun progressBar(percent: Int, color: Int): LayoutElementBuilders.Row {
        // Narrow horizontal bar stays inside the circular display's readable center area.
        val totalWidth = 128f
        val filledWidth = totalWidth * percent.coerceIn(0, 100) / 100f
        val row = LayoutElementBuilders.Row.Builder()
        if (filledWidth > 0f) row.addContent(segment(filledWidth, color))
        if (totalWidth - filledWidth > 0f) row.addContent(segment(totalWidth - filledWidth, TRACK))
        return row.build()
    }

    private fun segment(width: Float, color: Int): LayoutElementBuilders.Box {
        val corner = ModifiersBuilders.Corner.Builder().setRadius(dp(4f)).build()
        val background = ModifiersBuilders.Background.Builder().setColor(argb(color)).setCorner(corner).build()
        val modifiers = ModifiersBuilders.Modifiers.Builder().setBackground(background).build()
        return LayoutElementBuilders.Box.Builder()
            .setWidth(dp(width.coerceAtLeast(1f)))
            .setHeight(dp(8f))
            .setModifiers(modifiers)
            .build()
    }

    private fun text(value: String, size: Float, color: Int): LayoutElementBuilders.Text =
        LayoutElementBuilders.Text.Builder()
            .setText(value)
            .setFontStyle(
                LayoutElementBuilders.FontStyle.Builder().setSize(sp(size)).setColor(argb(color)).build()
            )
            .setMaxLines(1)
            .build()

    private fun spacer(height: Float): LayoutElementBuilders.Spacer =
        LayoutElementBuilders.Spacer.Builder().setHeight(dp(height)).build()

    private fun spacerWidth(width: Float): LayoutElementBuilders.Spacer =
        LayoutElementBuilders.Spacer.Builder().setWidth(dp(width)).build()

    private fun formatNumber(value: Int): String = String.format(Locale("pt", "BR"), "%,d", value)

    private fun readTodayPayload(context: Context): Payload {
        val prefs = context.getSharedPreferences("meu_treino_watch_state", Context.MODE_PRIVATE)
        val raw = prefs.getString("daily_goals", null) ?: return Payload()
        return try {
            val json = JSONObject(raw)
            val today = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date())
            if (json.optString("date") != today) return Payload()
            val goals = json.optJSONObject("goals") ?: JSONObject()
            val metrics = json.optJSONObject("metrics") ?: JSONObject()
            Payload(
                steps = metric(metrics, "steps"),
                activeMinutes = metric(metrics, "activeMinutes") ?: 0.0,
                activeCalories = metric(metrics, "activeCalories") ?: 0.0,
                stepsGoal = goals.optInt("steps", 8000).coerceAtLeast(1),
                activeMinutesGoal = goals.optInt("activeMinutes", 60).coerceAtLeast(1),
                activeCaloriesGoal = goals.optInt("activeCalories", 500).coerceAtLeast(1)
            )
        } catch (_: Exception) {
            Payload()
        }
    }

    private fun metric(json: JSONObject, key: String): Double? {
        if (!json.has(key) || json.isNull(key)) return null
        val value = json.optDouble(key, Double.NaN)
        return value.takeIf { it.isFinite() && it >= 0.0 }
    }

    private data class Payload(
        val steps: Double? = null,
        val activeMinutes: Double? = 0.0,
        val activeCalories: Double? = 0.0,
        val stepsGoal: Int = 8000,
        val activeMinutesGoal: Int = 60,
        val activeCaloriesGoal: Int = 500
    )

    companion object {
        private const val WHITE = 0xFFFFFFFF.toInt()
        private const val MUTED = 0xFF9AA4B2.toInt()
        private const val GREEN = 0xFF31DF58.toInt()
        private const val BLUE = 0xFF12AEF0.toInt()
        private const val ORANGE = 0xFFFF9900.toInt()
        private const val TRACK = 0xFF39434F.toInt()
    }
}
