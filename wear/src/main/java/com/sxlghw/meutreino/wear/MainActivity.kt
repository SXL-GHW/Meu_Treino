package com.sxlghw.meutreino.wear

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.graphics.BitmapFactory
import android.util.Base64
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import androidx.compose.foundation.background
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.clickable
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.VerticalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.ui.input.pointer.PointerEventPass
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.snapshotFlow
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import androidx.health.services.client.HealthServices
import androidx.health.services.client.data.DataType
import kotlin.math.abs
import kotlin.math.roundToInt
import androidx.wear.compose.material3.Button
import androidx.wear.compose.material3.ButtonDefaults
import androidx.wear.compose.material3.MaterialTheme
import androidx.wear.compose.material3.Text
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.collect
import org.json.JSONArray
import org.json.JSONObject
import java.util.Locale

class MainActivity : ComponentActivity() {
    companion object { private const val STEP_RECOGNITION_PERMISSION_REQUEST = 7416 }
    private var stepPermissionRequested = false
    private var stepMonitoringInFlight = false
    private var stepMonitoringRegistered = false

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WatchStateStore.initialize(this)
        setContent { MeuTreinoWatchApp() }
        syncPersistedSession()
        registerWatchStepMonitoring()
    }

    override fun onResume() {
        super.onResume()
        syncPersistedSession()
        registerWatchStepMonitoring()
    }

    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == STEP_RECOGNITION_PERMISSION_REQUEST && grantResults.firstOrNull() == PackageManager.PERMISSION_GRANTED) registerWatchStepMonitoring()
    }

    private fun registerWatchStepMonitoring() {
        if (stepMonitoringRegistered || stepMonitoringInFlight) return
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.ACTIVITY_RECOGNITION) != PackageManager.PERMISSION_GRANTED) {
            if (!stepPermissionRequested) { stepPermissionRequested = true; requestPermissions(arrayOf(Manifest.permission.ACTIVITY_RECOGNITION), STEP_RECOGNITION_PERMISSION_REQUEST) }
            return
        }
        stepMonitoringInFlight = true
        val client = HealthServices.getClient(this).passiveMonitoringClient
        val capabilitiesFuture = client.getCapabilitiesAsync()
        capabilitiesFuture.addListener({
            try {
                val capabilities = capabilitiesFuture.get()
                if (DataType.STEPS_DAILY !in capabilities.supportedDataTypesPassiveMonitoring) {
                    stepMonitoringInFlight = false
                    android.util.Log.i("MeuTreinoWatch", "Contagem passiva de passos não suportada neste relógio.")
                    return@addListener
                }
                val config = androidx.health.services.client.data.PassiveListenerConfig.builder().setDataTypes(setOf(DataType.STEPS_DAILY)).build()
                val registration = client.setPassiveListenerServiceAsync(DailyStepsPassiveService::class.java, config)
                registration.addListener({
                    stepMonitoringInFlight = false
                    stepMonitoringRegistered = try { registration.get(); true } catch (error: Exception) {
                        android.util.Log.w("MeuTreinoWatch", "Falha ao registrar contador passivo de passos.", error); false
                    }
                }, mainExecutor)
            } catch (error: Exception) {
                stepMonitoringInFlight = false
                android.util.Log.w("MeuTreinoWatch", "Health Services não iniciou a contagem de passos.", error)
            }
        }, mainExecutor)
    }

    private fun syncPersistedSession() {
        val snapshot = WatchStateStore.state.value
        if (snapshot.workout?.active == true || snapshot.activity?.active == true) {
            TrainingSessionService.sync(this)
        }
    }
}

@Composable
private fun MeuTreinoWatchApp() {
    val snapshot by WatchStateStore.state.collectAsState()
    val activeWorkout = snapshot.workout
    val activeActivity = snapshot.activity
    val accent = parseWatchColor(snapshot.accentColor)
    val light = false // Wear OS mantém o padrão AMOLED escuro independentemente do tema do celular.
    val background = if (light) Color(0xFFF1F4F8) else Color.Black
    val surface = if (light) Color.White else Color(0xFF171C25)
    val foreground = if (light) Color(0xFF111827) else Color(0xFFF4F6FA)
    val muted = if (light) Color(0xFF5D6675) else Color(0xFFAAB3C2)
    val accentOn = contrastOn(accent)
    val colors = MaterialTheme.colorScheme.copy(
        primary = accent,
        onPrimary = accentOn,
        primaryContainer = accent.copy(alpha = 0.18f),
        onPrimaryContainer = accent,
        secondary = accent,
        onSecondary = accentOn,
        background = background,
        onBackground = foreground,
        surfaceContainer = surface,
        surfaceContainerLow = surface,
        surfaceContainerHigh = surface,
        onSurface = foreground,
        onSurfaceVariant = muted
    )
    MaterialTheme(colorScheme = colors) {
        // Safe content area for the circular display: keep headings, labels and actions
        // away from the upper/lower and lateral curved edges on all watch screens.
        androidx.compose.foundation.layout.Box(
            Modifier.fillMaxSize().background(background).padding(horizontal = 10.dp, vertical = 12.dp)
        ) {
            var showHomeForActiveSession by remember { mutableStateOf(true) }
            LaunchedEffect(activeWorkout?.active, activeActivity?.active) {
                if (activeWorkout?.active != true && activeActivity?.active != true) {
                    showHomeForActiveSession = false
                }
            }
            when {
                activeWorkout?.active == true && activeWorkout.items.isNotEmpty() && !showHomeForActiveSession ->
                    WorkoutPager(activeWorkout) { showHomeForActiveSession = true }
                activeActivity != null && !showHomeForActiveSession ->
                    ActivityScreen(activeActivity) { showHomeForActiveSession = true }
                else ->
                    HomePager(
                        snapshot,
                        onResumeWorkout = { showHomeForActiveSession = false },
                        onResumeActivity = { showHomeForActiveSession = false }
                    )
            }
        }
    }
}


@Composable
private fun HomePager(
    snapshot: WatchSnapshot,
    onResumeWorkout: () -> Unit,
    onResumeActivity: () -> Unit
) {
    val context = LocalContext.current
    val activeWorkout = snapshot.workout?.takeIf { it.active && it.items.isNotEmpty() }
    val activeActivity = snapshot.activity?.takeIf { it.active }
    val selectedWorkout = snapshot.workouts.firstOrNull { it.id == snapshot.todayWorkoutId }
        ?: snapshot.workouts.firstOrNull()
    val completedWorkoutId = try {
        JSONObject(snapshot.lastCompletedWorkout ?: "{}").optString("workoutId")
    } catch (_: Exception) { "" }
    val workoutCompleted = selectedWorkout != null && completedWorkoutId == selectedWorkout.id
    val pendingStart = remember { mutableStateOf<(() -> Unit)?>(null) }
    val notificationPermissionLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted ->
        val action = pendingStart.value
        pendingStart.value = null
        if (!granted) {
            Toast.makeText(context, "Sem notificações, o atalho de retorno à sessão pode não aparecer.", Toast.LENGTH_LONG).show()
        }
        action?.invoke()
    }
    fun startAfterNotificationPermission(action: () -> Unit) {
        if (
            Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) {
            pendingStart.value = action
            notificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
        } else {
            action()
        }
    }

    var syncBaseline by remember { mutableStateOf<Long?>(null) }
    var syncMessage by remember { mutableStateOf("Programação e dados do celular") }
    LaunchedEffect(snapshot.updatedAtMs, syncBaseline) {
        val baseline = syncBaseline
        if (baseline != null && snapshot.updatedAtMs > baseline) {
            syncMessage = "Sincronizado com o celular"
            syncBaseline = null
        }
    }
    LaunchedEffect(syncBaseline) {
        val baseline = syncBaseline ?: return@LaunchedEffect
        delay(12_000)
        if (syncBaseline == baseline) {
            syncMessage = "Abra o Meu Treino no celular e tente novamente."
            syncBaseline = null
        }
    }

    val pager = rememberPagerState(initialPage = 0, pageCount = { 3 })
    var returnToWorkoutPage by remember { mutableStateOf(false) }
    var returnToActivityHome by remember { mutableStateOf(false) }
    var showActivityPicker by remember { mutableStateOf(false) }
    val handleSystemBack: () -> Unit = {
        if (showActivityPicker) showActivityPicker = false
        else if (pager.currentPage > 1) returnToActivityHome = true
        else if (pager.currentPage > 0) returnToWorkoutPage = true
        else when {
            activeWorkout != null -> onResumeWorkout()
            activeActivity != null -> onResumeActivity()
            else -> (context as? android.app.Activity)?.finish()
        }
    }
    val handleHomeSwipeRight: () -> Unit = {
        if (showActivityPicker) showActivityPicker = false
        else if (pager.currentPage > 1) {
            returnToActivityHome = true
        } else if (pager.currentPage > 0) {
            returnToWorkoutPage = true
        } else {
            (context as? android.app.Activity)?.finishAndRemoveTask()
        }
    }
    BackHandler { handleSystemBack() }
    LaunchedEffect(returnToWorkoutPage) {
        if (returnToWorkoutPage) {
            pager.scrollToPage(0)
            returnToWorkoutPage = false
        }
    }
    LaunchedEffect(returnToActivityHome) {
        if (returnToActivityHome) {
            pager.scrollToPage(1)
            returnToActivityHome = false
        }
    }

    HorizontalPager(
        state = pager,
        userScrollEnabled = true,
        modifier = Modifier.fillMaxSize()
            .swipeRightToBack(handleHomeSwipeRight)
    ) { page ->
        if (page == 0) {
            Column(
                modifier = Modifier.fillMaxSize().padding(horizontal = 10.dp, vertical = 8.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.Center
            ) {
                when {
                    activeWorkout != null -> WatchInfoCard {
                        Text("TREINO EM ANDAMENTO", fontSize = 9.sp, color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Bold)
                        Text(activeWorkout.workoutName, fontSize = 17.sp, lineHeight = 20.sp,
                            fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
                        Button(onClick = onResumeWorkout, modifier = Modifier.fillMaxWidth().padding(top = 3.dp)) {
                            Text("Continuar treino", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                    activeActivity != null -> WatchInfoCard {
                        Text("ATIVIDADE EM ANDAMENTO", fontSize = 9.sp, color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Bold)
                        Text(activityLabel(activeActivity.activityType), fontSize = 17.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
                        Button(onClick = onResumeActivity, modifier = Modifier.fillMaxWidth().padding(top = 3.dp)) {
                            Text("Continuar atividade", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                    selectedWorkout == null -> WatchInfoCard {
                        Text("Nenhum treino sincronizado", fontSize = 13.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
                        Text("Sincronize a programação pelo celular para começar.", fontSize = 9.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant, textAlign = TextAlign.Center)
                        Button(
                            onClick = {
                                syncMessage = "Solicitando sincronização…"
                                val baseline = snapshot.updatedAtMs
                                syncBaseline = baseline
                                WearCommandSender.send(context, JSONObject().put("action", "sync_request"))
                                    .addOnSuccessListener {
                                        if (syncBaseline == baseline) syncMessage = "Pedido enviado · aguardando dados"
                                    }
                                    .addOnFailureListener {
                                        if (syncBaseline == baseline) {
                                            syncBaseline = null
                                            syncMessage = "Falha no envio. Verifique o pareamento."
                                        }
                                    }
                            },
                            enabled = syncBaseline == null
                        ) { Text(if (syncBaseline != null) "Sincronizando…" else "Sincronizar com celular", fontSize = 9.sp) }
                    }
                    else -> WatchInfoCard {
                        Text("TREINO PROGRAMADO", fontSize = 9.sp, color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Bold)
                        Text(selectedWorkout.name, fontSize = 17.sp, lineHeight = 20.sp,
                            fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
                        Button(
                            onClick = {
                                if (!workoutCompleted) {
                                    startAfterNotificationPermission {
                                        val startedAt = System.currentTimeMillis()
                                        val session = WatchWorkoutSession(
                                            active = true,
                                            workoutId = selectedWorkout.id,
                                            workoutName = selectedWorkout.name,
                                            startedAtMs = startedAt,
                                            exerciseIndex = 0,
                                            items = selectedWorkout.items,
                                            restEndAtMs = null,
                                            restPaused = false,
                                            restRemainingSeconds = 0,
                                            awaitingExerciseStart = true
                                        )
                                        onResumeWorkout()
                                        WatchStateStore.setLocalWorkout(context, session)
                                        TrainingSessionService.sync(context)
                                    }
                                }
                            },
                            enabled = !workoutCompleted,
                            modifier = Modifier.fillMaxWidth().padding(top = 3.dp)
                        ) {
                            Text(if (workoutCompleted) "Treino concluído" else "Iniciar treino",
                                fontSize = 11.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }
        } else if (page == 1) {
            Column(
                modifier = Modifier.fillMaxSize().padding(horizontal = 10.dp, vertical = 8.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.Center
            ) {
                WatchInfoCard {
                    Text("ATIVIDADES LIVRES", fontSize = 9.sp, color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Bold)
                    Text("Atividades\nmonitoradas", modifier = Modifier.fillMaxWidth(0.84f), fontSize = 16.sp, lineHeight = 18.sp,
                        fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
                    Button(
                        onClick = { showActivityPicker = true },
                        modifier = Modifier.fillMaxWidth().padding(top = 3.dp)
                    ) { Text("Iniciar atividade", fontSize = 11.sp, fontWeight = FontWeight.Bold) }
                }
            }
        } else {
            DailyGoalsScreen(snapshot.updatedAtMs)
        }
    }

    if (showActivityPicker) {
        ActivityPickerDialog(
            onDismissRequest = { showActivityPicker = false },
            onSelect = { type ->
                showActivityPicker = false
                startAfterNotificationPermission {
                    val startedAt = System.currentTimeMillis()
                    onResumeActivity()
                    WatchStateStore.setLocalActivity(context, WatchActivitySession(true, type, startedAt, null))
                    TrainingSessionService.sync(context)
                    WearCommandSender.send(context, JSONObject().put("action", "start_gps_activity")
                        .put("activityType", type).put("startedAtMs", startedAt)
                    ).addOnFailureListener {
                        WatchStateStore.clearLocalActivity(context)
                        TrainingSessionService.stop(context)
                        Toast.makeText(context, "Não foi possível iniciar o GPS no celular. Verifique a conexão.", Toast.LENGTH_LONG).show()
                    }
                }
            }
        )
    }

}


@Composable
private fun ActivityPickerDialog(onDismissRequest: () -> Unit, onSelect: (String) -> Unit) {
    Dialog(onDismissRequest = onDismissRequest, properties = DialogProperties(usePlatformDefaultWidth = false)) {
        Column(
            modifier = Modifier.fillMaxSize().background(Color.Black)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 13.dp, vertical = 15.dp).padding(bottom = 34.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Text("ATIVIDADES\nMONITORADAS", modifier = Modifier.fillMaxWidth(0.82f),
                fontSize = 11.sp, lineHeight = 13.sp, fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.primary, textAlign = TextAlign.Center)
            Text("Escolha uma atividade", modifier = Modifier.fillMaxWidth(0.9f),
                fontSize = 16.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
            listOf("corrida" to "Corrida", "caminhada" to "Caminhada", "bicicleta" to "Ciclismo",
                "trilha" to "Trilha", "patins" to "Patins", "passeio_pet" to "Passeio com pet")
                .forEach { (type, label) ->
                    Button(
                        onClick = { onSelect(type) },
                        modifier = Modifier.fillMaxWidth(0.88f).heightIn(min = 46.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = MaterialTheme.colorScheme.primary,
                            contentColor = MaterialTheme.colorScheme.onPrimary
                        )
                    ) { Text(label, fontSize = 11.sp, fontWeight = FontWeight.Bold) }
                }
            Spacer(Modifier.height(28.dp))
        }
    }
}

@Composable
private fun DailyGoalsScreen(updatedAtMs: Long) {
    val context = LocalContext.current
    val payload = remember(updatedAtMs) {
        try {
            val raw = context.getSharedPreferences("meu_treino_watch_state", Context.MODE_PRIVATE)
                .getString("daily_goals", null)
            val root = JSONObject(raw ?: "{}")
            val today = java.text.SimpleDateFormat("yyyy-MM-dd", Locale.ROOT).format(java.util.Date())
            if (root.optString("date") != today) null
            else {
                val goals = root.optJSONObject("goals") ?: JSONObject()
                val metrics = root.optJSONObject("metrics") ?: JSONObject()
                listOf(
                    Triple("PASSOS", metrics.optDouble("steps", 0.0), goals.optDouble("steps", 6000.0)),
                    Triple("TEMPO ATIVO", metrics.optDouble("activeMinutes", 0.0), goals.optDouble("activeMinutes", 60.0)),
                    Triple("CALORIAS ATIVAS", metrics.optDouble("activeCalories", 0.0), goals.optDouble("activeCalories", 500.0)),
                    Triple("HIDRATAÇÃO", metrics.optDouble("hydrationMl", 0.0), goals.optDouble("hydrationMl", 2500.0))
                )
            }
        } catch (_: Exception) { null }
    }
    val goalColors = listOf(Color(0xFF31DF58), Color(0xFFFF6B75), Color(0xFFFF9900), Color(0xFF36B9F5))
    Column(
        modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState())
            .padding(horizontal = 10.dp, vertical = 10.dp).padding(bottom = 38.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(9.dp)
    ) {
        Text("METAS\nDIÁRIAS", modifier = Modifier.fillMaxWidth(0.82f),
            fontSize = 12.sp, lineHeight = 14.sp, fontWeight = FontWeight.Bold,
            textAlign = TextAlign.Center, color = MaterialTheme.colorScheme.primary)
        if (payload == null) {
            Text("Aguardando sincronização com o celular", modifier = Modifier.fillMaxWidth(0.86f),
                fontSize = 10.sp, textAlign = TextAlign.Center,
                color = MaterialTheme.colorScheme.onSurfaceVariant)
        } else {
            Text("PROGRESSO DE HOJE", fontSize = 8.sp, fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onSurfaceVariant)
            payload.forEachIndexed { index, item ->
                val value = item.second.coerceAtLeast(0.0)
                val goal = item.third.coerceAtLeast(1.0)
                val progress = (value / goal).coerceIn(0.0, 1.0).toFloat()
                val percent = (value / goal * 100.0).toInt()
                val valueLabel = when (index) {
                    0 -> String.format(Locale.getDefault(), "%,d / %,d", value.toLong(), goal.toLong())
                    1 -> "${value.toInt()} / ${goal.toInt()} min"
                    2 -> "${value.toInt()} / ${goal.toInt()} kcal"
                    else -> "${String.format(Locale.getDefault(), "%.1f", value / 1000.0)} / ${String.format(Locale.getDefault(), "%.1f", goal / 1000.0)} L"
                }
                Column(
                    modifier = Modifier.fillMaxWidth(0.91f).clip(RoundedCornerShape(21.dp))
                        .background(MaterialTheme.colorScheme.surfaceContainer)
                        .border(1.dp, goalColors[index].copy(alpha = 0.48f), RoundedCornerShape(21.dp))
                        .padding(horizontal = 12.dp, vertical = 10.dp),
                    verticalArrangement = Arrangement.spacedBy(5.dp)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(item.first, fontSize = 9.sp, fontWeight = FontWeight.Bold, color = goalColors[index])
                        Spacer(Modifier.weight(1f))
                        Text("\$percent%", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = goalColors[index])
                    }
                    Text(valueLabel, fontSize = 13.sp, lineHeight = 15.sp,
                        fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.onSurface,
                        textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth())
                    Box(modifier = Modifier.fillMaxWidth().height(7.dp).clip(CircleShape)
                        .background(goalColors[index].copy(alpha = 0.18f))) {
                        Box(modifier = Modifier.fillMaxWidth(progress).height(7.dp)
                            .clip(CircleShape).background(goalColors[index]))
                    }
                }
            }
        }
        Spacer(Modifier.height(18.dp))
    }
}

@Composable
private fun WatchInfoCard(content: @Composable ColumnScope.() -> Unit) {
    Column(
        modifier = Modifier.fillMaxWidth()
            .clip(RoundedCornerShape(36.dp))
            .background(MaterialTheme.colorScheme.surfaceContainer)
            .border(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.22f), RoundedCornerShape(36.dp))
            .padding(horizontal = 12.dp, vertical = 13.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(6.dp),
        content = content
    )
}


@Composable
private fun WorkoutExerciseListScreen(
    session: WatchWorkoutSession,
    onNavigateBack: () -> Unit
) {
    val context = LocalContext.current
    val initialPage = session.exerciseIndex.coerceIn(0, (session.items.size - 1).coerceAtLeast(0))
    val pagerState = rememberPagerState(
        initialPage = initialPage,
        pageCount = { session.items.size }
    )

    LaunchedEffect(session.exerciseIndex, session.items.size) {
        val target = session.exerciseIndex.coerceIn(0, (session.items.size - 1).coerceAtLeast(0))
        if (pagerState.currentPage != target) pagerState.scrollToPage(target)
    }

    Box(Modifier.fillMaxSize().swipeRightToBack(onNavigateBack)) {
        VerticalPager(
            state = pagerState,
            modifier = Modifier.fillMaxSize()
        ) { index ->
            val exercise = session.items[index]
            val doneCount = exercise.doneSets.distinct().size
            val isComplete = doneCount >= exercise.series
            val isSelected = index == session.exerciseIndex && !isComplete
            val cardShape = RoundedCornerShape(36.dp)

            Box(
                modifier = Modifier.fillMaxSize(),
                contentAlignment = Alignment.Center
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth(0.84f)
                        .widthIn(max = 250.dp)
                        .height(158.dp)
                        .clip(cardShape)
                        .background(MaterialTheme.colorScheme.surfaceContainer)
                        .border(
                            1.dp,
                            MaterialTheme.colorScheme.primary.copy(alpha = if (isSelected) 0.42f else 0.22f),
                            cardShape
                        )
                        .padding(horizontal = 18.dp, vertical = 12.dp),
                    verticalArrangement = Arrangement.spacedBy(4.dp, Alignment.CenterVertically),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(
                        (index + 1).toString() + "/" + session.items.size.toString(),
                        fontSize = 14.sp,
                        color = MaterialTheme.colorScheme.primary,
                        fontWeight = FontWeight.Bold,
                        textAlign = TextAlign.Center,
                        maxLines = 1
                    )

                    Text(
                        exercise.name,
                        modifier = Modifier.fillMaxWidth(),
                        fontSize = if (exercise.name.length > 25) 16.sp else 18.sp,
                        lineHeight = 19.sp,
                        fontWeight = FontWeight.Bold,
                        color = if (isComplete) MaterialTheme.colorScheme.onSurfaceVariant
                            else MaterialTheme.colorScheme.onSurface,
                        textAlign = TextAlign.Center,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis
                    )

                    Row(
                        modifier = Modifier.fillMaxWidth().height(12.dp),
                        horizontalArrangement = Arrangement.Center,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        repeat(exercise.series) { setIndex ->
                            Box(
                                modifier = Modifier
                                    .padding(horizontal = 3.dp)
                                    .size(10.dp)
                                    .clip(CircleShape)
                                    .background(
                                        if (setIndex in exercise.doneSets) MaterialTheme.colorScheme.primary
                                        else MaterialTheme.colorScheme.surfaceContainerHigh
                                    )
                                    .border(
                                        1.dp,
                                        if (setIndex in exercise.doneSets) MaterialTheme.colorScheme.primary
                                        else MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.75f),
                                        CircleShape
                                    )
                            )
                        }
                    }

                    Box(
                        modifier = Modifier
                            .width(184.dp)
                            .height(44.dp)
                            .clip(RoundedCornerShape(22.dp))
                            .background(
                                if (isComplete) MaterialTheme.colorScheme.surfaceContainerHigh
                                else MaterialTheme.colorScheme.primary
                            )
                            .clickable(enabled = !isComplete) {
                                val current = WatchStateStore.state.value.workout ?: session
                                val currentExercise = current.items.getOrNull(index) ?: return@clickable
                                val firstPending = (0 until currentExercise.series)
                                    .firstOrNull { it !in currentExercise.doneSets }
                                    ?: return@clickable
                                val startedAt = System.currentTimeMillis()
                                val updatedExercise = if (currentExercise.kind == "cardio") {
                                    currentExercise.copy(
                                        cardioStartedAtMs = currentExercise.cardioStartedAtMs ?: startedAt
                                    )
                                } else currentExercise
                                val updatedItems = current.items.toMutableList().also { it[index] = updatedExercise }
                                WatchStateStore.setLocalWorkout(
                                    context,
                                    current.copy(
                                        items = updatedItems,
                                        exerciseIndex = index,
                                        awaitingExerciseStart = false,
                                        activeSetIndex = firstPending,
                                        activeSetReps = if (updatedExercise.kind == "cardio") null else if (current.exerciseIndex == index)
                                            current.activeSetReps ?: updatedExercise.reps
                                        else updatedExercise.reps,
                                        activeSetLoad = if (updatedExercise.kind == "cardio") null else if (current.exerciseIndex == index)
                                            current.activeSetLoad ?: updatedExercise.load
                                        else updatedExercise.load,
                                        restEndAtMs = null,
                                        restPaused = false,
                                        restRemainingSeconds = 0
                                    )
                                )
                                TrainingSessionService.sync(context)
                            },
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            if (isComplete) "Concluído"
                            else if (exercise.kind == "cardio" && exercise.cardioStartedAtMs != null) "Continuar exercício"
                            else "Iniciar exercício",
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Bold,
                            color = if (isComplete) MaterialTheme.colorScheme.onSurfaceVariant
                                else MaterialTheme.colorScheme.onPrimary,
                            maxLines = 1,
                            softWrap = false,
                            textAlign = TextAlign.Center
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun WorkoutPager(workout: WatchWorkoutSession, onNavigateBack: () -> Unit) {
    val context = LocalContext.current
    val snapshot by WatchStateStore.state.collectAsState()
    val session = snapshot.workout ?: workout
    val horizontalState = rememberPagerState(initialPage = 0, pageCount = { 2 })
    var returnToWorkout by remember { mutableStateOf(false) }
    BackHandler(enabled = horizontalState.currentPage > 0) { returnToWorkout = true }
    LaunchedEffect(returnToWorkout) {
        if (returnToWorkout) {
            horizontalState.scrollToPage(0)
            returnToWorkout = false
        }
    }
    HorizontalPager(state = horizontalState, modifier = Modifier.fillMaxSize()) { page ->
        if (page == 0) {
            WorkoutMainScreen(session, onNavigateBack)
        } else {
            WorkoutFinishOptions(
                onFinish = {
                    val completedSession = WatchStateStore.state.value.workout ?: session
                    sendCompletedWorkout(context, completedSession)
                },
                onDiscard = {
                    WearCommandSender.send(context, JSONObject().put("action", "discard_workout_session")
                        .put("workoutId", session.workoutId).put("startedAtMs", session.startedAtMs))
                        .addOnSuccessListener {
                            TrainingSessionService.stop(context)
                            WatchStateStore.clearLocalWorkout(context)
                            Toast.makeText(context, "Treino descartado e sincronizado com o celular.", Toast.LENGTH_SHORT).show()
                        }
                        .addOnFailureListener {
                            Toast.makeText(context, "Não foi possível descartar. O treino continua salvo no relógio.", Toast.LENGTH_LONG).show()
                        }
                }
            )
        }
    }
}

@Composable
private fun WorkoutMainScreen(session: WatchWorkoutSession, onNavigateBack: () -> Unit) {
    val context = LocalContext.current
    val now by produceState(System.currentTimeMillis()) {
        while (true) { value = System.currentTimeMillis(); delay(1000) }
    }
    val index = session.exerciseIndex.coerceIn(0, (session.items.size - 1).coerceAtLeast(0))
    val item = session.items.getOrNull(index) ?: return
    val elapsed = ((now - session.startedAtMs).coerceAtLeast(0L) / 1000L).toInt()
    val isCardio = item.kind == "cardio"
    LaunchedEffect(session.workoutId, item.uid, isCardio, item.cardioStartedAtMs, session.awaitingExerciseStart) {
        if (isCardio && !session.awaitingExerciseStart && item.cardioStartedAtMs == null) {
            val current = WatchStateStore.state.value.workout ?: session
            val currentItem = current.items.getOrNull(index) ?: return@LaunchedEffect
            if (currentItem.cardioStartedAtMs == null) {
                val updatedItems = current.items.toMutableList().also {
                    it[index] = currentItem.copy(cardioStartedAtMs = System.currentTimeMillis())
                }
                WatchStateStore.setLocalWorkout(context, current.copy(items = updatedItems))
                TrainingSessionService.sync(context)
            }
        }
    }
    val cardioStartedAt = item.cardioStartedAtMs ?: now
    val exerciseElapsed = if (isCardio) ((now - cardioStartedAt).coerceAtLeast(0L) / 1000L).toInt() else elapsed
    val isResting = session.restEndAtMs != null || session.restPaused
    val leaveRestScreen: () -> Unit = {
        val current = WatchStateStore.state.value.workout ?: session
        if (current.restEndAtMs != null || current.restPaused) {
            WatchStateStore.setLocalWorkout(context, current.copy(
                restEndAtMs = null, restPaused = false, restRemainingSeconds = 0,
                awaitingExerciseStart = false
            ))
            TrainingSessionService.sync(context)
        }
    }
    val showExerciseList: () -> Unit = {
        val current = WatchStateStore.state.value.workout ?: session
        WatchStateStore.setLocalWorkout(context, current.copy(
            awaitingExerciseStart = true,
            restEndAtMs = null,
            restPaused = false,
            restRemainingSeconds = 0
        ))
        TrainingSessionService.sync(context)
    }
    BackHandler {
        when {
            isResting -> leaveRestScreen()
            session.awaitingExerciseStart -> onNavigateBack()
            else -> showExerciseList()
        }
    }
    val restRemaining = session.restEndAtMs
        ?.let { ((it - now).coerceAtLeast(0L) / 1000L).toInt() }
        ?: if (session.restPaused) session.restRemainingSeconds else 0
    val nextSet = session.activeSetIndex
        ?.takeIf { it in 0 until item.series && it !in item.doneSets }
        ?: (0 until item.series).firstOrNull { it !in item.doneSets }
    val adjustRest: (Int) -> Unit = { delta ->
        val current = WatchStateStore.state.value.workout ?: session
        val nowMs = System.currentTimeMillis()
        if (current.restPaused) {
            WatchStateStore.setLocalWorkout(context, current.copy(restRemainingSeconds = (current.restRemainingSeconds + delta).coerceAtLeast(0)))
        } else {
            val target = ((current.restEndAtMs ?: nowMs) + delta * 1000L).coerceAtLeast(nowMs)
            WatchStateStore.setLocalWorkout(context, current.copy(restEndAtMs = target, restPaused = false, restRemainingSeconds = 0))
        }
        TrainingSessionService.sync(context)
    }
    val skipRest: () -> Unit = {
        val current = WatchStateStore.state.value.workout ?: session
        val selectedItem = current.items.getOrNull(current.exerciseIndex)
        val pendingSet = selectedItem?.let { exercise ->
            (0 until exercise.series).firstOrNull { it !in exercise.doneSets }
        }
        if (selectedItem != null && pendingSet != null) {
            WatchStateStore.setLocalWorkout(context, current.copy(
                restEndAtMs = null,
                restPaused = false,
                restRemainingSeconds = 0,
                awaitingExerciseStart = false,
                activeSetIndex = pendingSet,
                activeSetReps = if (selectedItem.kind == "cardio") null else current.activeSetReps ?: selectedItem.reps,
                activeSetLoad = if (selectedItem.kind == "cardio") null else current.activeSetLoad ?: selectedItem.load
            ))
        } else {
            WatchStateStore.setLocalWorkout(context, current.copy(
                restEndAtMs = null,
                restPaused = false,
                restRemainingSeconds = 0,
                awaitingExerciseStart = true
            ))
        }
        TrainingSessionService.sync(context)
    }
    when {
        isResting -> RestTimerScreen(item, session, restRemaining, adjustRest, skipRest, leaveRestScreen)
        session.awaitingExerciseStart -> WorkoutExerciseListScreen(session, onNavigateBack)
        else -> ExerciseSetScreen(
            item = item,
            index = index,
            totalExercises = session.items.size,
            elapsedSeconds = exerciseElapsed,
            nextSet = nextSet,
            initialReps = if (isCardio) item.cardioDistanceKm else session.activeSetReps ?: item.reps,
            initialLoad = if (isCardio) item.cardioEffort else session.activeSetLoad ?: item.load,
            onSaveValues = { firstValue, secondValue ->
                val current = WatchStateStore.state.value.workout ?: session
                if (isCardio) {
                    val currentItem = current.items.getOrNull(index)
                    if (currentItem != null) {
                        val updatedItems = current.items.toMutableList().also {
                            it[index] = currentItem.copy(cardioDistanceKm = firstValue, cardioEffort = secondValue)
                        }
                        WatchStateStore.setLocalWorkout(context, current.copy(items = updatedItems))
                    }
                } else {
                    WatchStateStore.setLocalWorkout(context, current.copy(
                        activeSetIndex = nextSet, activeSetReps = firstValue, activeSetLoad = secondValue
                    ))
                }
                TrainingSessionService.sync(context)
            },
            onCompleteSet = { if (nextSet != null) completeSeries(context, session, index, nextSet) },
            onBack = showExerciseList
        )
    }
}

private fun completedWorkoutCommand(
    session: WatchWorkoutSession,
    completedAtMs: Long
): JSONObject {
    val items = JSONArray()
    session.items.forEach { exercise ->
        val doneSets = JSONArray()
        exercise.doneSets.distinct().sorted().forEach { doneSets.put(it) }
        val setRecords = JSONArray()
        exercise.setRecords.sortedBy { it.setIndex }.forEach { record ->
            setRecords.put(
                JSONObject()
                    .put("series", record.setIndex + 1)
                    .put("reps", record.reps)
                    .put("load", record.load)
                    .put("bodyweight", record.bodyweight)
            )
        }
        val cardio = exercise.cardioDetails?.let { details ->
            val distance = details.distanceKm.replace(',', '.').toDoubleOrNull()
            val effort = details.effortValue.replace(',', '.').toDoubleOrNull()
            JSONObject()
                .put("durationSeconds", details.durationSeconds)
                .put("durationMinutes", details.durationMinutes)
                .put("distanceKm", distance ?: JSONObject.NULL)
                .put("effortField", details.effortField)
                .put("effortValue", effort ?: details.effortValue)
                .apply {
                    when (details.effortField) {
                        "incline" -> put("incline", effort ?: JSONObject.NULL)
                        "level" -> put("level", effort ?: JSONObject.NULL)
                        else -> put("resistance", effort ?: JSONObject.NULL)
                    }
                }
        } ?: JSONObject.NULL
        items.put(
            JSONObject()
                .put("uid", exercise.uid)
                .put("name", exercise.name)
                .put("reps", exercise.reps)
                .put("series", exercise.series)
                .put("doneSets", doneSets)
                .put("setRecords", setRecords)
                .put("load", exercise.load)
                .put("bodyweight", exercise.bodyweight)
                .put("kind", exercise.kind)
                .put("equipment", exercise.equipment)
                .put("cardioDetails", cardio)
        )
    }
    val sessionId = "watch:" + session.workoutId + ":" + session.startedAtMs
    val durationSeconds = ((completedAtMs - session.startedAtMs).coerceAtLeast(0L) / 1000L).toInt()
    return JSONObject()
        .put("action", "sync_completed_workout")
        .put("sessionId", sessionId)
        .put("workoutId", session.workoutId)
        .put("workoutName", session.workoutName)
        .put("startedAtMs", session.startedAtMs)
        .put("finishedAtMs", completedAtMs)
        .put("durationSeconds", durationSeconds)
        .put("items", items)
}

private fun completeSeries(
    context: Context,
    session: WatchWorkoutSession,
    exerciseIndex: Int,
    setIndex: Int
) {
    val current = WatchStateStore.state.value.workout ?: session
    val item = current.items.getOrNull(exerciseIndex) ?: return
    if (setIndex in item.doneSets) return
    val now = System.currentTimeMillis()
    val done = (item.doneSets + setIndex).distinct().sorted()
    val isCardio = item.kind == "cardio"
    val cardioDetails = if (isCardio) {
        val durationSeconds = ((now - (item.cardioStartedAtMs ?: now)).coerceAtLeast(0L) / 1000L).toInt()
        WatchCardioDetails(
            durationSeconds = durationSeconds,
            durationMinutes = (durationSeconds / 6).toDouble() / 10.0,
            distanceKm = item.cardioDistanceKm,
            effortField = cardioEffortField(item),
            effortValue = item.cardioEffort
        )
    } else item.cardioDetails
    val updatedItem = if (isCardio) {
        item.copy(doneSets = done, cardioDetails = cardioDetails)
    } else {
        val setRecord = WatchSetRecord(
            setIndex = setIndex,
            reps = current.activeSetReps ?: item.reps,
            load = current.activeSetLoad ?: item.load,
            bodyweight = item.bodyweight
        )
        item.copy(
            doneSets = done,
            setRecords = (item.setRecords.filterNot { it.setIndex == setIndex } + setRecord).sortedBy { it.setIndex }
        )
    }
    val updatedItems = current.items.toMutableList().also { it[exerciseIndex] = updatedItem }
    val exerciseComplete = done.size >= item.series
    val workoutComplete = updatedItems.isNotEmpty() && updatedItems.all { exercise ->
        exercise.doneSets.distinct().size >= exercise.series
    }
    val nextPending = if (exerciseComplete) {
        updatedItems.indices.firstOrNull { it != exerciseIndex && updatedItems[it].doneSets.distinct().size < updatedItems[it].series }
            ?: exerciseIndex
    } else exerciseIndex
    val restEnd = if (!isCardio && !exerciseComplete && item.restSeconds > 0) {
        now + item.restSeconds * 1000L
    } else null
    val updatedSession = current.copy(
        items = updatedItems,
        exerciseIndex = if (workoutComplete) exerciseIndex else nextPending,
        restEndAtMs = if (workoutComplete) null else restEnd,
        restPaused = false,
        restRemainingSeconds = 0,
        activeSetIndex = if (!exerciseComplete && !workoutComplete) (0 until item.series).firstOrNull { it !in done } else null,
        activeSetReps = if (!exerciseComplete && !workoutComplete && !isCardio) current.activeSetReps ?: item.reps else null,
        activeSetLoad = if (!exerciseComplete && !workoutComplete && !isCardio) current.activeSetLoad ?: item.load else null,
        awaitingExerciseStart = exerciseComplete && !workoutComplete
    )
    WatchStateStore.setLocalWorkout(context, updatedSession)
    TrainingSessionService.sync(context)
    if (workoutComplete) sendCompletedWorkout(context, updatedSession, automatic = true)
}

private fun sendCompletedWorkout(
    context: Context,
    session: WatchWorkoutSession,
    automatic: Boolean = false
) {
    val completedAtMs = System.currentTimeMillis()
    val completedCommand = completedWorkoutCommand(session, completedAtMs)
    WearCommandSender.send(context, completedCommand)
        .addOnSuccessListener {
            TrainingSessionService.stop(context)
            WatchStateStore.markWorkoutCompleted(context, completedCommand.toString())
            Toast.makeText(context, "Treino concluído e enviado ao celular.", Toast.LENGTH_SHORT).show()
        }
        .addOnFailureListener {
            val message = if (automatic) {
                "Treino concluído no relógio, mas não foi possível enviar ao celular. Use Encerrar treino para tentar novamente."
            } else {
                "Não foi possível enviar. O treino continua salvo no relógio."
            }
            Toast.makeText(context, message, Toast.LENGTH_LONG).show()
        }
}

@Composable
private fun ExerciseSetScreen(
    item: WatchExercise,
    index: Int,
    totalExercises: Int,
    elapsedSeconds: Int,
    nextSet: Int?,
    initialReps: String,
    initialLoad: String,
    onSaveValues: (String, String) -> Unit,
    onCompleteSet: () -> Unit,
    onBack: () -> Unit
) {
    val isCardio = item.kind == "cardio"
    val effortField = if (isCardio) cardioEffortField(item) else "resistance"
    val effortLabel = if (isCardio) cardioEffortLabel(item) else "CARGA"
    var selectedField by remember(item.uid, nextSet) { mutableStateOf<String?>(null) }
    var showExerciseDetails by remember(item.uid) { mutableStateOf(false) }
    var currentReps by remember(item.uid, nextSet, initialReps) {
        mutableStateOf(
            if (isCardio) initialReps.filter { it.isDigit() || it == '.' || it == ',' }.replace('.', ',')
            else initialReps.filter { it.isDigit() }.ifBlank { "10" }
        )
    }
    var currentLoad by remember(item.uid, nextSet, initialLoad) {
        mutableStateOf(initialLoad.filter { it.isDigit() || it == '.' || it == ',' }.replace('.', ','))
    }
    var loadWasSelected by remember(item.uid) {
        mutableStateOf(initialLoad.isNotBlank() || item.bodyweight)
    }

    val repsOptions = remember { (1..100).map { it.toString() } }
    val loadOptions = remember {
        (0..500).map { halfSteps ->
            when {
                halfSteps == 0 -> "Sem carga"
                halfSteps % 2 == 0 -> (halfSteps / 2).toString() + " kg"
                else -> (halfSteps / 2).toString() + ",5 kg"
            }
        }
    }
    val distanceOptions = remember {
        (0..5000).map { hundredths ->
            String.format(Locale.getDefault(), "%.2f", hundredths / 100.0).replace('.', ',')
        }
    }
    val inclineOptions = remember {
        (0..60).map { halfSteps ->
            if (halfSteps % 2 == 0) (halfSteps / 2).toString()
            else (halfSteps / 2).toString() + ",5"
        }
    }
    val levelOptions = remember { (1..20).map { it.toString() } }
    val effortOptions = when (effortField) {
        "incline" -> inclineOptions
        "level" -> levelOptions
        else -> levelOptions
    }
    val repsIndex = ((currentReps.toIntOrNull() ?: 10) - 1).coerceIn(0, 99)
    val loadNumber = currentLoad.replace(',', '.').toDoubleOrNull() ?: 0.0
    val loadIndex = (loadNumber * 2.0).roundToInt().coerceIn(0, 500)
    val distanceNumber = currentReps.replace(',', '.').toDoubleOrNull() ?: 0.0
    val distanceIndex = (distanceNumber * 100.0).roundToInt().coerceIn(0, 5000)
    val effortNumber = currentLoad.replace(',', '.').toDoubleOrNull() ?: 0.0
    val effortIndex = if (effortField == "incline") {
        (effortNumber * 2.0).roundToInt().coerceIn(0, 60)
    } else {
        (effortNumber.toInt() - 1).coerceIn(0, 19)
    }

    val displayedPrimary = if (isCardio) {
        if (currentReps.isBlank()) "KM" else currentReps + " km"
    } else {
        when {
            item.bodyweight -> "Corporal"
            currentLoad.isNotBlank() -> currentLoad + " kg"
            loadWasSelected -> "Sem carga"
            else -> "CARGA"
        }
    }
    val displayedSecondary = if (isCardio) {
        if (currentLoad.isBlank()) effortLabel else currentLoad + if (effortField == "incline") "%" else ""
    } else currentReps.ifBlank { "REPS" }

    BackHandler(enabled = showExerciseDetails || selectedField != null) {
        when {
            showExerciseDetails -> showExerciseDetails = false
            selectedField != null -> selectedField = null
        }
    }

    val thumbnail = remember(item.uid, item.thumbnailBase64) {
        try {
            val encoded = item.thumbnailBase64.substringAfter(',', item.thumbnailBase64)
            if (encoded.isBlank()) null else {
                val bytes = Base64.decode(encoded, Base64.DEFAULT)
                BitmapFactory.decodeByteArray(bytes, 0, bytes.size)?.asImageBitmap()
            }
        } catch (_: Exception) { null }
    }

    Box(
        Modifier.fillMaxSize()
            .swipeRightToBack {
                when {
                    showExerciseDetails -> showExerciseDetails = false
                    selectedField != null -> selectedField = null
                    else -> onBack()
                }
            }
            .swipeUpToDetails {
                if (selectedField == null && !showExerciseDetails) showExerciseDetails = true
            }
    ) {
        Column(
            modifier = Modifier.fillMaxSize()
                .padding(horizontal = 9.dp, vertical = 7.dp)
                .padding(bottom = 44.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.SpaceEvenly
        ) {
            Column(
                modifier = Modifier.fillMaxWidth(),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(3.dp)
            ) {
                Text(
                    (index + 1).toString() + "/" + totalExercises.toString(),
                    fontSize = 9.sp,
                    color = MaterialTheme.colorScheme.primary,
                    fontWeight = FontWeight.Bold
                )
                Text(
                    item.name,
                    fontSize = 14.sp,
                    lineHeight = 17.sp,
                    fontWeight = FontWeight.Bold,
                    textAlign = TextAlign.Center,
                    maxLines = 2
                )
                Text(
                    if (isCardio) "Duração · " + formatClock(elapsedSeconds)
                    else "Série " + (nextSet?.plus(1) ?: item.series).toString() + " de " + item.series.toString() +
                        "  ·  " + formatClock(elapsedSeconds),
                    fontSize = 9.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    textAlign = TextAlign.Center
                )
            }

            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.fillMaxWidth(0.92f).widthIn(max = 270.dp)
            ) {
                WatchMetricCard(
                    displayedPrimary,
                    Modifier.weight(1f)
                        .heightIn(min = 96.dp)
                        .clickable(enabled = nextSet != null && (isCardio || !item.bodyweight)) {
                            selectedField = if (isCardio) "distance" else "load"
                        },
                    isPlaceholder = displayedPrimary == "CARGA" || displayedPrimary == "KM"
                )
                WatchMetricCard(
                    displayedSecondary,
                    Modifier.weight(1f)
                        .heightIn(min = 96.dp)
                        .clickable(enabled = nextSet != null) {
                            selectedField = if (isCardio) "effort" else "reps"
                        },
                    isPlaceholder = displayedSecondary == "REPS" || (isCardio && currentLoad.isBlank())
                )
            }
        }

        if (nextSet != null) {
            Box(
                modifier = Modifier.align(Alignment.BottomCenter)
                    .width(150.dp)
                    .height(44.dp)
                    .clip(RoundedCornerShape(22.dp))
                    .background(MaterialTheme.colorScheme.primary)
                    .clickable(onClick = onCompleteSet),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    "Concluir",
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onPrimary
                )
            }
        }

        val field = selectedField
        if (field != null && nextSet != null) {
            val values = when (field) {
                "distance" -> distanceOptions
                "effort" -> effortOptions
                "reps" -> repsOptions
                else -> loadOptions
            }
            val selectedIndex = when (field) {
                "distance" -> distanceIndex
                "effort" -> effortIndex
                "reps" -> repsIndex
                else -> loadIndex
            }
            val fieldTitle = when (field) {
                "distance" -> "DISTÂNCIA · KM"
                "effort" -> effortLabel
                "reps" -> "REPETIÇÕES"
                else -> "CARGA"
            }
            val selectedValue = when (field) {
                "distance" -> if (currentReps.isBlank()) "Selecione a distância" else currentReps + " km"
                "effort" -> if (currentLoad.isBlank()) "Selecione o valor" else currentLoad + if (effortField == "incline") "%" else ""
                "reps" -> currentReps + " reps"
                else -> if (currentLoad.isBlank()) "Sem carga" else currentLoad + " kg"
            }
            Box(
                modifier = Modifier.fillMaxSize().background(Color.Black.copy(alpha = 0.96f)),
                contentAlignment = Alignment.Center
            ) {
                Column(
                    modifier = Modifier.fillMaxSize().padding(horizontal = 6.dp, vertical = 8.dp)
                        .clip(RoundedCornerShape(22.dp))
                        .background(MaterialTheme.colorScheme.surfaceContainer)
                        .border(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.30f), RoundedCornerShape(22.dp))
                        .padding(horizontal = 7.dp, vertical = 8.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Text(
                        fieldTitle,
                        fontSize = 9.sp,
                        color = MaterialTheme.colorScheme.primary,
                        fontWeight = FontWeight.Bold
                    )
                    Text(selectedValue, fontSize = 15.sp, fontWeight = FontWeight.Bold)
                    WatchValueWheel(
                        label = when (field) {
                            "distance" -> "0 a 50 km · passos de 0,01"
                            "effort" -> if (effortField == "incline") "Inclinação em passos de 0,5%" else "Níveis de 1 a 20"
                            "reps" -> "1 a 100"
                            else -> "Passos de 0,5 kg"
                        },
                        values = values,
                        selectedIndex = selectedIndex,
                        modifier = Modifier.fillMaxWidth().weight(1f),
                        onSelect = { optionIndex ->
                            when (field) {
                                "distance" -> currentReps = distanceOptions[optionIndex]
                                "effort" -> {
                                    currentLoad = effortOptions[optionIndex]
                                    loadWasSelected = true
                                }
                                "reps" -> currentReps = (optionIndex + 1).toString()
                                else -> {
                                    currentLoad = when {
                                        optionIndex == 0 -> ""
                                        optionIndex % 2 == 0 -> (optionIndex / 2).toString()
                                        else -> (optionIndex / 2).toString() + ",5"
                                    }
                                    loadWasSelected = true
                                }
                            }
                            onSaveValues(currentReps, currentLoad)
                            selectedField = null
                        }
                    )
                    Text(
                        "Deslize a lista e toque no valor desejado.",
                        fontSize = 7.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        textAlign = TextAlign.Center
                    )
                }
            }
        }

        if (showExerciseDetails) {
            ExerciseDetailsOverlay(
                item = item,
                thumbnail = thumbnail,
                onClose = { showExerciseDetails = false }
            )
        }
    }
}

@Composable
private fun ExerciseDetailsOverlay(
    item: WatchExercise,
    thumbnail: androidx.compose.ui.graphics.ImageBitmap?,
    onClose: () -> Unit
) {
    Box(
        modifier = Modifier.fillMaxSize()
            .background(Color.Black.copy(alpha = 0.96f))
            .swipeRightToBack(onClose)
            .swipeDownToClose(onClose),
        contentAlignment = Alignment.Center
    ) {
        Column(
            modifier = Modifier.fillMaxSize()
                .padding(horizontal = 8.dp, vertical = 7.dp)
                .clip(RoundedCornerShape(32.dp))
                .background(MaterialTheme.colorScheme.surfaceContainer)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 13.dp, vertical = 14.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Text(
                item.name,
                modifier = Modifier.fillMaxWidth(),
                fontSize = 17.sp,
                lineHeight = 20.sp,
                fontWeight = FontWeight.Bold,
                textAlign = TextAlign.Center
            )
            if (thumbnail != null) {
                Image(
                    bitmap = thumbnail,
                    contentDescription = item.name,
                    modifier = Modifier.fillMaxWidth()
                        .height(104.dp)
                        .clip(RoundedCornerShape(18.dp)),
                    contentScale = ContentScale.Crop
                )
            } else {
                Box(
                    modifier = Modifier.fillMaxWidth()
                        .height(82.dp)
                        .clip(RoundedCornerShape(18.dp))
                        .background(MaterialTheme.colorScheme.surfaceContainerHigh),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        "Imagem indisponível",
                        fontSize = 10.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
            Text(
                item.tip.ifBlank { "Descrição não disponível." },
                modifier = Modifier.fillMaxWidth().padding(horizontal = 2.dp),
                fontSize = 12.sp,
                lineHeight = 16.sp,
                color = MaterialTheme.colorScheme.onSurface,
                textAlign = TextAlign.Start
            )
        }
    }
}

@Composable
private fun WatchValueWheel(
    label: String,
    values: List<String>,
    selectedIndex: Int,
    modifier: Modifier = Modifier,
    onSelect: (Int) -> Unit
) {
    val listState = rememberLazyListState()
    LaunchedEffect(selectedIndex) {
        listState.scrollToItem((selectedIndex - 2).coerceAtLeast(0))
    }
    Column(
        modifier = modifier,
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(3.dp)
    ) {
        Text(label, fontSize = 7.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
        LazyColumn(
            state = listState,
            modifier = Modifier.fillMaxWidth().weight(1f),
            verticalArrangement = Arrangement.spacedBy(2.dp)
        ) {
            items(values.size) { optionIndex ->
                Box(
                    modifier = Modifier.fillMaxWidth().height(34.dp)
                        .clip(RoundedCornerShape(8.dp))
                        .background(
                            if (optionIndex == selectedIndex) MaterialTheme.colorScheme.primary.copy(alpha = 0.24f)
                            else MaterialTheme.colorScheme.surfaceContainerHigh
                        )
                        .clickable { onSelect(optionIndex) },
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        values[optionIndex],
                        fontSize = if (optionIndex == selectedIndex) 15.sp else 12.sp,
                        fontWeight = if (optionIndex == selectedIndex) FontWeight.Bold else FontWeight.Normal,
                        color = if (optionIndex == selectedIndex) MaterialTheme.colorScheme.primary
                            else MaterialTheme.colorScheme.onSurfaceVariant,
                        textAlign = TextAlign.Center
                    )
                }
            }
        }
    }
}

@Composable
private fun WatchMetricCard(
    value: String,
    modifier: Modifier = Modifier,
    isPlaceholder: Boolean = false
) {
    Column(
        modifier = modifier
            .clip(RoundedCornerShape(28.dp))
            .background(MaterialTheme.colorScheme.surfaceContainer)
            .border(
                1.dp,
                MaterialTheme.colorScheme.primary.copy(alpha = 0.24f),
                RoundedCornerShape(28.dp)
            )
            .padding(horizontal = 7.dp, vertical = 10.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        Text(
            value,
            fontSize = if (isPlaceholder) 10.sp else 21.sp,
            lineHeight = if (isPlaceholder) 13.sp else 24.sp,
            fontWeight = FontWeight.Bold,
            textAlign = TextAlign.Center,
            color = if (isPlaceholder) MaterialTheme.colorScheme.onSurfaceVariant
                else MaterialTheme.colorScheme.onSurface,
            maxLines = 2
        )
    }
}

@Composable
private fun RestTimerScreen(
    item: WatchExercise,
    session: WatchWorkoutSession,
    remainingSeconds: Int,
    onAdjust: (Int) -> Unit,
    onSkip: () -> Unit,
    onBack: () -> Unit
) {
    val nextSet = (0 until item.series).firstOrNull { it !in item.doneSets }
    val nextExercise = session.items.getOrNull(session.exerciseIndex + 1)
    val progress = if (item.restSeconds > 0) {
        (remainingSeconds.toFloat() / item.restSeconds.toFloat()).coerceIn(0f, 1f)
    } else 0f
    val accent = MaterialTheme.colorScheme.primary

    Box(Modifier.fillMaxSize().swipeRightToBack(onBack)) {
        Column(
            modifier = Modifier.fillMaxSize()
                .padding(horizontal = 5.dp, vertical = 8.dp)
                .padding(bottom = 44.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Text("DESCANSO", fontSize = 9.sp, fontWeight = FontWeight.Bold, color = accent)
            Spacer(Modifier.height(5.dp))
            Row(
                modifier = Modifier.fillMaxWidth(0.88f).widthIn(max = 260.dp),
                horizontalArrangement = Arrangement.spacedBy(3.dp, Alignment.CenterHorizontally),
                verticalAlignment = Alignment.CenterVertically
            ) {
                RestAdjustButton("−15 s") { onAdjust(-15) }
                Box(modifier = Modifier.size(86.dp), contentAlignment = Alignment.Center) {
                    Canvas(modifier = Modifier.fillMaxSize().padding(3.dp)) {
                        val stroke = 8.dp.toPx()
                        val diameter = minOf(size.width, size.height) - stroke
                        val origin = Offset((size.width - diameter) / 2f, (size.height - diameter) / 2f)
                        val ringSize = Size(diameter, diameter)
                        drawArc(
                            color = accent.copy(alpha = 0.18f),
                            startAngle = -90f, sweepAngle = 360f, useCenter = false,
                            topLeft = origin, size = ringSize, style = Stroke(width = stroke)
                        )
                        if (progress > 0f) {
                            drawArc(
                                color = accent,
                                startAngle = -90f, sweepAngle = 360f * progress, useCenter = false,
                                topLeft = origin, size = ringSize,
                                style = Stroke(width = stroke, cap = StrokeCap.Round)
                            )
                        }
                    }
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(0.dp)
                    ) {
                        Text(remainingSeconds.toString(), fontSize = 29.sp, fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onSurface)
                        Text("seg", fontSize = 9.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
                RestAdjustButton("+15 s") { onAdjust(15) }
            }
            Spacer(Modifier.height(5.dp))
            Text(
                if (nextSet != null) "Próxima série " + (nextSet + 1).toString()
                else if (nextExercise != null) "Próximo: " + nextExercise.name
                else "Último exercício",
                fontSize = 9.sp, fontWeight = FontWeight.SemiBold, textAlign = TextAlign.Center
            )
            Text(
                "Prepare-se para continuar",
                fontSize = 8.sp, color = MaterialTheme.colorScheme.onSurfaceVariant, textAlign = TextAlign.Center
            )
        }

        Box(
            modifier = Modifier.align(Alignment.BottomCenter)
                .width(150.dp)
                .padding(bottom = 0.dp)
                .height(44.dp)
                .clip(RoundedCornerShape(22.dp))
                .background(MaterialTheme.colorScheme.primary)
                .clickable(onClick = onSkip),
            contentAlignment = Alignment.Center
        ) {
            Text(
                "Pular",
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onPrimary
            )
        }
    }
}

@Composable
private fun RestAdjustButton(label: String, onClick: () -> Unit) {
    Box(
        modifier = Modifier.size(34.dp).clip(CircleShape)
            .background(MaterialTheme.colorScheme.surfaceContainer)
            .border(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.25f), CircleShape)
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center
    ) {
        Text(label, fontSize = 7.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
    }
}



@Composable
private fun WorkoutFinishOptions(
    onFinish: () -> Unit,
    onDiscard: () -> Unit
) {
    Column(
        modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState())
            .padding(horizontal = 12.dp, vertical = 10.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterVertically)
    ) {
        Text("ENCERRAR TREINO", fontSize = 11.sp, fontWeight = FontWeight.Bold,
            textAlign = TextAlign.Center, color = MaterialTheme.colorScheme.primary)
        Button(
            onClick = onFinish,
            modifier = Modifier.fillMaxWidth(0.88f).heightIn(min = 42.dp),
            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF16A34A), contentColor = Color.White)
        ) { Text("Concluir treino", fontSize = 9.sp) }
        Button(
            onClick = onDiscard,
            modifier = Modifier.fillMaxWidth(0.88f).heightIn(min = 42.dp),
            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFDC2626), contentColor = Color.White)
        ) { Text("Descartar treino", fontSize = 9.sp) }
    }
}

@Composable
private fun ActivityScreen(activity: WatchActivitySession, onNavigateBack: () -> Unit) {
    val context = LocalContext.current
    val now by produceState(System.currentTimeMillis()) {
        while (true) {
            value = System.currentTimeMillis()
            delay(1000)
        }
    }
    val end = activity.finishedAtMs ?: now
    val elapsed = ((end - activity.startedAtMs).coerceAtLeast(0L) / 1000L).toInt()
    Column(
        modifier = Modifier.fillMaxSize().swipeRightToBack(onNavigateBack).verticalScroll(rememberScrollState()).padding(horizontal = 12.dp, vertical = 12.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        Text("ATIVIDADE MONITORADA", fontSize = 10.sp, color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Bold)
        Spacer(Modifier.height(5.dp))
        Text(activityLabel(activity.activityType), fontSize = 17.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
        Spacer(Modifier.height(5.dp))
        Text(formatClock(elapsed), fontSize = 30.sp, fontWeight = FontWeight.Bold)
        Spacer(Modifier.height(8.dp))
        if (activity.active) {
            Button(
                onClick = {
                    val finished = WatchActivitySession(false, activity.activityType, activity.startedAtMs, System.currentTimeMillis())
                    WatchStateStore.setLocalActivity(context, finished)
                    TrainingSessionService.stop(context)
                    WearCommandSender.send(context, JSONObject().put("action", "finish_gps_activity"))
                },
                modifier = Modifier.fillMaxWidth(0.88f).heightIn(min = 42.dp),
                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF16A34A), contentColor = Color.White)
            ) { Text("Concluir atividade", fontSize = 9.sp, fontWeight = FontWeight.Bold) }
            Spacer(Modifier.height(4.dp))
            Button(
                onClick = {
                    WearCommandSender.send(context, JSONObject().put("action", "discard_gps_activity"))
                        .addOnSuccessListener {
                            TrainingSessionService.stop(context)
                            WatchStateStore.clearLocalActivity(context)
                        }
                        .addOnFailureListener {
                            Toast.makeText(context, "Não foi possível descartar no celular. Verifique a conexão.", Toast.LENGTH_LONG).show()
                        }
                },
                modifier = Modifier.fillMaxWidth(0.88f).heightIn(min = 42.dp),
                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFDC2626), contentColor = Color.White)
            ) { Text("Descartar atividade", fontSize = 9.sp, fontWeight = FontWeight.Bold) }
        } else {
            Text("Atividade concluída", fontSize = 10.sp, color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(6.dp))
            Text("Registro salvo no celular", fontSize = 10.sp, color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Bold)
            Button(onClick = { WatchStateStore.clearLocalActivity(context) }, modifier = Modifier.fillMaxWidth()) {
                Text("Voltar ao início", fontSize = 9.sp)
            }
        }
    }
}


@Composable
private fun WatchBrandMark(modifier: Modifier = Modifier) {
    val accent = MaterialTheme.colorScheme.primary
    Canvas(modifier = modifier) {
        val stroke = 2.5.dp.toPx()
        val midY = size.height / 2f
        val cap = StrokeCap.Round
        drawLine(accent, Offset(size.width * 0.13f, midY), Offset(size.width * 0.87f, midY), stroke, cap)
        drawLine(accent, Offset(size.width * 0.16f, size.height * 0.18f), Offset(size.width * 0.16f, size.height * 0.82f), stroke * 1.7f, cap)
        drawLine(accent, Offset(size.width * 0.24f, size.height * 0.27f), Offset(size.width * 0.24f, size.height * 0.73f), stroke * 1.5f, cap)
        drawLine(accent, Offset(size.width * 0.76f, size.height * 0.27f), Offset(size.width * 0.76f, size.height * 0.73f), stroke * 1.5f, cap)
        drawLine(accent, Offset(size.width * 0.84f, size.height * 0.18f), Offset(size.width * 0.84f, size.height * 0.82f), stroke * 1.7f, cap)
        drawLine(accent, Offset(size.width * 0.34f, midY), Offset(size.width * 0.43f, midY), stroke, cap)
        drawLine(accent, Offset(size.width * 0.43f, midY), Offset(size.width * 0.49f, size.height * 0.08f), stroke, cap)
        drawLine(accent, Offset(size.width * 0.49f, size.height * 0.08f), Offset(size.width * 0.55f, size.height * 0.92f), stroke, cap)
        drawLine(accent, Offset(size.width * 0.55f, size.height * 0.92f), Offset(size.width * 0.61f, midY), stroke, cap)
        drawLine(accent, Offset(size.width * 0.61f, midY), Offset(size.width * 0.70f, midY), stroke, cap)
    }
}

private fun Modifier.swipeLeftToExit(onExit: () -> Unit): Modifier = pointerInput(onExit) {
    val thresholdPx = 72.dp.toPx()
    awaitEachGesture {
        val down = awaitFirstDown(requireUnconsumed = false)
        var triggered = false
        do {
            val event = awaitPointerEvent(PointerEventPass.Initial)
            val change = event.changes.firstOrNull { it.id == down.id } ?: break
            if (!triggered && change.pressed) {
                val deltaX = change.position.x - down.position.x
                val deltaY = change.position.y - down.position.y
                if (deltaX <= -thresholdPx && abs(deltaY) <= thresholdPx) {
                    triggered = true
                    change.consume()
                    onExit()
                }
            }
        } while (event.changes.any { it.id == down.id && it.pressed })
    }
}

private fun Modifier.swipeRightToBack(onBack: () -> Unit): Modifier = pointerInput(onBack) {
    val thresholdPx = 72.dp.toPx()
    awaitEachGesture {
        val down = awaitFirstDown(requireUnconsumed = false)
        var triggered = false
        do {
            val event = awaitPointerEvent(PointerEventPass.Initial)
            val change = event.changes.firstOrNull { it.id == down.id } ?: break
            if (!triggered && change.pressed) {
                val deltaX = change.position.x - down.position.x
                val deltaY = change.position.y - down.position.y
                if (deltaX >= thresholdPx && abs(deltaY) <= thresholdPx) {
                    triggered = true
                    change.consume()
                    onBack()
                }
            }
        } while (event.changes.any { it.id == down.id && it.pressed })
    }
}

private fun Modifier.swipeUpToDetails(onOpen: () -> Unit): Modifier = pointerInput(onOpen) {
    val thresholdPx = 68.dp.toPx()
    awaitEachGesture {
        val down = awaitFirstDown(requireUnconsumed = false)
        var triggered = false
        do {
            val event = awaitPointerEvent(PointerEventPass.Initial)
            val change = event.changes.firstOrNull { it.id == down.id } ?: break
            if (!triggered && change.pressed) {
                val deltaX = change.position.x - down.position.x
                val deltaY = change.position.y - down.position.y
                if (
                    down.position.y >= size.height * 0.52f &&
                    deltaY <= -thresholdPx &&
                    abs(deltaX) <= thresholdPx
                ) {
                    triggered = true
                    change.consume()
                    onOpen()
                }
            }
        } while (event.changes.any { it.id == down.id && it.pressed })
    }
}

private fun Modifier.swipeDownToClose(onClose: () -> Unit): Modifier = pointerInput(onClose) {
    val thresholdPx = 52.dp.toPx()
    awaitEachGesture {
        val down = awaitFirstDown(requireUnconsumed = false)
        var triggered = false
        do {
            val event = awaitPointerEvent(PointerEventPass.Initial)
            val change = event.changes.firstOrNull { it.id == down.id } ?: break
            if (!triggered && change.pressed) {
                val deltaX = change.position.x - down.position.x
                val deltaY = change.position.y - down.position.y
                if (
                    down.position.y <= size.height * 0.42f &&
                    deltaY >= thresholdPx &&
                    abs(deltaX) <= thresholdPx
                ) {
                    triggered = true
                    change.consume()
                    onClose()
                }
            }
        } while (event.changes.any { it.id == down.id && it.pressed })
    }
}

private fun cardioEffortField(item: WatchExercise): String {
    val text = (item.name + " " + item.equipment).lowercase(Locale.ROOT)
    return when {
        text.contains("esteira") || text.contains("treadmill") -> "incline"
        text.contains("escada") || text.contains("stair") -> "level"
        else -> "resistance"
    }
}

private fun cardioEffortLabel(item: WatchExercise): String {
    return if (cardioEffortField(item) == "incline") "INCLINAÇÃO" else "NÍVEL"
}

private fun contrastOn(color: Color): Color {
    val luminance = 0.299f * color.red + 0.587f * color.green + 0.114f * color.blue
    return if (luminance >= 0.58f) Color(0xFF10151D) else Color.White
}

private fun parseWatchColor(value: String): Color = try {
    if (Regex("^#[0-9A-Fa-f]{6}$").matches(value)) {
        Color(android.graphics.Color.parseColor(value))
    } else Color(0xFF4F8CFF)
} catch (_: Exception) { Color(0xFF4F8CFF) }


private fun activityLabel(type: String): String = when (type) {
    "corrida" -> "Corrida"
    "caminhada" -> "Caminhada"
    "bicicleta" -> "Bicicleta"
    "patins" -> "Patins"
    "natacao" -> "Natação"
    "eliptico" -> "Elíptico"
    "passeio_pet" -> "Passeio com pet"
    else -> "Atividade"
}

private fun formatClock(totalSeconds: Int): String {
    val seconds = totalSeconds.coerceAtLeast(0)
    return String.format(Locale.getDefault(), "%02d:%02d", seconds / 60, seconds % 60)
}

