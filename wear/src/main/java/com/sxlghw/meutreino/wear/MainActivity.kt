package com.sxlghw.meutreino.wear

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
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
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.clickable
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.VerticalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlin.math.roundToInt
import androidx.wear.compose.material3.Button
import androidx.wear.compose.material3.ButtonDefaults
import androidx.wear.compose.material3.MaterialTheme
import androidx.wear.compose.material3.Text
import kotlinx.coroutines.delay
import org.json.JSONArray
import org.json.JSONObject
import java.util.Locale

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WatchStateStore.initialize(this)
        setContent { MeuTreinoWatchApp() }
        syncPersistedSession()
    }

    override fun onResume() {
        super.onResume()
        syncPersistedSession()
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
            Modifier.fillMaxSize().background(background).padding(horizontal = 8.dp, vertical = 10.dp)
        ) {
            when {
                activeWorkout?.active == true && activeWorkout.items.isNotEmpty() ->
                    WorkoutPager(activeWorkout)
                activeActivity != null ->
                    ActivityScreen(activeActivity)
                else ->
                    HomePager(snapshot)
            }
        }
    }
}


@Composable
private fun HomePager(snapshot: WatchSnapshot) {
    val context = LocalContext.current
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

    val pager = rememberPagerState(initialPage = 0, pageCount = { 2 })
    var returnToWorkoutPage by remember { mutableStateOf(false) }
    BackHandler {
        if (pager.currentPage > 0) returnToWorkoutPage = true
        else (context as? android.app.Activity)?.finish()
    }
    LaunchedEffect(returnToWorkoutPage) {
        if (returnToWorkoutPage) {
            pager.scrollToPage(0)
            returnToWorkoutPage = false
        }
    }
    HorizontalPager(state = pager, modifier = Modifier.fillMaxSize()) { page ->
        if (page == 0) {
            Column(
                modifier = Modifier.fillMaxSize().padding(horizontal = 10.dp, vertical = 8.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.Center
            ) {
                if (selectedWorkout == null) {
                    WatchInfoCard {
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
                } else {
                    WatchInfoCard {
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
        } else {
            Column(
                modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal = 12.dp, vertical = 10.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(7.dp)
            ) {
                Text("MEU TREINO", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
                Text("Atividades livres", fontSize = 17.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
                Text("Escolha uma modalidade para iniciar.", fontSize = 9.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                listOf(
                    "corrida" to "Corrida",
                    "caminhada" to "Caminhada",
                    "bicicleta" to "Bicicleta",
                    "patins" to "Patins",
                    "natacao" to "Natação",
                    "eliptico" to "Elíptico"
                ).forEach { (type, label) ->
                    Button(
                        onClick = {
                            startAfterNotificationPermission {
                                val startedAt = System.currentTimeMillis()
                                WatchStateStore.setLocalActivity(context, WatchActivitySession(true, type, startedAt, null))
                                TrainingSessionService.sync(context)
                                WearCommandSender.send(
                                    context,
                                    JSONObject().put("action", "start_activity")
                                        .put("activityType", type)
                                        .put("startedAtMs", startedAt)
                                )
                            }
                        },
                        modifier = Modifier.fillMaxWidth()
                    ) { Text(label, fontSize = 11.sp) }
                }
                Text("Deslize para a direita · Treino", fontSize = 8.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
    }
}

@Composable
private fun WatchInfoCard(content: @Composable ColumnScope.() -> Unit) {
    Column(
        modifier = Modifier.fillMaxWidth()
            .clip(RoundedCornerShape(30.dp))
            .background(MaterialTheme.colorScheme.surfaceContainer)
            .border(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.22f), RoundedCornerShape(30.dp))
            .padding(horizontal = 12.dp, vertical = 13.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(6.dp),
        content = content
    )
}


@Composable
private fun WorkoutOverview(session: WatchWorkoutSession) {
    val context = LocalContext.current
    val selectedIndex = session.exerciseIndex.coerceIn(0, (session.items.size - 1).coerceAtLeast(0))
    val selectedItem = session.items.getOrNull(selectedIndex)
    val selectedComplete = selectedItem == null ||
        selectedItem.doneSets.distinct().size >= selectedItem.series
    Column(
        modifier = Modifier.fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 10.dp, vertical = 8.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(7.dp)
    ) {
        Text("EXERCÍCIOS DO TREINO", fontSize = 10.sp, fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.primary)
        Text(session.workoutName, fontSize = 13.sp, fontWeight = FontWeight.Bold,
            textAlign = TextAlign.Center, maxLines = 2)
        Text("Selecione um exercício disponível para começar.",
            fontSize = 8.sp, color = MaterialTheme.colorScheme.onSurfaceVariant,
            textAlign = TextAlign.Center)
        session.items.forEachIndexed { index, item ->
            val doneCount = item.doneSets.distinct().size
            val isComplete = doneCount >= item.series
            val isSelected = index == selectedIndex && !isComplete
            val shape = RoundedCornerShape(16.dp)
            Row(
                modifier = Modifier.fillMaxWidth()
                    .clip(shape)
                    .background(
                        if (isSelected) MaterialTheme.colorScheme.primary.copy(alpha = 0.13f)
                        else MaterialTheme.colorScheme.surfaceContainer
                    )
                    .border(
                        width = if (isSelected) 2.dp else 1.dp,
                        color = if (isSelected) MaterialTheme.colorScheme.primary
                            else MaterialTheme.colorScheme.outlineVariant.copy(alpha = 0.55f),
                        shape = shape
                    )
                    .clickable(enabled = !isComplete) {
                        val current = WatchStateStore.state.value.workout ?: session
                        val currentItem = current.items.getOrNull(index) ?: return@clickable
                        if (currentItem.doneSets.distinct().size < currentItem.series) {
                            WatchStateStore.setLocalWorkout(context, current.copy(
                                exerciseIndex = index,
                                awaitingExerciseStart = true,
                                activeSetIndex = null,
                                activeSetReps = null,
                                activeSetLoad = null,
                                restEndAtMs = null,
                                restPaused = false,
                                restRemainingSeconds = 0
                            ))
                            TrainingSessionService.sync(context)
                        }
                    }
                    .padding(horizontal = 9.dp, vertical = 8.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(7.dp)
            ) {
                Box(
                    modifier = Modifier.size(24.dp).clip(RoundedCornerShape(8.dp))
                        .background(MaterialTheme.colorScheme.surfaceContainerHigh),
                    contentAlignment = Alignment.Center
                ) {
                    Text((index + 1).toString(), fontSize = 9.sp, fontWeight = FontWeight.Bold,
                        color = if (isComplete) MaterialTheme.colorScheme.onSurfaceVariant
                            else MaterialTheme.colorScheme.primary)
                }
                Column(modifier = Modifier.weight(1f),
                    verticalArrangement = Arrangement.spacedBy(3.dp)) {
                    Text(item.name, fontSize = 9.sp, fontWeight = FontWeight.SemiBold,
                        color = if (isComplete) MaterialTheme.colorScheme.onSurfaceVariant
                            else MaterialTheme.colorScheme.onSurface,
                        maxLines = 2)
                    Row(horizontalArrangement = Arrangement.spacedBy(3.dp),
                        verticalAlignment = Alignment.CenterVertically) {
                        repeat(item.series) { setIndex ->
                            Box(
                                Modifier.size(7.dp).clip(CircleShape)
                                    .background(
                                        if (setIndex in item.doneSets) MaterialTheme.colorScheme.primary
                                        else Color.Transparent
                                    )
                                    .border(
                                        1.dp,
                                        if (setIndex in item.doneSets) MaterialTheme.colorScheme.primary
                                        else MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.6f),
                                        CircleShape
                                    )
                            )
                        }
                        Text(doneCount.toString() + "/" + item.series + " séries",
                            fontSize = 7.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
                Text(
                    if (isComplete) "Concluído" else if (isSelected) "Selecionado" else "Pendente",
                    fontSize = 7.sp,
                    fontWeight = FontWeight.Bold,
                    color = if (isComplete) MaterialTheme.colorScheme.onSurfaceVariant
                        else MaterialTheme.colorScheme.primary
                )
            }
        }
        if (!selectedComplete) {
            Button(
                onClick = {
                    val current = WatchStateStore.state.value.workout ?: session
                    val currentItem = current.items.getOrNull(current.exerciseIndex)
                    if (currentItem != null &&
                        currentItem.doneSets.distinct().size < currentItem.series) {
                        WatchStateStore.setLocalWorkout(context, current.copy(
                            awaitingExerciseStart = false,
                            activeSetIndex = (0 until currentItem.series)
                                .firstOrNull { it !in currentItem.doneSets }
                        ))
                        TrainingSessionService.sync(context)
                    }
                },
                modifier = Modifier.fillMaxWidth(0.84f).widthIn(max = 230.dp)
                    .heightIn(min = 42.dp)
            ) {
                Text("Iniciar exercício", fontSize = 10.sp, fontWeight = FontWeight.Bold)
            }
        }
    }
}

@Composable
private fun WorkoutPager(workout: WatchWorkoutSession) {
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
            WorkoutMainScreen(session)
        } else {
            WorkoutFinishOptions(
                onFinish = {
                    val completedSession = WatchStateStore.state.value.workout ?: session
                    val completedAtMs = System.currentTimeMillis()
                    val completedCommand = completedWorkoutCommand(completedSession, completedAtMs)
                    WearCommandSender.send(context, completedCommand)
                        .addOnSuccessListener {
                            TrainingSessionService.stop(context)
                            WatchStateStore.markWorkoutCompleted(context, completedCommand.toString())
                            Toast.makeText(context, "Treino concluído e enviado ao celular.", Toast.LENGTH_SHORT).show()
                        }
                        .addOnFailureListener {
                            Toast.makeText(context, "Não foi possível enviar. O treino continua salvo no relógio.", Toast.LENGTH_LONG).show()
                        }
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
                },
                onRestart = {
                    WearCommandSender.send(context, JSONObject().put("action", "reset_workout_session")
                        .put("workoutId", session.workoutId).put("startedAtMs", session.startedAtMs))
                        .addOnSuccessListener {
                            TrainingSessionService.stop(context)
                            WatchStateStore.clearLocalWorkout(context)
                            Toast.makeText(context, "Sessão reiniciada. Toque em Iniciar treino para começar novamente.", Toast.LENGTH_SHORT).show()
                        }
                        .addOnFailureListener {
                            Toast.makeText(context, "Não foi possível reiniciar. Verifique a conexão com o celular.", Toast.LENGTH_LONG).show()
                        }
                }
            )
        }
    }
}

@Composable
private fun WorkoutMainScreen(session: WatchWorkoutSession) {
    val context = LocalContext.current
    val now by produceState(System.currentTimeMillis()) {
        while (true) { value = System.currentTimeMillis(); delay(1000) }
    }
    val index = session.exerciseIndex.coerceIn(0, (session.items.size - 1).coerceAtLeast(0))
    val item = session.items.getOrNull(index) ?: return
    val elapsed = ((now - session.startedAtMs).coerceAtLeast(0L) / 1000L).toInt()
    val isResting = session.restEndAtMs != null || session.restPaused
    BackHandler {
        val current = WatchStateStore.state.value.workout ?: session
        if (current.restEndAtMs != null || current.restPaused) {
            WatchStateStore.setLocalWorkout(context, current.copy(
                restEndAtMs = null, restPaused = false, restRemainingSeconds = 0,
                awaitingExerciseStart = false
            ))
            TrainingSessionService.sync(context)
        }
    }
    val restRemaining = session.restEndAtMs
        ?.let { ((it - now).coerceAtLeast(0L) / 1000L).toInt() }
        ?: if (session.restPaused) session.restRemainingSeconds else 0

    // End the active rest state when the countdown reaches zero.
    LaunchedEffect(session.workoutId, session.restEndAtMs, session.restPaused, restRemaining) {
        if (session.restEndAtMs != null && !session.restPaused && restRemaining <= 0) {
            val current = WatchStateStore.state.value.workout ?: session
            if (current.restEndAtMs == session.restEndAtMs && !current.restPaused) {
                WatchStateStore.setLocalWorkout(context, current.copy(
                    restEndAtMs = null,
                    restPaused = false,
                    restRemainingSeconds = 0,
                    awaitingExerciseStart = false
                ))
                TrainingSessionService.sync(context)
            }
        }
    }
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
        val selectedStillPending = selectedItem != null &&
            selectedItem.doneSets.distinct().size < selectedItem.series
        val next = if (selectedStillPending) current.exerciseIndex else {
            current.items.indices.firstOrNull { i ->
                current.items[i].doneSets.distinct().size < current.items[i].series
            } ?: current.exerciseIndex
        }
        WatchStateStore.setLocalWorkout(context, current.copy(
            exerciseIndex = next, restEndAtMs = null, restPaused = false, restRemainingSeconds = 0,
            awaitingExerciseStart = false,
            activeSetIndex = selectedItem?.let { selected -> (0 until selected.series).firstOrNull { it !in selected.doneSets } },
            activeSetReps = selectedItem?.reps,
            activeSetLoad = selectedItem?.load
        ))
        TrainingSessionService.sync(context)
    }
    when {
        isResting -> RestTimerScreen(item, session, restRemaining, adjustRest, skipRest)
        session.awaitingExerciseStart -> WorkoutOverview(session)
        else -> ExerciseSetScreen(
            item = item, index = index, totalExercises = session.items.size, elapsedSeconds = elapsed,
            nextSet = nextSet, initialReps = session.activeSetReps ?: item.reps,
            initialLoad = session.activeSetLoad ?: item.load,
            onSaveValues = { repsValue, loadValue ->
                val current = WatchStateStore.state.value.workout ?: session
                WatchStateStore.setLocalWorkout(context, current.copy(
                    activeSetIndex = nextSet, activeSetReps = repsValue, activeSetLoad = loadValue
                ))
                TrainingSessionService.sync(context)
            },
            onCompleteSet = { if (nextSet != null) completeSeries(context, session, index, nextSet) }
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
        items.put(
            JSONObject()
                .put("uid", exercise.uid)
                .put("name", exercise.name)
                .put("muscle", exercise.muscle)
                .put("reps", exercise.reps)
                .put("series", exercise.series)
                .put("doneSets", doneSets)
                .put("setRecords", setRecords)
                .put("load", exercise.load)
                .put("bodyweight", exercise.bodyweight)
                .put("kind", exercise.kind)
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
    val done = (item.doneSets + setIndex).distinct().sorted()
    val setRecord = WatchSetRecord(
        setIndex = setIndex,
        reps = current.activeSetReps ?: item.reps,
        load = current.activeSetLoad ?: item.load,
        bodyweight = item.bodyweight
    )
    val updatedItem = item.copy(
        doneSets = done,
        setRecords = (item.setRecords.filterNot { it.setIndex == setIndex } + setRecord).sortedBy { it.setIndex }
    )
    val updatedItems = current.items.toMutableList().also { it[exerciseIndex] = updatedItem }
    val exerciseComplete = done.size >= item.series
    val nextPending = if (exerciseComplete) {
        updatedItems.indices.firstOrNull { it != exerciseIndex && updatedItems[it].doneSets.distinct().size < updatedItems[it].series }
            ?: exerciseIndex
    } else exerciseIndex
    val restEnd = if (!exerciseComplete && item.restSeconds > 0) System.currentTimeMillis() + item.restSeconds * 1000L else null
    WatchStateStore.setLocalWorkout(context, current.copy(
        items = updatedItems, exerciseIndex = nextPending, restEndAtMs = restEnd,
        restPaused = false, restRemainingSeconds = 0, activeSetIndex = null,
        activeSetReps = null, activeSetLoad = null, awaitingExerciseStart = restEnd == null
    ))
    TrainingSessionService.sync(context)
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
    onCompleteSet: () -> Unit
) {
    var selectedField by remember(item.uid, nextSet) { mutableStateOf<String?>(null) }
    var currentReps by remember(item.uid, nextSet, initialReps) {
        mutableStateOf(initialReps.filter { it.isDigit() }.ifBlank { "10" })
    }
    var currentLoad by remember(item.uid, nextSet, initialLoad) {
        mutableStateOf(initialLoad.filter { it.isDigit() || it == '.' || it == ',' }.replace('.', ','))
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
    val repsIndex = ((currentReps.toIntOrNull() ?: 10) - 1).coerceIn(0, 99)
    val loadNumber = currentLoad.replace(',', '.').toDoubleOrNull() ?: 0.0
    val loadIndex = (loadNumber * 2.0).roundToInt().coerceIn(0, 500)

    Box(Modifier.fillMaxSize()) {
        // Header and large metric cards use the full central area above the fixed action.
        Column(
            modifier = Modifier.fillMaxSize()
                .padding(horizontal = 9.dp, vertical = 8.dp)
                .padding(bottom = 66.dp),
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
                    "Série " + (nextSet?.plus(1) ?: item.series).toString() + " de " + item.series.toString() +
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
                    "CARGA",
                    currentLoad.ifBlank { if (item.bodyweight) "Corporal" else "—" },
                    Modifier.weight(1f)
                        .heightIn(min = 108.dp)
                        .clickable(enabled = nextSet != null) { selectedField = "load" }
                )
                WatchMetricCard(
                    "REPS",
                    currentReps,
                    Modifier.weight(1f)
                        .heightIn(min = 94.dp)
                        .clickable(enabled = nextSet != null) { selectedField = "reps" }
                )
            }
        }

        // One wide, bottom-anchored action matching the hand-drawn reference.
        if (nextSet != null) {
            Box(
                modifier = Modifier.align(Alignment.BottomCenter)
                    .fillMaxWidth(0.90f)
                    .widthIn(max = 276.dp)
                    .padding(bottom = 9.dp)
                    .height(64.dp)
                    .clip(RoundedCornerShape(20.dp))
                    .background(MaterialTheme.colorScheme.primary)
                    .clickable(onClick = onCompleteSet),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    if (item.kind == "cardio") "Concluir cardio" else "Concluir série",
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onPrimary
                )
            }
        }

        // Tapping CARGA or REPS opens only that field's scrollable selector.
        val field = selectedField
        if (field != null && nextSet != null) {
            val values = if (field == "reps") repsOptions else loadOptions
            val selectedIndex = if (field == "reps") repsIndex else loadIndex
            Box(
                modifier = Modifier.fillMaxSize().background(Color.Black.copy(alpha = 0.86f)),
                contentAlignment = Alignment.Center
            ) {
                Column(
                    modifier = Modifier.fillMaxWidth(0.86f).widthIn(max = 260.dp)
                        .clip(RoundedCornerShape(18.dp))
                        .background(MaterialTheme.colorScheme.surfaceContainer)
                        .border(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.30f), RoundedCornerShape(18.dp))
                        .padding(horizontal = 10.dp, vertical = 9.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(5.dp)
                ) {
                    Text(
                        if (field == "reps") "REPETIÇÕES" else "CARGA",
                        fontSize = 9.sp,
                        color = MaterialTheme.colorScheme.primary,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        if (field == "reps") currentReps + " reps"
                        else currentLoad.ifBlank { "Sem carga" } + if (currentLoad.isBlank()) "" else " kg",
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Bold
                    )
                    WatchValueWheel(
                        label = if (field == "reps") "1 a 100" else "Passos de 0,5 kg",
                        values = values,
                        selectedIndex = selectedIndex,
                        modifier = Modifier.fillMaxWidth(),
                        onSelect = { optionIndex ->
                            if (field == "reps") {
                                currentReps = (optionIndex + 1).toString()
                            } else {
                                currentLoad = when {
                                    optionIndex == 0 -> ""
                                    optionIndex % 2 == 0 -> (optionIndex / 2).toString()
                                    else -> (optionIndex / 2).toString() + ",5"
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
            modifier = Modifier.fillMaxWidth().height(174.dp),
            verticalArrangement = Arrangement.spacedBy(2.dp)
        ) {
            items(values.size) { optionIndex ->
                Box(
                    modifier = Modifier.fillMaxWidth().height(31.dp)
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
                        fontSize = if (optionIndex == selectedIndex) 11.sp else 9.sp,
                        fontWeight = if (optionIndex == selectedIndex) FontWeight.Bold else FontWeight.Normal,
                        color = if (optionIndex == selectedIndex) MaterialTheme.colorScheme.primary
                            else MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }
    }
}


@Composable
private fun WatchMetricCard(label: String, value: String, modifier: Modifier = Modifier) {
    Column(
        modifier = modifier
            .clip(RoundedCornerShape(27.dp))
            .background(MaterialTheme.colorScheme.surfaceContainer)
            .heightIn(min = 94.dp)
            .padding(horizontal = 8.dp, vertical = 11.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        Text(
            label,
            fontSize = 10.sp,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            fontWeight = FontWeight.Bold
        )
        Text(
            value,
            fontSize = 25.sp,
            lineHeight = 28.sp,
            fontWeight = FontWeight.Bold,
            textAlign = TextAlign.Center,
            color = MaterialTheme.colorScheme.onSurface,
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
    onSkip: () -> Unit
) {
    val nextSet = (0 until item.series).firstOrNull { it !in item.doneSets }
    val nextExercise = session.items.getOrNull(session.exerciseIndex + 1)
    val progress = if (item.restSeconds > 0) {
        (remainingSeconds.toFloat() / item.restSeconds.toFloat()).coerceIn(0f, 1f)
    } else 0f
    val accent = MaterialTheme.colorScheme.primary

    Column(
        modifier = Modifier.fillMaxSize().padding(horizontal = 5.dp, vertical = 8.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(5.dp)
        ) {
            Text("DESCANSO", fontSize = 9.sp, fontWeight = FontWeight.Bold, color = accent)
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
                    Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(0.dp)) {
                        Text(remainingSeconds.toString(), fontSize = 29.sp, fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onSurface)
                        Text("seg", fontSize = 9.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
                RestAdjustButton("+15 s") { onAdjust(15) }
            }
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
        Button(
            onClick = onSkip,
            modifier = Modifier.fillMaxWidth(0.94f).widthIn(max = 276.dp)
                .padding(bottom = 9.dp).height(48.dp)
        ) {
            Text("Pular descanso", fontSize = 13.sp, fontWeight = FontWeight.Bold)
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
    onDiscard: () -> Unit,
    onRestart: () -> Unit
) {
    var showRestartConfirmation by remember { mutableStateOf(false) }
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
        Button(
            onClick = { showRestartConfirmation = true },
            modifier = Modifier.fillMaxWidth(0.88f).heightIn(min = 42.dp),
            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFEA8A16), contentColor = Color.White)
        ) { Text("Reiniciar treino", fontSize = 9.sp) }
    }
    if (showRestartConfirmation) {
        Box(
            modifier = Modifier.fillMaxSize().background(Color.Black.copy(alpha = 0.78f)).padding(14.dp),
            contentAlignment = Alignment.Center
        ) {
            Column(
                modifier = Modifier.fillMaxWidth().widthIn(max = 280.dp)
                    .clip(RoundedCornerShape(28.dp))
                    .background(MaterialTheme.colorScheme.surfaceContainer)
                    .border(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.28f), RoundedCornerShape(28.dp))
                    .padding(horizontal = 16.dp, vertical = 14.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(9.dp)
            ) {
                Text("Reiniciar treino?", fontSize = 14.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
                Text(
                    "Todo o progresso dos exercícios já executados será apagado e a sessão voltará ao início.",
                    fontSize = 10.sp, textAlign = TextAlign.Center,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                Button(
                    onClick = { showRestartConfirmation = false },
                    modifier = Modifier.fillMaxWidth(),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = MaterialTheme.colorScheme.surfaceContainerHigh,
                        contentColor = MaterialTheme.colorScheme.onSurface
                    )
                ) { Text("Cancelar", fontSize = 10.sp) }
                Button(
                    onClick = {
                        showRestartConfirmation = false
                        onRestart()
                    },
                    modifier = Modifier.fillMaxWidth(),
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFEA8A16), contentColor = Color.White)
                ) { Text("Reiniciar treino", fontSize = 10.sp, fontWeight = FontWeight.Bold) }
            }
        }
    }
}

@Composable
private fun ActivityScreen(activity: WatchActivitySession) {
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
        modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal = 12.dp, vertical = 12.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        Text("ATIVIDADE LIVRE", fontSize = 10.sp, color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Bold)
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
                    WearCommandSender.send(context, JSONObject().put("action", "finish_activity"))
                },
                modifier = Modifier.fillMaxWidth()
            ) { Text("Concluir atividade", fontSize = 11.sp) }
            Spacer(Modifier.height(4.dp))
            Button(
                onClick = {
                    WearCommandSender.send(context, JSONObject().put("action", "discard_activity"))
                    TrainingSessionService.stop(context)
                    WatchStateStore.clearLocalActivity(context)
                },
                modifier = Modifier.fillMaxWidth()
            ) { Text("Descartar", fontSize = 10.sp) }
        } else {
            Text("Atividade concluída", fontSize = 10.sp, color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(6.dp))
            Button(
                onClick = { WearCommandSender.send(context, JSONObject().put("action", "finish_activity")) },
                modifier = Modifier.fillMaxWidth()
            ) { Text("Abrir registro no celular", fontSize = 10.sp) }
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
    else -> "Atividade"
}

private fun formatClock(totalSeconds: Int): String {
    val seconds = totalSeconds.coerceAtLeast(0)
    return String.format(Locale.getDefault(), "%02d:%02d", seconds / 60, seconds % 60)
}

