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
 override fun onTileRequest(requestParams:RequestBuilders.TileRequest):ListenableFuture<TileBuilders.Tile>{val p=readTodayPayload(this);val root=LayoutElementBuilders.Column.Builder().addContent(text("METAS DIÁRIAS",16f,WHITE)).addContent(spacer(5f)).addContent(metricLines("Passos",p.steps,p.stepsGoal,"",GREEN)).addContent(spacer(5f)).addContent(metricLines("Tempo ativo",p.activeMinutes,p.activeMinutesGoal,"min",BLUE)).addContent(spacer(5f)).addContent(metricLines("Calorias ativas",p.activeCalories,p.activeCaloriesGoal,"kcal",ORANGE)).addContent(spacer(3f)).addContent(text(p.footer,9f,MUTED)).build();val layout=LayoutElementBuilders.Layout.Builder().setRoot(root).build();val timeline=TimelineBuilders.Timeline.Builder().addTimelineEntry(TimelineBuilders.TimelineEntry.Builder().setLayout(layout).build()).build();return Futures.immediateFuture(TileBuilders.Tile.Builder().setResourcesVersion("daily-goals-tile-v1").setTileTimeline(timeline).setFreshnessIntervalMillis(900000L).build())}
 override fun onTileResourcesRequest(requestParams:RequestBuilders.ResourcesRequest):ListenableFuture<ResourceBuilders.Resources> = Futures.immediateFuture(ResourceBuilders.Resources.Builder().setVersion("daily-goals-tile-v1").build())
 private fun metricLines(label:String,value:Double?,goal:Int,unit:String,color:Int):LayoutElementBuilders.Column{val v=if(value==null)"— / ${formatNumber(goal)} $unit" else "${formatNumber(value.roundToInt())} / ${formatNumber(goal)} $unit";val p=if(value==null||goal<=0)null else (value/goal*100).roundToInt();return LayoutElementBuilders.Column.Builder().addContent(LayoutElementBuilders.Row.Builder().addContent(text(label,11f,WHITE)).addContent(text(v.trim(),11f,WHITE)).build()).addContent(progressBarLayout(p,color)).addContent(if(p==null)text("Aguardando sensor",9f,MUTED)else text("$p% da meta",9f,color)).build()}
 private fun progressBarLayout(percent:Int?,color:Int):LayoutElementBuilders.Row{val filled=if(percent==null)0 else ((percent.coerceIn(0,100)/10.0).roundToInt()).coerceIn(0,10);val row=LayoutElementBuilders.Row.Builder();repeat(10){i->val c=ModifiersBuilders.Corner.Builder().setRadius(dp(3f)).build();val b=ModifiersBuilders.Background.Builder().setColor(argb(if(i<filled)color else TRACK)).setCorner(c).build();val m=ModifiersBuilders.Modifiers.Builder().setBackground(b).build();row.addContent(LayoutElementBuilders.Box.Builder().setWidth(dp(12f)).setHeight(dp(5f)).setModifiers(m).build());if(i<9)row.addContent(spacerWidth(2f))};return row.build()}
 private fun text(v:String,size:Float,color:Int):LayoutElementBuilders.Text=LayoutElementBuilders.Text.Builder().setText(v).setFontStyle(LayoutElementBuilders.FontStyle.Builder().setSize(sp(size)).setColor(argb(color)).build()).setMaxLines(1).build()
 private fun spacer(v:Float):LayoutElementBuilders.Spacer=LayoutElementBuilders.Spacer.Builder().setHeight(dp(v)).build()
 private fun spacerWidth(v:Float):LayoutElementBuilders.Spacer=LayoutElementBuilders.Spacer.Builder().setWidth(dp(v)).build()
 private fun formatNumber(v:Int):String=String.format(Locale("pt","BR"),"%,d",v)
 private fun readTodayPayload(context:Context):Payload{val prefs=context.getSharedPreferences("meu_treino_watch_state",Context.MODE_PRIVATE);val raw=prefs.getString("daily_goals",null)?:return Payload(footer="Abra o app para sincronizar");return try{val j=JSONObject(raw);if(j.optString("date")!=SimpleDateFormat("yyyy-MM-dd",Locale.getDefault()).format(Date()))return Payload(footer="Aguardando dados de hoje");val g=j.optJSONObject("goals")?:JSONObject();val m=j.optJSONObject("metrics")?:JSONObject();Payload(metric(m,"steps"),metric(m,"activeMinutes")?:0.0,metric(m,"activeCalories")?:0.0,g.optInt("steps",8000).coerceAtLeast(1),g.optInt("activeMinutes",60).coerceAtLeast(1),g.optInt("activeCalories",500).coerceAtLeast(1),"Atualizado pelo Meu Treino")}catch(e:Exception){Payload(footer="Abra o app para sincronizar")}}
 private fun metric(j:JSONObject,k:String):Double?{if(!j.has(k)||j.isNull(k))return null;val v=j.optDouble(k,Double.NaN);return v.takeIf{it.isFinite()&&it>=0.0}}
 private data class Payload(val steps:Double?=null,val activeMinutes:Double?=0.0,val activeCalories:Double?=0.0,val stepsGoal:Int=8000,val activeMinutesGoal:Int=60,val activeCaloriesGoal:Int=500,val footer:String="")
 companion object{private const val WHITE=0xFFFFFFFF.toInt();private const val MUTED=0xFF9AA4B2.toInt();private const val GREEN=0xFF31DF58.toInt();private const val BLUE=0xFF12AEF0.toInt();private const val ORANGE=0xFFFF9900.toInt();private const val TRACK=0xFF39434F.toInt()}
}
