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
        val payload = readTodayPayload(this)
        val root = LayoutElementBuilders.Column.Builder()
            .addContent(text("METAS DIÁRIAS", 13f, WHITE))
            .addContent(spacer(4f))
            .addContent(metricBlock("Passos", payload.steps, payload.stepsGoal, GREEN, ""))
            .addContent(spacer(4f))
            .addContent(metricBlock("Tempo ativo", payload.activeMinutes, payload.activeMinutesGoal, BLUE, "min"))
            .addContent(spacer(4f))
            .addContent(metricBlock("Calorias", payload.activeCalories, payload.activeCaloriesGoal, ORANGE, "kcal"))
            .addContent(spacer(4f))
            .addContent(text(payload.footer, 8f, MUTED))
            .build()
        val layout = LayoutElementBuilders.Layout.Builder().setRoot(root).build()
        val timeline = TimelineBuilders.Timeline.Builder()
            .addTimelineEntry(TimelineBuilders.TimelineEntry.Builder().setLayout(layout).build())
            .build()
        return Futures.immediateFuture(TileBuilders.Tile.Builder()
            .setResourcesVersion("daily-goals-tile-v2")
            .setTileTimeline(timeline)
            .setFreshnessIntervalMillis(900000L)
            .build())
    }

    override fun onTileResourcesRequest(requestParams: RequestBuilders.ResourcesRequest): ListenableFuture<ResourceBuilders.Resources> =
        Futures.immediateFuture(ResourceBuilders.Resources.Builder().setVersion("daily-goals-tile-v2").build())

    private fun metricBlock(label: String, value: Double?, goal: Int, color: Int, unit: String): LayoutElementBuilders.Column {
        val safeGoal = goal.coerceAtLeast(1)
        val current = if (value == null) "Ative no celular"
            else "${formatNumber(value.roundToInt())} / ${formatNumber(safeGoal)} ${unit}".trim()
        val percent = if (value == null) null else ((value / safeGoal) * 100.0).roundToInt().coerceIn(0, 100)
        val row = LayoutElementBuilders.Row.Builder()
            .addContent(text(label, 10f, WHITE))
            .addContent(spacerWidth(5f))
            .addContent(text(current, if (value == null) 9f else 11f, if (value == null) MUTED else WHITE))
            .build()
        return LayoutElementBuilders.Column.Builder()
            .addContent(row)
            .addContent(spacer(2f))
            .addContent(progressBar(percent, color))
            .build()
    }

    private fun progressBar(percent: Int?, color: Int): LayoutElementBuilders.Row {
        val totalWidth = 128f
        val filled = if (percent == null) 0f else totalWidth * percent.coerceIn(0, 100) / 100f
        val row = LayoutElementBuilders.Row.Builder()
        if (filled > 0f) row.addContent(progressSegment(filled, color))
        if (totalWidth - filled > 0f) row.addContent(progressSegment(totalWidth - filled, TRACK))
        return row.build()
    }

    private fun progressSegment(width: Float, color: Int): LayoutElementBuilders.Box {
        val corner = ModifiersBuilders.Corner.Builder().setRadius(dp(4f)).build()
        val background = ModifiersBuilders.Background.Builder().setColor(argb(color)).setCorner(corner).build()
        val modifiers = ModifiersBuilders.Modifiers.Builder().setBackground(background).build()
        return LayoutElementBuilders.Box.Builder()
            .setWidth(dp(width.coerceAtLeast(1f)))
            .setHeight(dp(7f))
            .setModifiers(modifiers)
            .build()
    }

    private fun text(value: String, size: Float, color: Int): LayoutElementBuilders.Text =
        LayoutElementBuilders.Text.Builder()
            .setText(value)
            .setFontStyle(LayoutElementBuilders.FontStyle.Builder().setSize(sp(size)).setColor(argb(color)).build())
            .setMaxLines(1)
            .build()

    private fun spacer(height: Float): LayoutElementBuilders.Spacer =
        LayoutElementBuilders.Spacer.Builder().setHeight(dp(height)).build()

    private fun spacerWidth(width: Float): LayoutElementBuilders.Spacer =
        LayoutElementBuilders.Spacer.Builder().setWidth(dp(width)).build()

    private fun formatNumber(value: Int): String = String.format(Locale("pt", "BR"), "%,d", value)

    private fun readTodayPayload(context: Context): Payload {
        val prefs = context.getSharedPreferences("meu_treino_watch_state", Context.MODE_PRIVATE)
        val raw = prefs.getString("daily_goals", null)
            ?: return Payload(footer = "Abra o app para sincronizar")
        return try {
            val json = JSONObject(raw)
            if (json.optString("date") != SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date())) {
                return Payload(footer = "Aguardando dados de hoje")
            }
            val goals = json.optJSONObject("goals") ?: JSONObject()
            val metrics = json.optJSONObject("metrics") ?: JSONObject()
            Payload(
                metric(metrics, "steps"),
                metric(metrics, "activeMinutes") ?: 0.0,
                metric(metrics, "activeCalories") ?: 0.0,
                goals.optInt("steps", 8000).coerceAtLeast(1),
                goals.optInt("activeMinutes", 60).coerceAtLeast(1),
                goals.optInt("activeCalories", 500).coerceAtLeast(1),
                "Atualizado pelo Meu Treino"
            )
        } catch (error: Exception) {
            Payload(footer = "Abra o app para sincronizar")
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
        val activeCaloriesGoal: Int = 500,
        val footer: String = ""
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
