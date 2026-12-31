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
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.VerticalPager
import androidx.compose.foundation.pager.rememberPagerState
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
import androidx.wear.compose.material3.Button
import androidx.wear.compose.material3.MaterialTheme
import androidx.wear.compose.material3.Text
import kotlinx.coroutines.delay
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
    val light = snapshot.themeMode == "light"
    val background = if (light) Color(0xFFF1F4F8) else Color(0xFF05070B)
    val surface = if (light) Color.White else Color(0xFF171C25)
    val foreground = if (light) Color(0xFF111827) else Color(0xFFF4F6FA)
    val muted = if (light) Color(0xFF5D6675) else Color(0xFFAAB3C2)
    val colors = MaterialTheme.colorScheme.copy(
        primary = accent,
        onPrimary = Color.White,
        primaryContainer = accent.copy(alpha = 0.18f),
        onPrimaryContainer = accent,
        secondary = accent,
        onSecondary = Color.White,
        background = background,
        onBackground = foreground,
        surfaceContainer = surface,
        surfaceContainerLow = surface,
        surfaceContainerHigh = surface,
        onSurface = foreground,
        onSurfaceVariant = muted
    )
    MaterialTheme(colorScheme = colors) {
        androidx.compose.foundation.layout.Box(Modifier.fillMaxSize().background(background)) {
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
    HorizontalPager(state = pager, modifier = Modifier.fillMaxSize()) { page ->
        if (page == 0) {
            Column(
                modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal = 12.dp, vertical = 10.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Text("MEU TREINO", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
                Text("Treino de hoje", fontSize = 18.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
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
                    enabled = syncBaseline == null,
                    modifier = Modifier.fillMaxWidth()
                ) { Text(if (syncBaseline != null) "Sincronizando…" else "Sincronizar com celular", fontSize = 10.sp) }
                Text(syncMessage, fontSize = 8.sp, color = MaterialTheme.colorScheme.onSurfaceVariant, textAlign = TextAlign.Center)

                if (selectedWorkout != null) {
                    WatchInfoCard {
                        Text("TREINO PROGRAMADO", fontSize = 9.sp, color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Bold)
                        Text(selectedWorkout.name, fontSize = 16.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
                        Text("${selectedWorkout.items.size} exercícios · ${selectedWorkout.duration}", fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        selectedWorkout.items.take(2).forEachIndexed { index, item ->
                            Text("${index + 1}. ${item.name}", fontSize = 10.sp, textAlign = TextAlign.Center)
                        }
                        if (selectedWorkout.items.size > 2) {
                            Text("+ ${selectedWorkout.items.size - 2} exercícios", fontSize = 9.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }
                    Button(
                        onClick = {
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
                                    restRemainingSeconds = 0
                                )
                                WatchStateStore.setLocalWorkout(context, session)
                                TrainingSessionService.sync(context)
                                WearCommandSender.send(
                                    context,
                                    JSONObject().put("action", "start_workout")
                                        .put("workoutId", selectedWorkout.id)
                                        .put("startedAtMs", startedAt)
                                )
                            }
                        },
                        modifier = Modifier.fillMaxWidth()
                    ) { Text("Iniciar treino", fontSize = 12.sp) }
                } else {
                    WatchInfoCard {
                        Text("Nenhum treino sincronizado", fontSize = 13.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
                        Text(
                            "Toque em Sincronizar ou confira a programação no Meu Treino do celular.",
                            fontSize = 10.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            textAlign = TextAlign.Center
                        )
                    }
                }
                Text("Deslize para a esquerda · Atividades", fontSize = 8.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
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
            .clip(RoundedCornerShape(22.dp))
            .background(MaterialTheme.colorScheme.surfaceContainer)
            .border(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.22f), RoundedCornerShape(22.dp))
            .padding(horizontal = 12.dp, vertical = 13.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(6.dp),
        content = content
    )
}


@Composable
private fun WorkoutPager(workout: WatchWorkoutSession) {
    val context = LocalContext.current
    val snapshot by WatchStateStore.state.collectAsState()
    val session = snapshot.workout ?: workout

    val horizontalState = rememberPagerState(initialPage = 1, pageCount = { 3 })
    LaunchedEffect(session.exerciseIndex) {
        horizontalState.animateScrollToPage(1)
    }
    HorizontalPager(state = horizontalState, modifier = Modifier.fillMaxSize()) { page ->
        when (page) {
            0 -> WorkoutFinishOptions(
                onFinish = {
                    WearCommandSender.send(context, JSONObject().put("action", "finish_workout"))
                    TrainingSessionService.stop(context)
                    WatchStateStore.clearLocalWorkout(context)
                },
                onDiscard = {
                    WearCommandSender.send(context, JSONObject().put("action", "discard_workout"))
                    TrainingSessionService.stop(context)
                    WatchStateStore.clearLocalWorkout(context)
                }
            )
            1 -> WorkoutVerticalPages(session)
            else -> ExerciseDetails(session)
        }
    }
}

private fun completeSeries(
    context: Context,
    session: WatchWorkoutSession,
    exerciseIndex: Int,
    setIndex: Int
) {
    val current = WatchStateStore.state.value.workout ?: session
    if (current.exerciseIndex != exerciseIndex) return
    val item = current.items.getOrNull(exerciseIndex) ?: return
    if (setIndex in item.doneSets) return

    val done = (item.doneSets + setIndex).distinct().sorted()
    val updatedItems = current.items.toMutableList().also {
        it[exerciseIndex] = item.copy(doneSets = done)
    }
    val nowMs = System.currentTimeMillis()
    val needsRest = item.restSeconds > 0 &&
        (done.size < item.series || exerciseIndex < current.items.lastIndex)
    val restEnd = if (needsRest) nowMs + item.restSeconds * 1000L else null
    val shouldAdvanceNow = done.size >= item.series &&
        exerciseIndex < current.items.lastIndex &&
        restEnd == null
    val updatedSession = current.copy(
        items = updatedItems,
        exerciseIndex = if (shouldAdvanceNow) exerciseIndex + 1 else exerciseIndex,
        restEndAtMs = restEnd,
        restPaused = false,
        restRemainingSeconds = 0
    )
    WatchStateStore.setLocalWorkout(context, updatedSession)
    TrainingSessionService.sync(context)
    WearCommandSender.send(
        context,
        JSONObject().put("action", "complete_set")
            .put("exerciseIndex", exerciseIndex)
            .put("setIndex", setIndex)
    )
    if (shouldAdvanceNow) {
        Handler(Looper.getMainLooper()).postDelayed({
            WearCommandSender.send(context, JSONObject().put("action", "next_exercise"))
        }, 450L)
    }
}

@Composable
private fun WorkoutVerticalPages(session: WatchWorkoutSession) {
    val context = LocalContext.current
    val now by produceState(System.currentTimeMillis()) {
        while (true) {
            value = System.currentTimeMillis()
            delay(1000)
        }
    }
    val index = session.exerciseIndex.coerceIn(0, (session.items.size - 1).coerceAtLeast(0))
    val item = session.items.getOrNull(index) ?: return
    val verticalState = rememberPagerState(initialPage = 0, pageCount = { 2 })
    LaunchedEffect(index) { verticalState.animateScrollToPage(0) }

    val elapsed = ((now - session.startedAtMs).coerceAtLeast(0L) / 1000L).toInt()
    val isResting = session.restEndAtMs != null || session.restPaused
    val restRemaining = session.restEndAtMs
        ?.let { ((it - now).coerceAtLeast(0L) / 1000L).toInt() }
        ?: if (session.restPaused) session.restRemainingSeconds else 0
    val nextSet = (0 until item.series).firstOrNull { it !in item.doneSets }
    val preferenceKey = "started_${session.workoutId}_${session.startedAtMs}_$index"
    val exerciseStarted = remember(session.workoutId, session.startedAtMs, index) {
        mutableStateOf(
            context.getSharedPreferences("meu_treino_watch_ui", Context.MODE_PRIVATE)
                .getBoolean(preferenceKey, false)
        )
    }

    VerticalPager(state = verticalState, modifier = Modifier.fillMaxSize()) { page ->
        if (page == 0) {
            if (!exerciseStarted.value) {
                Column(
                    modifier = Modifier.fillMaxSize().padding(horizontal = 12.dp, vertical = 10.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(7.dp, Alignment.CenterVertically)
                ) {
                    Text("EXERCÍCIO ${index + 1} DE ${session.items.size}", fontSize = 9.sp, color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Bold)
                    Text(item.name, fontSize = 17.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
                    Text("${item.series} séries × ${item.reps}", fontSize = 13.sp, textAlign = TextAlign.Center)
                    if (item.load.isNotBlank()) Text("Carga: ${item.load}", fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Button(
                        onClick = {
                            context.getSharedPreferences("meu_treino_watch_ui", Context.MODE_PRIVATE)
                                .edit().putBoolean(preferenceKey, true).apply()
                            exerciseStarted.value = true
                        },
                        modifier = Modifier.fillMaxWidth()
                    ) { Text("Iniciar exercício", fontSize = 12.sp) }
                    Text("Deslize para os detalhes", fontSize = 8.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            } else {
                Column(
                    modifier = Modifier.fillMaxSize().padding(horizontal = 12.dp, vertical = 8.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(4.dp, Alignment.CenterVertically)
                ) {
                    Text(formatClock(elapsed), fontSize = 18.sp, fontWeight = FontWeight.Bold)
                    Text("${index + 1}/${session.items.size} · ${session.workoutName}", fontSize = 8.sp, color = MaterialTheme.colorScheme.onSurfaceVariant, textAlign = TextAlign.Center)

                    if (nextSet != null) {
                        Text("SÉRIE ${nextSet + 1}/${item.series}", fontSize = 22.sp, color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Bold)
                        Text("${item.reps} repetições", fontSize = 10.sp)
                        if (item.load.isNotBlank()) Text("Carga: ${item.load}", fontSize = 9.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    } else {
                        Text("EXERCÍCIO CONCLUÍDO", fontSize = 12.sp, color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Bold)
                    }

                    if (isResting) {
                        Spacer(Modifier.height(2.dp))
                        Text(if (session.restPaused) "DESCANSO PAUSADO" else "DESCANSO", fontSize = 9.sp, fontWeight = FontWeight.Bold)
                        Text(formatClock(restRemaining), fontSize = 16.sp, color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.SemiBold)
                        Button(
                            onClick = {
                                val current = WatchStateStore.state.value.workout ?: session
                                val nowMs = System.currentTimeMillis()
                                if (current.restPaused) {
                                    val remaining = current.restRemainingSeconds.coerceAtLeast(0)
                                    WatchStateStore.setLocalWorkout(context, current.copy(
                                        restEndAtMs = nowMs + remaining * 1000L,
                                        restPaused = false,
                                        restRemainingSeconds = 0
                                    ))
                                    WearCommandSender.send(context, JSONObject().put("action", "resume_rest"))
                                } else {
                                    val remaining = (((current.restEndAtMs ?: nowMs) - nowMs).coerceAtLeast(0L) / 1000L).toInt()
                                    WatchStateStore.setLocalWorkout(context, current.copy(
                                        restEndAtMs = null,
                                        restPaused = true,
                                        restRemainingSeconds = remaining
                                    ))
                                    WearCommandSender.send(context, JSONObject().put("action", "pause_rest"))
                                }
                                TrainingSessionService.sync(context)
                            },
                            modifier = Modifier.fillMaxWidth()
                        ) { Text(if (session.restPaused) "Retomar descanso" else "Pausar descanso", fontSize = 9.sp) }
                        Button(
                            onClick = {
                                val current = WatchStateStore.state.value.workout ?: session
                                val currentItem = current.items.getOrNull(current.exerciseIndex)
                                val exerciseCompleted = currentItem != null &&
                                    currentItem.doneSets.distinct().size >= currentItem.series
                                val shouldAdvance = exerciseCompleted && current.exerciseIndex < current.items.lastIndex
                                WatchStateStore.setLocalWorkout(context, current.copy(
                                    exerciseIndex = if (shouldAdvance) current.exerciseIndex + 1 else current.exerciseIndex,
                                    restEndAtMs = null,
                                    restPaused = false,
                                    restRemainingSeconds = 0
                                ))
                                TrainingSessionService.sync(context)
                                WearCommandSender.send(context, JSONObject().put("action", "skip_rest"))
                                if (shouldAdvance) {
                                    Handler(Looper.getMainLooper()).postDelayed({
                                        WearCommandSender.send(context, JSONObject().put("action", "next_exercise"))
                                    }, 450L)
                                }
                            },
                            modifier = Modifier.fillMaxWidth()
                        ) { Text("Pular descanso", fontSize = 9.sp) }
                    } else if (nextSet != null) {
                        Spacer(Modifier.height(4.dp))
                        Button(
                            onClick = { completeSeries(context, session, index, nextSet) },
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(if (item.kind == "cardio") "Concluir cardio" else "Concluir série ${nextSet + 1}", fontSize = 12.sp)
                        }
                    } else if (index == session.items.lastIndex) {
                        Button(
                            onClick = {
                                WearCommandSender.send(context, JSONObject().put("action", "finish_workout"))
                                TrainingSessionService.stop(context)
                                WatchStateStore.clearLocalWorkout(context)
                            },
                            modifier = Modifier.fillMaxWidth()
                        ) { Text("Concluir treino", fontSize = 12.sp) }
                    } else {
                        Text("Próximo exercício em preparação…", fontSize = 9.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                    Text("↑ Séries · ← Detalhes", fontSize = 8.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            }
        } else {
            Column(
                modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal = 13.dp, vertical = 8.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Text("SÉRIES", fontSize = 10.sp, color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Bold)
                Text(item.name, fontSize = 12.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
                repeat(item.series) { seriesIndex ->
                    val done = seriesIndex in item.doneSets
                    Text(
                        "${if (done) "✓" else "○"} Série ${seriesIndex + 1} · ${item.reps}${if (item.load.isNotBlank()) " · ${item.load}" else ""}",
                        fontSize = 10.sp,
                        textAlign = TextAlign.Center
                    )
                }
                Text("Deslize para baixo para voltar.", fontSize = 8.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
    }
}


@Composable
private fun ExerciseDetails(session: WatchWorkoutSession) {
    val index = session.exerciseIndex.coerceIn(0, (session.items.size - 1).coerceAtLeast(0))
    val item = session.items.getOrNull(index) ?: return
    Column(
        modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal = 13.dp, vertical = 12.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(6.dp)
    ) {
        Text("DETALHES", fontSize = 10.sp, fontWeight = FontWeight.Bold)
        Text(item.name, fontSize = 15.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
        if (item.muscle.isNotBlank()) Text("Músculo: ${item.muscle}", fontSize = 10.sp, textAlign = TextAlign.Center)
        if (item.equipment.isNotBlank()) Text("Equipamento: ${item.equipment}", fontSize = 10.sp, textAlign = TextAlign.Center)
        if (item.secondary.isNotBlank()) Text("Secundários: ${item.secondary}", fontSize = 9.sp, textAlign = TextAlign.Center)
        if (item.difficulty.isNotBlank()) Text("Nível: ${item.difficulty}", fontSize = 9.sp)
        if (item.tip.isNotBlank()) Text(item.tip, fontSize = 10.sp, textAlign = TextAlign.Center)
        Text("Deslize para a direita: treino", fontSize = 8.sp)
    }
}

@Composable
private fun WorkoutFinishOptions(onFinish: () -> Unit, onDiscard: () -> Unit) {
    Column(
        modifier = Modifier.fillMaxSize().padding(horizontal = 13.dp, vertical = 12.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(9.dp, Alignment.CenterVertically)
    ) {
        Text("ENCERRAR TREINO", fontSize = 11.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
        Button(onClick = onFinish, modifier = Modifier.fillMaxWidth()) { Text("Concluir", fontSize = 11.sp) }
        Button(onClick = onDiscard, modifier = Modifier.fillMaxWidth()) { Text("Descartar", fontSize = 11.sp) }
        Text("Deslize para a esquerda: voltar", fontSize = 8.sp, textAlign = TextAlign.Center)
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

