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
        val date = SimpleDateFormat("dd MMM", Locale("pt", "BR")).format(Date()).uppercase(Locale("pt", "BR"))
        val rootMods = ModifiersBuilders.Modifiers.Builder()
            .setBackground(ModifiersBuilders.Background.Builder().setColor(argb(BLACK)).build())
            .build()
        val root = LayoutElementBuilders.Column.Builder()
            .setHorizontalAlignment(LayoutElementBuilders.HORIZONTAL_ALIGN_CENTER)
            .addContent(text("METAS", 13f, WHITE))
            .addContent(text("DIÁRIAS", 13f, WHITE))
            .addContent(text("HOJE · $date", 8.5f, MUTED))
            .addContent(spacer(9f))
            .addContent(metricCard("PASSOS", data.steps, data.stepsGoal, GREEN, "passos"))
            .addContent(spacer(5f))
            .addContent(metricCard("TEMPO ATIVO", data.activeMinutes, data.activeMinutesGoal, ACTIVE_TIME, "min"))
            .addContent(spacer(5f))
            .addContent(metricCard("CALORIAS ATIVAS", data.activeCalories, data.activeCaloriesGoal, ORANGE, "kcal"))
            .addContent(spacer(5f))
            .addContent(metricCard("HIDRATAÇÃO", data.hydrationMl, data.hydrationGoalMl, WATER, "ml"))
            .addContent(spacer(24f))
            .setModifiers(rootMods)
            .build()
        val layout = LayoutElementBuilders.Layout.Builder().setRoot(root).build()
        val timeline = TimelineBuilders.Timeline.Builder()
            .addTimelineEntry(TimelineBuilders.TimelineEntry.Builder().setLayout(layout).build()).build()
        return Futures.immediateFuture(TileBuilders.Tile.Builder()
            .setResourcesVersion("daily-goals-tile-v6")
            .setTileTimeline(timeline)
            .setFreshnessIntervalMillis(600000L)
            .build())
    }

    override fun onTileResourcesRequest(requestParams: RequestBuilders.ResourcesRequest): ListenableFuture<ResourceBuilders.Resources> =
        Futures.immediateFuture(ResourceBuilders.Resources.Builder().setVersion("daily-goals-tile-v6").build())

    private fun metricCard(label: String, value: Double?, goal: Int, color: Int, unit: String): LayoutElementBuilders.Column {
        val safeGoal = goal.coerceAtLeast(1)
        val percent = value?.let { ((it / safeGoal) * 100.0).roundToInt().coerceIn(0, 100) }
        val heading = LayoutElementBuilders.Row.Builder()
            .addContent(text(label, 9.5f, color))
            .addContent(spacerWidth(4f))
            .addContent(text(percent?.let { "$it%" } ?: "—", 10f, color))
            .build()
        val amount = value?.let { formatNumber(it.roundToInt()) } ?: "Aguardando"
        val display = if (value == null) amount else when (unit) {
            "min" -> "$amount min"
            "kcal" -> "$amount kcal"
            "ml" -> "$amount ml"
            else -> amount
        }
        val valueRow = LayoutElementBuilders.Row.Builder()
            .addContent(text(display, if (value == null) 10f else 15f, if (value == null) MUTED else WHITE))
            .addContent(spacerWidth(5f))
            .addContent(text("Meta " + formatNumber(safeGoal), 8f, MUTED))
            .build()
        val corner = ModifiersBuilders.Corner.Builder().setRadius(dp(16f)).build()
        val bg = ModifiersBuilders.Background.Builder().setColor(argb(CARD)).setCorner(corner).build()
        val mods = ModifiersBuilders.Modifiers.Builder().setBackground(bg).build()
        return LayoutElementBuilders.Column.Builder()
            .addContent(heading).addContent(spacer(2f)).addContent(valueRow)
            .addContent(spacer(5f)).addContent(progressBar(percent ?: 0, color))
            .setModifiers(mods).build()
    }

    private fun progressBar(percent: Int, color: Int): LayoutElementBuilders.Row {
        val width = 154f
        val filled = width * percent.coerceIn(0, 100) / 100f
        val row = LayoutElementBuilders.Row.Builder()
        if (filled > 0f) row.addContent(segment(filled, color))
        if (width - filled > 0f) row.addContent(segment(width - filled, TRACK))
        return row.build()
    }

    private fun segment(width: Float, color: Int): LayoutElementBuilders.Box {
        val corner = ModifiersBuilders.Corner.Builder().setRadius(dp(4f)).build()
        val bg = ModifiersBuilders.Background.Builder().setColor(argb(color)).setCorner(corner).build()
        return LayoutElementBuilders.Box.Builder().setWidth(dp(width.coerceAtLeast(1f)))
            .setHeight(dp(8f))
            .setModifiers(ModifiersBuilders.Modifiers.Builder().setBackground(bg).build())
            .build()
    }

    private fun text(value: String, size: Float, color: Int): LayoutElementBuilders.Text =
        LayoutElementBuilders.Text.Builder().setText(value)
            .setFontStyle(LayoutElementBuilders.FontStyle.Builder().setSize(sp(size)).setColor(argb(color)).build())
            .setMaxLines(1).build()

    private fun spacer(height: Float) = LayoutElementBuilders.Spacer.Builder().setHeight(dp(height)).build()
    private fun spacerWidth(width: Float) = LayoutElementBuilders.Spacer.Builder().setWidth(dp(width)).build()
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
                activeMinutes = metric(metrics, "activeMinutes"),
                activeCalories = metric(metrics, "activeCalories"),
                hydrationMl = metric(metrics, "hydrationMl"),
                stepsGoal = goals.optInt("steps", 8000).coerceAtLeast(1),
                activeMinutesGoal = goals.optInt("activeMinutes", 60).coerceAtLeast(1),
                activeCaloriesGoal = goals.optInt("activeCalories", 500).coerceAtLeast(1),
                hydrationGoalMl = goals.optInt("hydrationMl", 2500).coerceAtLeast(1)
            )
        } catch (_: Exception) { Payload() }
    }

    private fun metric(json: JSONObject, key: String): Double? {
        if (!json.has(key) || json.isNull(key)) return null
        val value = json.optDouble(key, Double.NaN)
        return value.takeIf { it.isFinite() && it >= 0.0 }
    }

    private data class Payload(
        val steps: Double? = null,
        val activeMinutes: Double? = null,
        val activeCalories: Double? = null,
        val hydrationMl: Double? = null,
        val stepsGoal: Int = 8000,
        val activeMinutesGoal: Int = 60,
        val activeCaloriesGoal: Int = 500,
        val hydrationGoalMl: Int = 2500
    )

    companion object {
        private const val BLACK = 0xFF070A0F.toInt()
        private const val CARD = 0xFF1A202A.toInt()
        private const val WHITE = 0xFFF4F7FB.toInt()
        private const val MUTED = 0xFF9AA4B2.toInt()
        private const val GREEN = 0xFF31DF58.toInt()
        private const val ACTIVE_TIME = 0xFFFF6B75.toInt()
        private const val ORANGE = 0xFFFF9900.toInt()
        private const val WATER = 0xFF36B9F5.toInt()
        private const val TRACK = 0xFF39434F.toInt()
    }
}
