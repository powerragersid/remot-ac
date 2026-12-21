package com.remotac.app

import java.util.Locale
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

enum class AcCategory(val label: String) {
    SPLIT("Split"),
    CASSETTE("Cassette"),
    PORTABLE("Portable"),
    WINDOW("Window")
}

enum class AcMode(val shortLabel: String, val labelId: String) {
    COOL("COOL", "Dingin (Cool)"),
    DRY("DRY", "Kering (Dry)"),
    FAN("FAN", "Kipas (Fan)"),
    AUTO("AUTO", "Otomatis (Auto)"),
    HEAT("HEAT", "Panas (Heat)")
}

enum class FanSpeed(val shortLabel: String, val labelId: String, val bars: Int) {
    AUTO("AUTO", "Otomatis", 3),
    QUIET("QUIET", "Senyap", 1),
    LOW("LOW", "Rendah", 2),
    MED("MED", "Sedang", 3),
    HIGH("HIGH", "Tinggi", 4),
    TURBO("TURBO", "Turbo", 5)
}

enum class SwingMode(val shortLabel: String, val labelId: String) {
    OFF("OFF", "Diam"),
    VERTICAL("V-SWG", "Vertikal"),
    HORIZONTAL("H-SWG", "Horizontal"),
    BOTH("3D-SWG", "3D Auto")
}

enum class ShellTheme {
    PEARL, PORCELAIN, COOL_WHITE, IVORY, LIGHT_GRAY, GRAPHITE, PEBBLE_DARK, DUAL_SLATE, UNIVERSAL_SILVER
}

enum class LcdTheme {
    SLATE_BLUE, LIME_LCD, SKY_BLUE, SAGE, AMBER, OLED_AMBER, OLED_WHITE, ICE_GRAY
}

data class AcSpecialFeature(
    val id: String,
    val label: String,
    val shortLabel: String,
    val description: String,
    val exclusiveWith: List<String> = emptyList(),
    val powerFactor: Double = 0.0
)

data class AcRemoteProfile(
    val id: String,
    val brand: String,
    val model: String,
    val remoteCode: String,
    val origin: String,
    val category: AcCategory,
    val categoryDetail: String,
    val protocolName: String,
    val protocolAddress: Int,
    val carrierKhz: Int,
    val bitLength: Int,
    val minTemp: Double,
    val maxTemp: Double,
    val tempStep: Double,
    val defaultTemp: Double,
    val modes: List<AcMode>,
    val fanSpeeds: List<FanSpeed>,
    val swingOptions: List<SwingMode>,
    val features: List<AcSpecialFeature>,
    val shellTheme: ShellTheme,
    val lcdTheme: LcdTheme,
    val baseWattage: Int,
    val btu: String,
    val hasHalfDegree: Boolean,
    val isUniversal: Boolean = false
)

data class AcState(
    val power: Boolean = true,
    val temp: Double = 24.0,
    val mode: AcMode = AcMode.COOL,
    val fan: FanSpeed = FanSpeed.AUTO,
    val swing: SwingMode = SwingMode.VERTICAL,
    val timerHours: Int = 0,
    val sleep: Boolean = false,
    val activeFeatures: List<String> = emptyList(),
    val displayLight: Boolean = true,
    val universalCode: String = "000"
)

data class RoomPreset(
    val id: String,
    val name: String,
    val roomLabel: String,
    val profileId: String,
    val state: AcState,
    val savedAt: String
)

data class UniversalCodeEntry(
    val id: String,
    val brand: String,
    val country: String,
    val codes: List<String>,
    val primaryProfileId: String,
    val notes: String
)

data class IrFrame(
    val protocolName: String,
    val carrierKhz: Int,
    val bitLength: Int,
    val bytes: IntArray,
    val hex: String,
    val checksumHex: String
)

data class RawIrSignal(
    val carrierFrequencyHz: Int,
    val patternUs: IntArray
)

object AcCatalog {
    val profiles: List<AcRemoteProfile> = listOf(
        AcRemoteProfile(
            id = "daikin-ftkq",
            brand = "Daikin",
            model = "FTKQ25UVM4",
            remoteCode = "ARC480A",
            origin = "Jepang",
            category = AcCategory.SPLIT,
            categoryDetail = "Split Inverter",
            protocolName = "DAIKIN-64",
            protocolAddress = 0x11,
            carrierKhz = 38,
            bitLength = 64,
            minTemp = 18.0,
            maxTemp = 32.0,
            tempStep = 0.5,
            defaultTemp = 24.0,
            modes = listOf(AcMode.COOL, AcMode.DRY, AcMode.FAN, AcMode.AUTO),
            fanSpeeds = listOf(FanSpeed.AUTO, FanSpeed.QUIET, FanSpeed.LOW, FanSpeed.MED, FanSpeed.HIGH),
            swingOptions = listOf(SwingMode.OFF, SwingMode.VERTICAL, SwingMode.HORIZONTAL, SwingMode.BOTH),
            features = listOf(
                AcSpecialFeature("powerful", "Powerful", "PWR", "Pendinginan cepat 20 menit", listOf("econo"), 0.25),
                AcSpecialFeature("econo", "Econo", "ECO", "Hemat daya hingga 30%", listOf("powerful"), -0.25),
                AcSpecialFeature("comfort", "Comfort Air", "CMFT", "Aliran udara tidak langsung")
            ),
            shellTheme = ShellTheme.PEARL,
            lcdTheme = LcdTheme.SLATE_BLUE,
            baseWattage = 680,
            btu = "9.000 BTU · 1 PK",
            hasHalfDegree = true
        ),
        AcRemoteProfile(
            id = "panasonic-cspu",
            brand = "Panasonic",
            model = "CS-PU9XKJ",
            remoteCode = "A75C0",
            origin = "Jepang",
            category = AcCategory.SPLIT,
            categoryDetail = "Split Inverter Nanoe-X",
            protocolName = "PANASONIC-48",
            protocolAddress = 0x22,
            carrierKhz = 37,
            bitLength = 48,
            minTemp = 16.0,
            maxTemp = 30.0,
            tempStep = 0.5,
            defaultTemp = 23.5,
            modes = listOf(AcMode.AUTO, AcMode.COOL, AcMode.DRY, AcMode.FAN),
            fanSpeeds = listOf(FanSpeed.AUTO, FanSpeed.QUIET, FanSpeed.LOW, FanSpeed.MED, FanSpeed.HIGH),
            swingOptions = listOf(SwingMode.OFF, SwingMode.VERTICAL, SwingMode.HORIZONTAL, SwingMode.BOTH),
            features = listOf(
                AcSpecialFeature("iautox", "iAUTO-X", "iAUTO", "Pendinginan super cepat", listOf("eco-panasonic"), 0.28),
                AcSpecialFeature("eco-panasonic", "ECO Mode", "ECO", "Mode hemat energi otomatis", listOf("iautox"), -0.22),
                AcSpecialFeature("nanoex", "nanoe-X", "ION", "Penjernih udara & bau")
            ),
            shellTheme = ShellTheme.PORCELAIN,
            lcdTheme = LcdTheme.LIME_LCD,
            baseWattage = 650,
            btu = "9.200 BTU · 1 PK",
            hasHalfDegree = true
        ),
        AcRemoteProfile(
            id = "lg-dualcool",
            brand = "LG",
            model = "T09EV4 DualCool",
            remoteCode = "AKB7495",
            origin = "Korea",
            category = AcCategory.SPLIT,
            categoryDetail = "Dual Inverter",
            protocolName = "LG-28",
            protocolAddress = 0x88,
            carrierKhz = 38,
            bitLength = 28,
            minTemp = 18.0,
            maxTemp = 30.0,
            tempStep = 1.0,
            defaultTemp = 24.0,
            modes = listOf(AcMode.COOL, AcMode.DRY, AcMode.FAN, AcMode.AUTO),
            fanSpeeds = listOf(FanSpeed.AUTO, FanSpeed.LOW, FanSpeed.MED, FanSpeed.HIGH, FanSpeed.TURBO),
            swingOptions = listOf(SwingMode.OFF, SwingMode.VERTICAL, SwingMode.HORIZONTAL, SwingMode.BOTH),
            features = listOf(
                AcSpecialFeature("jet", "Jet Mode", "JET", "Hembusan maksimum 30 menit", listOf("energy-ctrl"), 0.30),
                AcSpecialFeature("energy-ctrl", "Energy Ctrl", "WATT", "Batasi kapasitas kompresor", listOf("jet"), -0.32),
                AcSpecialFeature("comfort-lg", "Comfort Air", "AIR", "Arah kisi udara nyaman")
            ),
            shellTheme = ShellTheme.COOL_WHITE,
            lcdTheme = LcdTheme.SKY_BLUE,
            baseWattage = 720,
            btu = "9.000 BTU · 1 PK",
            hasHalfDegree = false
        ),
        AcRemoteProfile(
            id = "sharp-plasmacluster",
            brand = "Sharp",
            model = "AH-X9ZY AIoT",
            remoteCode = "CRMC-A982",
            origin = "Jepang",
            category = AcCategory.SPLIT,
            categoryDetail = "Split Plasmacluster",
            protocolName = "SHARP-104",
            protocolAddress = 0xAA,
            carrierKhz = 38,
            bitLength = 104,
            minTemp = 16.0,
            maxTemp = 30.0,
            tempStep = 1.0,
            defaultTemp = 24.0,
            modes = listOf(AcMode.COOL, AcMode.DRY, AcMode.FAN, AcMode.AUTO),
            fanSpeeds = listOf(FanSpeed.AUTO, FanSpeed.QUIET, FanSpeed.LOW, FanSpeed.MED, FanSpeed.HIGH),
            swingOptions = listOf(SwingMode.OFF, SwingMode.VERTICAL, SwingMode.BOTH),
            features = listOf(
                AcSpecialFeature("super-jet", "Super Jet", "SJET", "Turunkan suhu cepat", listOf("baby"), 0.28),
                AcSpecialFeature("plasma", "Plasmacluster", "PCI", "Ion positif & negatif"),
                AcSpecialFeature("baby", "Baby Mode", "BABY", "Angin lembut & senyap", listOf("super-jet"), -0.18)
            ),
            shellTheme = ShellTheme.IVORY,
            lcdTheme = LcdTheme.SAGE,
            baseWattage = 700,
            btu = "9.000 BTU · 1 PK",
            hasHalfDegree = false
        ),
        AcRemoteProfile(
            id = "gree-gwc",
            brand = "Gree",
            model = "GWC-09MOO5S",
            remoteCode = "YAA1FB",
            origin = "Tiongkok",
            category = AcCategory.SPLIT,
            categoryDetail = "Split Standard",
            protocolName = "GREE-64",
            protocolAddress = 0x59,
            carrierKhz = 38,
            bitLength = 64,
            minTemp = 16.0,
            maxTemp = 30.0,
            tempStep = 1.0,
            defaultTemp = 23.0,
            modes = listOf(AcMode.AUTO, AcMode.COOL, AcMode.DRY, AcMode.FAN, AcMode.HEAT),
            fanSpeeds = listOf(FanSpeed.AUTO, FanSpeed.LOW, FanSpeed.MED, FanSpeed.HIGH, FanSpeed.TURBO),
            swingOptions = listOf(SwingMode.OFF, SwingMode.VERTICAL, SwingMode.HORIZONTAL, SwingMode.BOTH),
            features = listOf(
                AcSpecialFeature("turbo-gree", "Turbo", "TRB", "Kecepatan kipas tertinggi", powerFactor = 0.24),
                AcSpecialFeature("xfan", "X-Fan", "XFN", "Keringkan evaporator"),
                AcSpecialFeature("ifeel", "I-Feel", "IFL", "Sensor suhu pada remot")
            ),
            shellTheme = ShellTheme.LIGHT_GRAY,
            lcdTheme = LcdTheme.AMBER,
            baseWattage = 760,
            btu = "9.000 BTU · 1 PK",
            hasHalfDegree = false
        ),
        AcRemoteProfile(
            id = "mitsubishi-heavy",
            brand = "Mitsubishi Heavy",
            model = "SRK10YXP-W3",
            remoteCode = "RLA502A",
            origin = "Jepang",
            category = AcCategory.SPLIT,
            categoryDetail = "Heavy Duty Inverter",
            protocolName = "MITSUBISHI-88",
            protocolAddress = 0xC4,
            carrierKhz = 38,
            bitLength = 88,
            minTemp = 18.0,
            maxTemp = 30.0,
            tempStep = 1.0,
            defaultTemp = 24.0,
            modes = listOf(AcMode.AUTO, AcMode.COOL, AcMode.DRY, AcMode.FAN, AcMode.HEAT),
            fanSpeeds = listOf(FanSpeed.AUTO, FanSpeed.QUIET, FanSpeed.LOW, FanSpeed.MED, FanSpeed.HIGH, FanSpeed.TURBO),
            swingOptions = listOf(SwingMode.OFF, SwingMode.VERTICAL, SwingMode.HORIZONTAL, SwingMode.BOTH),
            features = listOf(
                AcSpecialFeature("hipower", "Hi Power", "HIPW", "Operasi daya tinggi 15 menit", listOf("eco-mitsu"), 0.32),
                AcSpecialFeature("eco-mitsu", "Eco", "ECO", "Pengaturan hemat listrik", listOf("hipower"), -0.24),
                AcSpecialFeature("allergen", "Allergen Clear", "ALRG", "Pembersih filter anti-alergen")
            ),
            shellTheme = ShellTheme.GRAPHITE,
            lcdTheme = LcdTheme.OLED_AMBER,
            baseWattage = 790,
            btu = "10.000 BTU · 1 PK",
            hasHalfDegree = false
        ),
        AcRemoteProfile(
            id = "changhong-csc",
            brand = "Changhong",
            model = "CSC-09RDX4",
            remoteCode = "KK29A",
            origin = "Tiongkok",
            category = AcCategory.SPLIT,
            categoryDetail = "Split Turbo Jet",
            protocolName = "CHANGHONG-64",
            protocolAddress = 0x7C,
            carrierKhz = 38,
            bitLength = 64,
            minTemp = 16.0,
            maxTemp = 32.0,
            tempStep = 1.0,
            defaultTemp = 23.0,
            modes = listOf(AcMode.AUTO, AcMode.COOL, AcMode.DRY, AcMode.FAN, AcMode.HEAT),
            fanSpeeds = listOf(FanSpeed.AUTO, FanSpeed.QUIET, FanSpeed.LOW, FanSpeed.MED, FanSpeed.HIGH, FanSpeed.TURBO),
            swingOptions = listOf(SwingMode.OFF, SwingMode.VERTICAL, SwingMode.HORIZONTAL, SwingMode.BOTH),
            features = listOf(
                AcSpecialFeature("turbo-changhong", "Turbo Jet", "TRB", "Pendinginan cepat Changhong", listOf("eco-changhong"), 0.26),
                AcSpecialFeature("eco-changhong", "ECO", "ECO", "Mode hemat listrik otomatis", listOf("turbo-changhong"), -0.24),
                AcSpecialFeature("self-clean", "Self Clean", "CLN", "Bersihkan evaporator otomatis")
            ),
            shellTheme = ShellTheme.PEARL,
            lcdTheme = LcdTheme.AMBER,
            baseWattage = 740,
            btu = "9.000 BTU · 1 PK",
            hasHalfDegree = false
        ),
        AcRemoteProfile(
            id = "samsung-windfree",
            brand = "Samsung",
            model = "AC052RN4PKG",
            remoteCode = "AR-EH03",
            origin = "Korea",
            category = AcCategory.CASSETTE,
            categoryDetail = "Cassette 4-Way WindFree",
            protocolName = "SAMSUNG-112",
            protocolAddress = 0x07,
            carrierKhz = 38,
            bitLength = 112,
            minTemp = 16.0,
            maxTemp = 30.0,
            tempStep = 1.0,
            defaultTemp = 22.0,
            modes = listOf(AcMode.COOL, AcMode.DRY, AcMode.FAN, AcMode.AUTO),
            fanSpeeds = listOf(FanSpeed.AUTO, FanSpeed.QUIET, FanSpeed.LOW, FanSpeed.MED, FanSpeed.HIGH),
            swingOptions = listOf(SwingMode.OFF, SwingMode.VERTICAL, SwingMode.BOTH),
            features = listOf(
                AcSpecialFeature("windfree", "WindFree", "WF", "Sejuk halus tanpa terpaan angin", listOf("fast-cool"), -0.28),
                AcSpecialFeature("fast-cool", "Fast Cool", "FAST", "Pendinginan cepat ruang besar", listOf("windfree"), 0.30),
                AcSpecialFeature("good-sleep", "Good Sleep", "SLP", "Kurva suhu tidur malam")
            ),
            shellTheme = ShellTheme.PEBBLE_DARK,
            lcdTheme = LcdTheme.OLED_WHITE,
            baseWattage = 1450,
            btu = "18.000 BTU · 2 PK",
            hasHalfDegree = false
        ),
        AcRemoteProfile(
            id = "midea-portable",
            brand = "Midea",
            model = "MPF2-09CRN1",
            remoteCode = "RG57A6",
            origin = "Tiongkok",
            category = AcCategory.PORTABLE,
            categoryDetail = "AC Portable Floor",
            protocolName = "MIDEA-48",
            protocolAddress = 0xB2,
            carrierKhz = 38,
            bitLength = 48,
            minTemp = 17.0,
            maxTemp = 30.0,
            tempStep = 1.0,
            defaultTemp = 23.0,
            modes = listOf(AcMode.COOL, AcMode.DRY, AcMode.FAN, AcMode.AUTO),
            fanSpeeds = listOf(FanSpeed.AUTO, FanSpeed.LOW, FanSpeed.MED, FanSpeed.HIGH),
            swingOptions = listOf(SwingMode.OFF, SwingMode.VERTICAL),
            features = listOf(
                AcSpecialFeature("follow-me", "Follow Me", "FLW", "Sensor suhu mengikuti remot"),
                AcSpecialFeature("boost-midea", "Turbo Boost", "BST", "Putaran kipas maksimal", powerFactor = 0.22),
                AcSpecialFeature("fresh-port", "Air Fresh", "FRSH", "Sirkulasi udara segar")
            ),
            shellTheme = ShellTheme.DUAL_SLATE,
            lcdTheme = LcdTheme.ICE_GRAY,
            baseWattage = 940,
            btu = "9.000 BTU · 1 PK",
            hasHalfDegree = false
        ),
        AcRemoteProfile(
            id = "universal-window",
            brand = "Universal K-1028E",
            model = "Window / Multi-Brand",
            remoteCode = "K-1028E",
            origin = "Universal",
            category = AcCategory.WINDOW,
            categoryDetail = "Remot Universal 1000 Kode",
            protocolName = "NEC-32",
            protocolAddress = 0xFE,
            carrierKhz = 38,
            bitLength = 32,
            minTemp = 16.0,
            maxTemp = 32.0,
            tempStep = 1.0,
            defaultTemp = 24.0,
            modes = listOf(AcMode.COOL, AcMode.DRY, AcMode.FAN, AcMode.AUTO, AcMode.HEAT),
            fanSpeeds = listOf(FanSpeed.AUTO, FanSpeed.LOW, FanSpeed.MED, FanSpeed.HIGH),
            swingOptions = listOf(SwingMode.OFF, SwingMode.VERTICAL),
            features = listOf(
                AcSpecialFeature("fast-c", "Fast Cool", "COOL+", "Pintasan Cool 21°C High", listOf("fast-h"), 0.20),
                AcSpecialFeature("fast-h", "Fast Heat", "HEAT+", "Pintasan Heat 28°C", listOf("fast-c"), 0.22)
            ),
            shellTheme = ShellTheme.UNIVERSAL_SILVER,
            lcdTheme = LcdTheme.AMBER,
            baseWattage = 820,
            btu = "7.000 BTU · 0.75 PK",
            hasHalfDegree = false,
            isUniversal = true
        )
    )

    val universalCodes: List<UniversalCodeEntry> = listOf(
        UniversalCodeEntry("code-daikin", "Daikin", "Jepang", listOf("740", "741", "742", "743", "744", "745", "746", "747"), "daikin-ftkq", "Seri FTKQ, FTC, FTKC, inverter R32."),
        UniversalCodeEntry("code-panasonic", "Panasonic", "Jepang", listOf("660", "661", "662", "663", "664", "665", "680", "681"), "panasonic-cspu", "CS-PN, CS-PU, CS-LN, Nanoe-X."),
        UniversalCodeEntry("code-lg", "LG", "Korea", listOf("600", "601", "602", "603", "604", "605", "606", "607"), "lg-dualcool", "DualCool, Hercules, Terminator."),
        UniversalCodeEntry("code-sharp", "Sharp", "Jepang", listOf("720", "721", "722", "723", "724", "725", "726"), "sharp-plasmacluster", "AH-A, AH-X, Plasmacluster."),
        UniversalCodeEntry("code-gree", "Gree", "Tiongkok", listOf("000", "020", "021", "022", "023", "039", "040"), "gree-gwc", "GWC-MOO, F1, Deluxe."),
        UniversalCodeEntry("code-mitsubishi", "Mitsubishi Heavy", "Jepang", listOf("551", "552", "553", "554", "570", "571", "572"), "mitsubishi-heavy", "SRK, SRC, Heavy Duty."),
        UniversalCodeEntry("code-changhong", "Changhong", "Tiongkok", listOf("059", "060", "061", "062", "078", "079"), "changhong-csc", "CSC-09RDX4, CSC-05NVB, Turbo Jet."),
        UniversalCodeEntry("code-samsung", "Samsung", "Korea", listOf("610", "611", "612", "613", "614", "615", "616"), "samsung-windfree", "WindFree, Triangle, Cassette."),
        UniversalCodeEntry("code-midea", "Midea", "Tiongkok", listOf("040", "041", "042", "043", "044", "045", "058"), "midea-portable", "Portable MPF, MSFO, Split Standard."),
        UniversalCodeEntry("code-polytron", "Polytron", "Indonesia", listOf("100", "101", "102", "103", "240", "241", "880"), "universal-window", "Neuva Ice, Deluxe 2, PAC-05/09."),
        UniversalCodeEntry("code-aqua", "Aqua / Sanyo", "Jepang", listOf("500", "501", "502", "503", "504", "520", "521"), "universal-window", "AQA-KR dan Sanyo SAP-K."),
        UniversalCodeEntry("code-toshiba", "Toshiba", "Jepang", listOf("630", "631", "632", "633", "634", "635"), "universal-window", "RAS-B, RAS-10, inverter lama."),
        UniversalCodeEntry("code-hisense", "Hisense", "Tiongkok", listOf("210", "211", "212", "213", "214", "330"), "universal-window", "AN05CDG, AN09CDG, inverter."),
        UniversalCodeEntry("code-aux", "AUX", "Tiongkok", listOf("180", "181", "182", "183", "184", "185"), "universal-window", "ASW-09A4 dan Split R32."),
        UniversalCodeEntry("code-tcl", "TCL", "Tiongkok", listOf("120", "121", "122", "123", "124", "135"), "universal-window", "TAC-09CSD dan Gentle Cool.")
    )

    fun profileById(id: String): AcRemoteProfile =
        profiles.firstOrNull { it.id == id } ?: profiles.first()

    fun createDefaultState(profile: AcRemoteProfile): AcState = AcState(
        power = true,
        temp = clampTemp(profile.defaultTemp, profile),
        mode = if (profile.modes.contains(AcMode.COOL)) AcMode.COOL else profile.modes.first(),
        fan = if (profile.fanSpeeds.contains(FanSpeed.AUTO)) FanSpeed.AUTO else profile.fanSpeeds.first(),
        swing = if (profile.swingOptions.contains(SwingMode.VERTICAL)) SwingMode.VERTICAL else profile.swingOptions.first(),
        universalCode = if (profile.isUniversal) "740" else "000"
    )

    fun seedPresets(): List<RoomPreset> {
        val daikin = profileById("daikin-ftkq")
        val changhong = profileById("changhong-csc")
        val samsung = profileById("samsung-windfree")
        return listOf(
            RoomPreset(
                id = "preset-kamar-utama",
                name = "Tidur Nyaman",
                roomLabel = "Kamar Tidur Utama",
                profileId = daikin.id,
                state = createDefaultState(daikin).copy(
                    temp = 24.5, fan = FanSpeed.QUIET, swing = SwingMode.OFF, sleep = true, activeFeatures = listOf("econo")
                ),
                savedAt = "Bawaan"
            ),
            RoomPreset(
                id = "preset-kamar-depan",
                name = "Changhong Cepat Dingin",
                roomLabel = "Kamar Depan",
                profileId = changhong.id,
                state = createDefaultState(changhong).copy(
                    temp = 22.0, fan = FanSpeed.HIGH, activeFeatures = listOf("turbo-changhong")
                ),
                savedAt = "Bawaan"
            ),
            RoomPreset(
                id = "preset-ruang-tamu",
                name = "Sejuk Tanpa Angin",
                roomLabel = "Ruang Tamu",
                profileId = samsung.id,
                state = createDefaultState(samsung).copy(
                    temp = 22.0, fan = FanSpeed.AUTO, swing = SwingMode.BOTH, activeFeatures = listOf("windfree")
                ),
                savedAt = "Bawaan"
            )
        )
    }
}

fun clampTemp(value: Double, profile: AcRemoteProfile): Double {
    val clamped = min(profile.maxTemp, max(profile.minTemp, value))
    return if (profile.tempStep == 0.5) (clamped * 2.0).roundToInt() / 2.0 else clamped.roundToInt().toDouble()
}

fun formatTemp(value: Double, hasHalfDegree: Boolean): String =
    if (hasHalfDegree || abs(value - value.roundToInt()) > 0.01) String.format(Locale.US, "%.1f", value)
    else value.roundToInt().toString()

fun adjustTemp(state: AcState, profile: AcRemoteProfile, deltaSteps: Int): AcState =
    state.copy(temp = clampTemp(state.temp + deltaSteps * profile.tempStep, profile))

fun cycleMode(state: AcState, profile: AcRemoteProfile): AcState {
    val idx = profile.modes.indexOf(state.mode).coerceAtLeast(0)
    val next = profile.modes[(idx + 1) % profile.modes.size]
    return state.copy(mode = next, sleep = if (next == AcMode.FAN) false else state.sleep)
}

fun cycleFanSpeed(state: AcState, profile: AcRemoteProfile): AcState {
    val idx = profile.fanSpeeds.indexOf(state.fan).coerceAtLeast(0)
    return state.copy(fan = profile.fanSpeeds[(idx + 1) % profile.fanSpeeds.size])
}

fun cycleSwing(state: AcState, profile: AcRemoteProfile): AcState {
    val idx = profile.swingOptions.indexOf(state.swing).coerceAtLeast(0)
    return state.copy(swing = profile.swingOptions[(idx + 1) % profile.swingOptions.size])
}

fun toggleFeature(state: AcState, profile: AcRemoteProfile, featureId: String): AcState {
    val feature = profile.features.firstOrNull { it.id == featureId } ?: return state
    if (state.activeFeatures.contains(featureId)) {
        return state.copy(activeFeatures = state.activeFeatures.filter { it != featureId })
    }
    val excluded = feature.exclusiveWith.toSet()
    val filtered = state.activeFeatures.filterNot { excluded.contains(it) }
    var nextMode = state.mode
    var nextTemp = state.temp
    var nextFan = state.fan
    if (featureId == "fast-c") {
        nextMode = AcMode.COOL
        nextTemp = clampTemp(21.0, profile)
        if (profile.fanSpeeds.contains(FanSpeed.HIGH)) nextFan = FanSpeed.HIGH
    } else if (featureId == "fast-h" && profile.modes.contains(AcMode.HEAT)) {
        nextMode = AcMode.HEAT
        nextTemp = clampTemp(28.0, profile)
        if (profile.fanSpeeds.contains(FanSpeed.HIGH)) nextFan = FanSpeed.HIGH
    }
    return state.copy(mode = nextMode, temp = nextTemp, fan = nextFan, activeFeatures = filtered + featureId)
}

fun sanitizeStateForProfile(state: AcState, profile: AcRemoteProfile): AcState {
    val validFeatures = profile.features.map { it.id }.toSet()
    return state.copy(
        temp = clampTemp(state.temp, profile),
        mode = if (profile.modes.contains(state.mode)) state.mode else profile.modes.first(),
        fan = if (profile.fanSpeeds.contains(state.fan)) state.fan else profile.fanSpeeds.first(),
        swing = if (profile.swingOptions.contains(state.swing)) state.swing else profile.swingOptions.first(),
        activeFeatures = state.activeFeatures.filter { validFeatures.contains(it) }
    )
}

fun estimatePowerWatts(state: AcState, profile: AcRemoteProfile): Int {
    if (!state.power) return 2
    if (state.mode == AcMode.FAN) {
        val ratio = when (state.fan) {
            FanSpeed.QUIET -> 0.06
            FanSpeed.LOW -> 0.08
            FanSpeed.MED -> 0.11
            else -> 0.14
        }
        return (profile.baseWattage * ratio).roundToInt()
    }
    var factor = when (state.mode) {
        AcMode.DRY -> 0.52
        AcMode.AUTO -> 0.65
        AcMode.HEAT -> 0.92
        else -> 0.72
    }
    factor += if (state.mode == AcMode.HEAT) (state.temp - 22.0) * 0.04 else (26.0 - state.temp) * 0.045
    when (state.fan) {
        FanSpeed.QUIET -> factor -= 0.08
        FanSpeed.HIGH -> factor += 0.08
        FanSpeed.TURBO -> factor += 0.16
        else -> Unit
    }
    if (state.sleep) factor -= 0.10
    for (fid in state.activeFeatures) {
        profile.features.firstOrNull { it.id == fid }?.let { factor += it.powerFactor }
    }
    return (profile.baseWattage * factor.coerceIn(0.18, 1.42)).roundToInt()
}

private fun modeCode(mode: AcMode): Int = when (mode) {
    AcMode.AUTO -> 0
    AcMode.COOL -> 1
    AcMode.DRY -> 2
    AcMode.FAN -> 3
    AcMode.HEAT -> 4
}

private fun fanCode(fan: FanSpeed): Int = when (fan) {
    FanSpeed.AUTO -> 0
    FanSpeed.QUIET -> 1
    FanSpeed.LOW -> 2
    FanSpeed.MED -> 3
    FanSpeed.HIGH -> 4
    FanSpeed.TURBO -> 5
}

private fun swingCode(swing: SwingMode): Int = when (swing) {
    SwingMode.OFF -> 0
    SwingMode.VERTICAL -> 1
    SwingMode.HORIZONTAL -> 2
    SwingMode.BOTH -> 3
}

fun encodeIrFrame(profile: AcRemoteProfile, state: AcState): IrFrame {
    val headerByte = 0x28 xor (profile.protocolAddress and 0x0F)
    val addressByte = profile.protocolAddress and 0xFF
    val powerModeByte = ((if (state.power) 1 else 0) shl 4) or (modeCode(state.mode) and 0x0F)
    val tempRaw = ((state.temp - 16.0) * 2.0).roundToInt().coerceIn(0, 63)
    val tempSleepByte = ((if (state.sleep) 1 else 0) shl 7) or (tempRaw and 0x3F)
    val fanSwingByte = ((fanCode(state.fan) and 0x0F) shl 4) or (swingCode(state.swing) and 0x0F)

    var featureMask = 0
    profile.features.forEachIndexed { index, feature ->
        if (state.activeFeatures.contains(feature.id)) {
            featureMask = featureMask or (1 shl (index % 4))
        }
    }
    val featTimerByte = ((featureMask and 0x0F) shl 4) or (state.timerHours.coerceIn(0, 15) and 0x0F)
    val extByte = (state.universalCode.toIntOrNull() ?: 0) and 0xFF

    val payload = intArrayOf(headerByte, addressByte, powerModeByte, tempSleepByte, fanSwingByte, featTimerByte, extByte)
    var checksum = 0x55
    for (b in payload) checksum = (checksum xor b) and 0xFF
    val bytes = payload + checksum

    val hex = bytes.joinToString(" ") { String.format(Locale.US, "%02X", it and 0xFF) }
    val checksumHex = String.format(Locale.US, "%02X", checksum and 0xFF)
    return IrFrame(profile.protocolName, profile.carrierKhz, profile.bitLength, bytes, hex, checksumHex)
}

fun encodeRawIrPattern(frame: IrFrame): RawIrSignal {
    val carrierHz = frame.carrierKhz * 1000
    val shortHeader = frame.protocolName.startsWith("DAIKIN") || frame.protocolName.startsWith("MITSUBISHI")
    val headerMark = if (shortHeader) 3400 else 9000
    val headerSpace = if (shortHeader) 1700 else 4500
    val bitMark = if (shortHeader) 430 else 560
    val zeroSpace = if (shortHeader) 430 else 560
    val oneSpace = if (shortHeader) 1300 else 1690

    val pulses = ArrayList<Int>(2 + frame.bytes.size * 16 + 1)
    pulses.add(headerMark)
    pulses.add(headerSpace)
    for (b in frame.bytes) {
        for (bit in 0 until 8) {
            val isOne = ((b shr bit) and 1) == 1
            pulses.add(bitMark)
            pulses.add(if (isOne) oneSpace else zeroSpace)
        }
    }
    pulses.add(bitMark)
    return RawIrSignal(carrierHz, pulses.toIntArray())
}
