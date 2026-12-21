package com.remotac.app

import android.content.Context
import android.media.AudioManager
import android.media.ToneGenerator
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import org.json.JSONArray
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

private val AppBg = Color(0xFFF2F4F7)
private val CardBg = Color(0xFFFFFFFF)
private val BorderColor = Color(0xFFD8DDE4)
private val InkPrimary = Color(0xFF111827)
private val InkSecondary = Color(0xFF526071)
private val AccentBlue = Color(0xFF1D4ED8)
private val PowerRed = Color(0xFFDC2626)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            MaterialTheme(
                colorScheme = lightColorScheme(
                    primary = AccentBlue,
                    background = AppBg,
                    surface = CardBg,
                    onBackground = InkPrimary,
                    onSurface = InkPrimary
                )
            ) {
                RemotAcApp()
            }
        }
    }
}

private enum class AppTab(val label: String) {
    REMOTE("Remot"),
    CODES("Kode Universal"),
    ROOMS("Ruangan")
}

private data class ShellPalette(
    val body: Color,
    val border: Color,
    val btn: Color,
    val btnActive: Color,
    val text: Color,
    val subtext: Color
)

private fun shellPalette(theme: ShellTheme): ShellPalette = when (theme) {
    ShellTheme.GRAPHITE -> ShellPalette(Color(0xFF262B34), Color(0xFF3F4756), Color(0xFF343B48), Color(0xFFD97706), Color(0xFFF8FAFC), Color(0xFFCBD5E1))
    ShellTheme.PEBBLE_DARK -> ShellPalette(Color(0xFF1E222A), Color(0xFF363D49), Color(0xFF2B313C), Color(0xFF2563EB), Color(0xFFF8FAFC), Color(0xFFCBD5E1))
    ShellTheme.DUAL_SLATE -> ShellPalette(Color(0xFF414B59), Color(0xFF2D3540), Color(0xFFF1F5F9), AccentBlue, Color(0xFFF8FAFC), Color(0xFFCBD5E1))
    ShellTheme.PORCELAIN -> ShellPalette(Color(0xFFF2F3EE), Color(0xFFC6CBBF), Color(0xFFFAFBF8), Color(0xFF15803D), InkPrimary, InkSecondary)
    ShellTheme.IVORY -> ShellPalette(Color(0xFFF6F5EE), Color(0xFFCFCBBF), Color(0xFFFFFDF9), Color(0xFF0F766E), InkPrimary, InkSecondary)
    ShellTheme.LIGHT_GRAY -> ShellPalette(Color(0xFFE6E9EE), Color(0xFFB8C0CC), Color(0xFFF8FAFC), Color(0xFFB45309), InkPrimary, InkSecondary)
    ShellTheme.UNIVERSAL_SILVER -> ShellPalette(Color(0xFFD9DFE6), Color(0xFF9AA5B4), Color(0xFFF4F6F9), AccentBlue, InkPrimary, InkSecondary)
    else -> ShellPalette(Color(0xFFF8F9FB), Color(0xFFCBD5E1), Color.White, AccentBlue, InkPrimary, InkSecondary)
}

private data class LcdPalette(val bg: Color, val ink: Color, val muted: Color, val bar: Color)

private fun lcdPalette(theme: LcdTheme): LcdPalette = when (theme) {
    LcdTheme.SLATE_BLUE -> LcdPalette(Color(0xFFC8D8DF), Color(0xFF0F2430), Color(0xFF365161), Color(0xFF0F2430))
    LcdTheme.LIME_LCD -> LcdPalette(Color(0xFFCDD7B7), Color(0xFF1D2812), Color(0xFF445435), Color(0xFF1D2812))
    LcdTheme.SKY_BLUE -> LcdPalette(Color(0xFFC3DCF0), Color(0xFF0B253B), Color(0xFF325777), Color(0xFF0B253B))
    LcdTheme.SAGE -> LcdPalette(Color(0xFFC8D6CD), Color(0xFF13291E), Color(0xFF3B5949), Color(0xFF13291E))
    LcdTheme.AMBER -> LcdPalette(Color(0xFFE5D3AD), Color(0xFF2E210C), Color(0xFF5C4620), Color(0xFF2E210C))
    LcdTheme.OLED_AMBER -> LcdPalette(Color(0xFF111317), Color(0xFFFBBF24), Color(0xFFB59B5C), Color(0xFFFBBF24))
    LcdTheme.OLED_WHITE -> LcdPalette(Color(0xFF0F1217), Color(0xFFF8FAFC), Color(0xFF94A3B8), Color(0xFFF8FAFC))
    LcdTheme.ICE_GRAY -> LcdPalette(Color(0xFFCFD6DE), Color(0xFF111827), Color(0xFF475569), Color(0xFF111827))
}

private fun loadPresets(context: Context): List<RoomPreset> {
    val prefs = context.getSharedPreferences("remotac_prefs", Context.MODE_PRIVATE)
    val raw = prefs.getString("presets", null) ?: return AcCatalog.seedPresets()
    return try {
        val arr = JSONArray(raw)
        List(arr.length()) { i ->
            val o = arr.getJSONObject(i)
            val s = o.getJSONObject("state")
            val featsArr = s.optJSONArray("activeFeatures") ?: JSONArray()
            val feats = List(featsArr.length()) { idx -> featsArr.getString(idx) }
            RoomPreset(
                id = o.getString("id"),
                name = o.getString("name"),
                roomLabel = o.getString("roomLabel"),
                profileId = o.getString("profileId"),
                state = AcState(
                    power = s.optBoolean("power", true),
                    temp = s.optDouble("temp", 24.0),
                    mode = runCatching { AcMode.valueOf(s.getString("mode")) }.getOrDefault(AcMode.COOL),
                    fan = runCatching { FanSpeed.valueOf(s.getString("fan")) }.getOrDefault(FanSpeed.AUTO),
                    swing = runCatching { SwingMode.valueOf(s.getString("swing")) }.getOrDefault(SwingMode.VERTICAL),
                    timerHours = s.optInt("timerHours", 0),
                    sleep = s.optBoolean("sleep", false),
                    activeFeatures = feats,
                    displayLight = s.optBoolean("displayLight", true),
                    universalCode = s.optString("universalCode", "000")
                ),
                savedAt = o.optString("savedAt", "")
            )
        }
    } catch (_: Exception) {
        AcCatalog.seedPresets()
    }
}

private fun savePresets(context: Context, presets: List<RoomPreset>) {
    val arr = JSONArray()
    for (p in presets) {
        val s = JSONObject().apply {
            put("power", p.state.power)
            put("temp", p.state.temp)
            put("mode", p.state.mode.name)
            put("fan", p.state.fan.name)
            put("swing", p.state.swing.name)
            put("timerHours", p.state.timerHours)
            put("sleep", p.state.sleep)
            put("activeFeatures", JSONArray(p.state.activeFeatures))
            put("displayLight", p.state.displayLight)
            put("universalCode", p.state.universalCode)
        }
        arr.put(JSONObject().apply {
            put("id", p.id)
            put("name", p.name)
            put("roomLabel", p.roomLabel)
            put("profileId", p.profileId)
            put("state", s)
            put("savedAt", p.savedAt)
        })
    }
    context.getSharedPreferences("remotac_prefs", Context.MODE_PRIVATE)
        .edit()
        .putString("presets", arr.toString())
        .apply()
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun RemotAcApp() {
    val context = LocalContext.current
    val irHelper = remember { IrBlasterHelper(context) }
    val hasIr = remember { irHelper.hasIrEmitter() }
    val clipboard = LocalClipboardManager.current
    val toneGenerator = remember { runCatching { ToneGenerator(AudioManager.STREAM_MUSIC, 45) }.getOrNull() }

    DisposableEffect(Unit) {
        onDispose {
            runCatching { toneGenerator?.release() }
        }
    }

    var activeTab by remember { mutableStateOf(AppTab.REMOTE) }
    var selectedProfileId by remember { mutableStateOf(AcCatalog.profiles.first().id) }
    var categoryFilter by remember { mutableStateOf<AcCategory?>(null) }
    var soundEnabled by remember { mutableStateOf(true) }
    var lastStatus by remember {
        mutableStateOf(
            if (hasIr) "IR Blaster Android siap memancarkan sinyal"
            else "HP tanpa sensor IR — berjalan dalam mode simulasi"
        )
    }
    var stateByProfile by remember {
        mutableStateOf(AcCatalog.profiles.associate { it.id to AcCatalog.createDefaultState(it) })
    }
    var presets by remember { mutableStateOf(loadPresets(context)) }
    var showSaveDialog by remember { mutableStateOf(false) }

    val profile = AcCatalog.profileById(selectedProfileId)
    val acState = stateByProfile[profile.id] ?: AcCatalog.createDefaultState(profile)
    val irFrame = remember(profile, acState) { encodeIrFrame(profile, acState) }
    val rawSignal = remember(irFrame) { encodeRawIrPattern(irFrame) }

    fun updateState(targetId: String, next: AcState) {
        val targetProfile = AcCatalog.profileById(targetId)
        val sanitized = sanitizeStateForProfile(next, targetProfile)
        stateByProfile = stateByProfile + (targetId to sanitized)
        if (soundEnabled) {
            runCatching { toneGenerator?.startTone(ToneGenerator.TONE_PROP_BEEP, 55) }
        }
        val frame = encodeIrFrame(targetProfile, sanitized)
        val result = irHelper.transmit(encodeRawIrPattern(frame))
        lastStatus = result.message
    }

    Scaffold(
        containerColor = AppBg,
        topBar = {
            TopAppBar(
                title = {
                    Text("RemotAC", fontWeight = FontWeight.Bold, fontSize = 18.sp, color = InkPrimary)
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = CardBg),
                actions = {
                    TextButton(onClick = { showSaveDialog = true }) {
                        Text("Simpan", fontWeight = FontWeight.SemiBold, color = AccentBlue)
                    }
                }
            )
        },
        bottomBar = {
            NavigationBar(containerColor = CardBg) {
                AppTab.values().forEach { tab ->
                    NavigationBarItem(
                        selected = activeTab == tab,
                        onClick = { activeTab = tab },
                        icon = {
                            val icon = when (tab) {
                                AppTab.REMOTE -> Icons.Rounded.Settings
                                AppTab.CODES -> Icons.Rounded.List
                                AppTab.ROOMS -> Icons.Rounded.Home
                            }
                            Icon(icon, contentDescription = tab.label)
                        },
                        label = { Text(tab.label, maxLines = 1) }
                    )
                }
            }
        }
    ) { padding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
        ) {
            when (activeTab) {
                AppTab.REMOTE -> RemoteScreen(
                    profiles = AcCatalog.profiles.filter { categoryFilter == null || it.category == categoryFilter },
                    selectedProfile = profile,
                    categoryFilter = categoryFilter,
                    onCategoryChange = { categoryFilter = it },
                    onSelectProfile = { selectedProfileId = it },
                    acState = acState,
                    irFrame = irFrame,
                    rawSignal = rawSignal,
                    hasIr = hasIr,
                    statusMessage = lastStatus,
                    soundEnabled = soundEnabled,
                    onToggleSound = { soundEnabled = !soundEnabled },
                    onUpdateState = { updateState(profile.id, it) },
                    onCopyHex = {
                        clipboard.setText(AnnotatedString(irFrame.hex))
                        lastStatus = "Kode HEX disalin ke papan klip"
                    }
                )
                AppTab.CODES -> UniversalCodesScreen(
                    activeCode = acState.universalCode,
                    onApplyCode = { entry, code ->
                        selectedProfileId = entry.primaryProfileId
                        val target = AcCatalog.profileById(entry.primaryProfileId)
                        val existing = stateByProfile[target.id] ?: AcCatalog.createDefaultState(target)
                        updateState(target.id, existing.copy(power = true, universalCode = code))
                        activeTab = AppTab.REMOTE
                    }
                )
                AppTab.ROOMS -> RoomsScreen(
                    presets = presets,
                    onLoad = { preset ->
                        selectedProfileId = preset.profileId
                        updateState(preset.profileId, preset.state)
                        activeTab = AppTab.REMOTE
                    },
                    onDelete = { id ->
                        presets = presets.filterNot { it.id == id }
                        savePresets(context, presets)
                    },
                    onAdd = { showSaveDialog = true }
                )
            }
        }
    }

    if (showSaveDialog) {
        SavePresetDialog(
            subtitle = "${profile.brand} ${profile.model} · ${acState.mode.shortLabel} ${formatTemp(acState.temp, profile.hasHalfDegree)}°C",
            onDismiss = { showSaveDialog = false },
            onSave = { name, room ->
                val time = SimpleDateFormat("HH:mm", Locale("id", "ID")).format(Date())
                val newPreset = RoomPreset(
                    id = "preset-${System.currentTimeMillis()}",
                    name = name,
                    roomLabel = room,
                    profileId = profile.id,
                    state = acState,
                    savedAt = time
                )
                presets = listOf(newPreset) + presets
                savePresets(context, presets)
                showSaveDialog = false
                lastStatus = "Preset \"$name\" disimpan"
            }
        )
    }
}

@Composable
private fun RemoteScreen(
    profiles: List<AcRemoteProfile>,
    selectedProfile: AcRemoteProfile,
    categoryFilter: AcCategory?,
    onCategoryChange: (AcCategory?) -> Unit,
    onSelectProfile: (String) -> Unit,
    acState: AcState,
    irFrame: IrFrame,
    rawSignal: RawIrSignal,
    hasIr: Boolean,
    statusMessage: String,
    soundEnabled: Boolean,
    onToggleSound: () -> Unit,
    onUpdateState: (AcState) -> Unit,
    onCopyHex: () -> Unit
) {
    val shell = shellPalette(selectedProfile.shellTheme)
    val lcd = lcdPalette(selectedProfile.lcdTheme)
    val tempText = formatTemp(acState.temp, selectedProfile.hasHalfDegree)
    val watts = estimatePowerWatts(acState, selectedProfile)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        // Filter jenis AC
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            FilterChip(
                selected = categoryFilter == null,
                onClick = { onCategoryChange(null) },
                label = { Text("Semua") }
            )
            AcCategory.values().forEach { cat ->
                FilterChip(
                    selected = categoryFilter == cat,
                    onClick = { onCategoryChange(cat) },
                    label = { Text(cat.label) }
                )
            }
        }

        // Pilih merek AC
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            profiles.forEach { item ->
                val selected = item.id == selectedProfile.id
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = if (selected) Color(0xFFEFF6FF) else CardBg,
                    border = BorderStroke(1.dp, if (selected) Color(0xFF93C5FD) else BorderColor),
                    modifier = Modifier
                        .width(168.dp)
                        .clickable { onSelectProfile(item.id) }
                ) {
                    Column(modifier = Modifier.padding(12.dp)) {
                        Text(
                            item.brand,
                            fontWeight = FontWeight.SemiBold,
                            fontSize = 14.sp,
                            color = if (selected) AccentBlue else InkPrimary,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Text(
                            item.categoryDetail,
                            fontSize = 11.sp,
                            color = InkSecondary,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Text(
                            "${item.minTemp.toInt()}–${item.maxTemp.toInt()}°C · ${item.remoteCode}",
                            fontSize = 10.sp,
                            fontFamily = FontFamily.Monospace,
                            color = InkSecondary
                        )
                    }
                }
            }
        }

        // Bodi Remot Fisik
        Surface(
            shape = RoundedCornerShape(28.dp),
            color = shell.body,
            border = BorderStroke(1.dp, shell.border),
            modifier = Modifier
                .fillMaxWidth()
                .widthIn(max = 360.dp)
        ) {
            Column(
                modifier = Modifier.padding(18.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text(selectedProfile.brand, fontWeight = FontWeight.Bold, fontSize = 16.sp, color = shell.text)
                        Text(
                            "${selectedProfile.remoteCode} · ${selectedProfile.protocolName}",
                            fontSize = 11.sp,
                            fontFamily = FontFamily.Monospace,
                            color = shell.subtext
                        )
                    }
                    TextButton(onClick = onToggleSound) {
                        Text(if (soundEnabled) "Suara: ON" else "Senyap", fontSize = 11.sp, color = shell.subtext)
                    }
                }

                // Layar LCD
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(lcd.bg)
                        .border(1.dp, Color.Black.copy(alpha = 0.16f), RoundedCornerShape(16.dp))
                        .padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            if (acState.power) acState.mode.shortLabel else "STANDBY",
                            fontFamily = FontFamily.Monospace,
                            fontWeight = FontWeight.Bold,
                            fontSize = 11.sp,
                            color = lcd.muted
                        )
                        Text(
                            if (selectedProfile.isUniversal) "CODE ${acState.universalCode}" else "${selectedProfile.carrierKhz} kHz IR",
                            fontFamily = FontFamily.Monospace,
                            fontWeight = FontWeight.SemiBold,
                            fontSize = 11.sp,
                            color = lcd.muted
                        )
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.Bottom
                    ) {
                        Text(
                            if (acState.power) "$tempText°C" else "--.-°C",
                            fontFamily = FontFamily.Monospace,
                            fontWeight = FontWeight.Bold,
                            fontSize = 42.sp,
                            color = if (acState.power) lcd.ink else lcd.muted
                        )
                        Column(horizontalAlignment = Alignment.End) {
                            Row(
                                horizontalArrangement = Arrangement.spacedBy(3.dp),
                                verticalAlignment = Alignment.Bottom,
                                modifier = Modifier.height(24.dp)
                            ) {
                                for (bar in 1..5) {
                                    val activeBar = acState.power && bar <= acState.fan.bars
                                    Box(
                                        modifier = Modifier
                                            .width(5.dp)
                                            .height((bar * 4 + 4).dp)
                                            .background(lcd.bar.copy(alpha = if (activeBar) 0.95f else 0.18f))
                                    )
                                }
                            }
                            Text(
                                "FAN ${if (acState.power) acState.fan.shortLabel else "OFF"}",
                                fontFamily = FontFamily.Monospace,
                                fontSize = 10.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = lcd.muted
                            )
                        }
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            if (acState.power) acState.swing.shortLabel else "MATI",
                            fontFamily = FontFamily.Monospace,
                            fontSize = 10.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = lcd.ink
                        )
                        Text(
                            if (acState.sleep && acState.power) "SLEEP" else if (acState.timerHours > 0) "TMR ${acState.timerHours}J" else "TMR --",
                            fontFamily = FontFamily.Monospace,
                            fontSize = 10.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = lcd.ink
                        )
                        Text(
                            "$watts W",
                            fontFamily = FontFamily.Monospace,
                            fontSize = 10.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = lcd.ink
                        )
                    }
                }

                // Kode Universal stepper
                if (selectedProfile.isUniversal) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("Kode: ${acState.universalCode}", fontFamily = FontFamily.Monospace, fontWeight = FontWeight.Bold, color = shell.text)
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            OutlinedButton(onClick = {
                                val next = (((acState.universalCode.toIntOrNull() ?: 0) - 1) + 1000) % 1000
                                onUpdateState(acState.copy(universalCode = String.format(Locale.US, "%03d", next)))
                            }) { Text("-") }
                            OutlinedButton(onClick = {
                                val next = ((acState.universalCode.toIntOrNull() ?: 0) + 1) % 1000
                                onUpdateState(acState.copy(universalCode = String.format(Locale.US, "%03d", next)))
                            }) { Text("+") }
                        }
                    }
                }

                // Tombol Power + Suhu
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    val powerFg = if (acState.power) Color.White else shell.text
                    Button(
                        onClick = { onUpdateState(acState.copy(power = !acState.power)) },
                        shape = RoundedCornerShape(16.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = if (acState.power) PowerRed else shell.btn,
                            contentColor = powerFg
                        ),
                        modifier = Modifier
                            .weight(1f)
                            .height(92.dp)
                    ) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Canvas(modifier = Modifier.size(22.dp)) {
                                val stroke = Stroke(width = 2.4.dp.toPx(), cap = StrokeCap.Round)
                                val pad = 2.dp.toPx()
                                drawArc(
                                    color = powerFg,
                                    startAngle = -55f,
                                    sweepAngle = 290f,
                                    useCenter = false,
                                    topLeft = Offset(pad, pad),
                                    size = Size(size.width - pad * 2, size.height - pad * 2),
                                    style = stroke
                                )
                                drawLine(
                                    color = powerFg,
                                    start = Offset(size.width / 2f, 0f),
                                    end = Offset(size.width / 2f, size.height * 0.48f),
                                    strokeWidth = 2.4.dp.toPx(),
                                    cap = StrokeCap.Round
                                )
                            }
                            Spacer(Modifier.height(6.dp))
                            Text(if (acState.power) "ON / OFF" else "NYALAKAN", fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                        }
                    }

                    Column(
                        modifier = Modifier.weight(1f),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        RemoteKey("TEMP +", acState.power && acState.temp < selectedProfile.maxTemp, shell.btn, shell.text) {
                            onUpdateState(adjustTemp(acState, selectedProfile, 1))
                        }
                        RemoteKey("TEMP -", acState.power && acState.temp > selectedProfile.minTemp, shell.btn, shell.text) {
                            onUpdateState(adjustTemp(acState, selectedProfile, -1))
                        }
                    }
                }

                // Mode / Kipas / Swing
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    RemoteKey("Mode", acState.power, shell.btn, shell.text, Modifier.weight(1f)) {
                        onUpdateState(cycleMode(acState, selectedProfile))
                    }
                    RemoteKey("Kipas", acState.power, shell.btn, shell.text, Modifier.weight(1f)) {
                        onUpdateState(cycleFanSpeed(acState, selectedProfile))
                    }
                    val swingOn = acState.power && acState.swing != SwingMode.OFF
                    RemoteKey("Swing", acState.power, if (swingOn) shell.btnActive else shell.btn, if (swingOn) Color.White else shell.text, Modifier.weight(1f)) {
                        onUpdateState(cycleSwing(acState, selectedProfile))
                    }
                }

                // Fitur Khusus Merek
                Text("Fitur Khusus ${selectedProfile.brand}", fontSize = 11.sp, color = shell.subtext)
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    selectedProfile.features.forEach { feat ->
                        val active = acState.power && acState.activeFeatures.contains(feat.id)
                        RemoteKey(
                            label = feat.label,
                            enabled = acState.power,
                            bg = if (active) shell.btnActive else shell.btn,
                            fg = if (active) Color.White else shell.text,
                            modifier = Modifier.weight(1f)
                        ) {
                            onUpdateState(toggleFeature(acState, selectedProfile, feat.id))
                        }
                    }
                }

                // Timer / Sleep / Layar AC
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    val tmrOn = acState.power && acState.timerHours > 0
                    RemoteKey(if (tmrOn) "${acState.timerHours} Jam" else "Timer", acState.power, if (tmrOn) shell.btnActive else shell.btn, if (tmrOn) Color.White else shell.text, Modifier.weight(1f)) {
                        val next = if (acState.timerHours >= 6) 0 else acState.timerHours + 1
                        onUpdateState(acState.copy(timerHours = next))
                    }
                    val sleepOn = acState.power && acState.sleep
                    RemoteKey("Sleep", acState.power && acState.mode != AcMode.FAN, if (sleepOn) shell.btnActive else shell.btn, if (sleepOn) Color.White else shell.text, Modifier.weight(1f)) {
                        onUpdateState(acState.copy(sleep = !acState.sleep))
                    }
                    RemoteKey("Layar AC", true, if (acState.displayLight) shell.btnActive else shell.btn, if (acState.displayLight) Color.White else shell.text, Modifier.weight(1f)) {
                        onUpdateState(acState.copy(displayLight = !acState.displayLight))
                    }
                }
            }
        }

        // Panel Status IR & HEX
        Surface(
            shape = RoundedCornerShape(16.dp),
            color = CardBg,
            border = BorderStroke(1.dp, BorderColor),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text("Sinyal IR (${irFrame.protocolName})", fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
                        Text(
                            if (hasIr) "IR Blaster Android Terdeteksi" else "Mode Simulasi (Tanpa Sensor IR)",
                            fontSize = 11.sp,
                            color = if (hasIr) Color(0xFF15803D) else InkSecondary
                        )
                    }
                    OutlinedButton(onClick = onCopyHex) {
                        Text("Salin HEX", fontSize = 12.sp)
                    }
                }
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(10.dp))
                        .background(InkPrimary)
                        .padding(12.dp)
                ) {
                    Text(
                        irFrame.hex,
                        color = Color(0xFFF8FAFC),
                        fontFamily = FontFamily.Monospace,
                        fontWeight = FontWeight.SemiBold,
                        fontSize = 13.sp
                    )
                }
                Text(
                    "$statusMessage · ${rawSignal.carrierFrequencyHz} Hz · ${rawSignal.patternUs.size} pulsa µs",
                    fontSize = 11.sp,
                    color = InkSecondary
                )
            }
        }
    }
}

@Composable
private fun RemoteKey(
    label: String,
    enabled: Boolean,
    bg: Color,
    fg: Color,
    modifier: Modifier = Modifier,
    onClick: () -> Unit
) {
    Surface(
        shape = RoundedCornerShape(12.dp),
        color = if (enabled) bg else bg.copy(alpha = 0.45f),
        border = BorderStroke(1.dp, Color.Black.copy(alpha = 0.12f)),
        modifier = modifier
            .height(44.dp)
            .clickable(enabled = enabled, onClick = onClick)
    ) {
        Box(contentAlignment = Alignment.Center, modifier = Modifier.padding(horizontal = 6.dp)) {
            Text(
                label,
                color = if (enabled) fg else fg.copy(alpha = 0.45f),
                fontSize = 11.sp,
                fontWeight = FontWeight.SemiBold,
                textAlign = TextAlign.Center,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}

@Composable
private fun UniversalCodesScreen(
    activeCode: String,
    onApplyCode: (UniversalCodeEntry, String) -> Unit
) {
    var query by remember { mutableStateOf("") }
    val filtered = AcCatalog.universalCodes.filter { entry ->
        val q = query.trim().lowercase()
        q.isEmpty() || entry.brand.lowercase().contains(q) || entry.notes.lowercase().contains(q) || entry.codes.any { it.contains(q) }
    }

    Column(modifier = Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        OutlinedTextField(
            value = query,
            onValueChange = { query = it },
            placeholder = { Text("Cari merek (Changhong, Polytron, 740...)") },
            leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null) },
            singleLine = true,
            modifier = Modifier.fillMaxWidth()
        )

        LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            items(filtered, key = { it.id }) { entry ->
                Surface(
                    shape = RoundedCornerShape(14.dp),
                    color = CardBg,
                    border = BorderStroke(1.dp, BorderColor),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column {
                                Text(entry.brand, fontWeight = FontWeight.SemiBold, fontSize = 15.sp)
                                Text("${entry.country} · ${entry.notes}", fontSize = 12.sp, color = InkSecondary)
                            }
                            TextButton(onClick = { onApplyCode(entry, entry.codes.first()) }) {
                                Text("Terapkan", color = AccentBlue, fontWeight = FontWeight.SemiBold)
                            }
                        }
                        Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            entry.codes.forEach { code ->
                                val isCurrent = code == activeCode
                                Surface(
                                    shape = RoundedCornerShape(8.dp),
                                    color = if (isCurrent) AccentBlue else Color(0xFFF8FAFC),
                                    border = BorderStroke(1.dp, if (isCurrent) AccentBlue else BorderColor),
                                    modifier = Modifier.clickable { onApplyCode(entry, code) }
                                ) {
                                    Text(
                                        code,
                                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                                        fontFamily = FontFamily.Monospace,
                                        fontSize = 12.sp,
                                        color = if (isCurrent) Color.White else InkPrimary
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun RoomsScreen(
    presets: List<RoomPreset>,
    onLoad: (RoomPreset) -> Unit,
    onDelete: (String) -> Unit,
    onAdd: () -> Unit
) {
    Column(modifier = Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text("Ruangan & Preset", fontWeight = FontWeight.Bold, fontSize = 18.sp)
            Button(onClick = onAdd) {
                Icon(Icons.Rounded.Add, contentDescription = null)
                Spacer(Modifier.width(4.dp))
                Text("Tambah")
            }
        }

        if (presets.isEmpty()) {
            Text("Belum ada preset tersimpan.", color = InkSecondary, fontSize = 14.sp)
        } else {
            LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                items(presets, key = { it.id }) { preset ->
                    val profile = AcCatalog.profileById(preset.profileId)
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = CardBg,
                        border = BorderStroke(1.dp, BorderColor),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Column {
                                    Text(preset.roomLabel, fontSize = 12.sp, color = InkSecondary)
                                    Text(preset.name, fontWeight = FontWeight.SemiBold, fontSize = 15.sp)
                                    Text(
                                        "${profile.brand} · ${preset.state.mode.labelId} · Kipas ${preset.state.fan.labelId}",
                                        fontSize = 12.sp,
                                        color = InkSecondary
                                    )
                                }
                                Text(
                                    if (preset.state.power) "${formatTemp(preset.state.temp, profile.hasHalfDegree)}°C" else "OFF",
                                    fontFamily = FontFamily.Monospace,
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 22.sp
                                )
                            }
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                OutlinedButton(onClick = { onLoad(preset) }) {
                                    Icon(Icons.Rounded.PlayArrow, contentDescription = null)
                                    Spacer(Modifier.width(4.dp))
                                    Text("Gunakan Preset")
                                }
                                IconButton(onClick = { onDelete(preset.id) }) {
                                    Icon(Icons.Rounded.Delete, contentDescription = "Hapus preset", tint = PowerRed)
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun SavePresetDialog(
    subtitle: String,
    onDismiss: () -> Unit,
    onSave: (String, String) -> Unit
) {
    var name by remember { mutableStateOf("") }
    var room by remember { mutableStateOf("") }
    var error by remember { mutableStateOf<String?>(null) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Simpan Preset Ruangan") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(subtitle, fontSize = 12.sp, color = InkSecondary)
                OutlinedTextField(
                    value = name,
                    onValueChange = { name = it; error = null },
                    label = { Text("Nama Preset") },
                    singleLine = true
                )
                OutlinedTextField(
                    value = room,
                    onValueChange = { room = it; error = null },
                    label = { Text("Nama Ruangan") },
                    singleLine = true
                )
                if (error != null) {
                    Text(error!!, color = PowerRed, fontSize = 12.sp)
                }
            }
        },
        confirmButton = {
            Button(onClick = {
                if (name.isBlank() || room.isBlank()) {
                    error = "Mohon isi nama preset dan ruangan."
                } else {
                    onSave(name.trim(), room.trim())
                }
            }) {
                Text("Simpan")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("Batal") }
        }
    )
}
