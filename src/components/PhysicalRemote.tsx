import {
  ChevronDown,
  ChevronUp,
  Clock,
  Droplets,
  Fan,
  Flame,
  Lightbulb,
  Moon,
  MoveVertical,
  Power,
  Snowflake,
  Sparkles,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import type { AcMode, AcRemoteProfile, AcState, LcdTheme, RemoteShellTheme } from '../types/ac';
import { FAN_LABELS, SWING_LABELS, formatTemp } from '../utils/acState';

interface PhysicalRemoteProps {
  profile: AcRemoteProfile;
  state: AcState;
  irPulseId: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onPower: () => void;
  onTempChange: (deltaSteps: number) => void;
  onCycleMode: () => void;
  onSelectMode: (mode: AcMode) => void;
  onCycleFan: () => void;
  onCycleSwing: () => void;
  onAdjustTimer: (deltaHours: number) => void;
  onToggleSleep: () => void;
  onToggleDisplayLight: () => void;
  onToggleFeature: (featureId: string) => void;
  onUniversalCodeStep: (delta: number) => void;
}

const SHELL_STYLES: Record<
  RemoteShellTheme,
  {
    body: string;
    bezel: string;
    btn: string;
    btnActive: string;
    label: string;
    sublabel: string;
    divider: string;
    isDark: boolean;
  }
> = {
  pearl: {
    body: 'bg-[#F8F9FB] border-[#CBD5E1] shadow-[0_18px_40px_-20px_rgba(15,23,42,0.28)]',
    bezel: 'bg-[#E2E8F0] border-[#CBD5E1]',
    btn: 'bg-white border-[#CBD5E1] text-[#1E293B] hover:bg-[#F1F5F9]',
    btnActive: 'bg-[#1D4ED8] border-[#1E40AF] text-white',
    label: 'text-[#0F172A]',
    sublabel: 'text-[#475569]',
    divider: 'border-[#DCE2EA]',
    isDark: false,
  },
  porcelain: {
    body: 'bg-[#F2F3EE] border-[#C6CBBF] shadow-[0_18px_40px_-20px_rgba(15,23,42,0.26)]',
    bezel: 'bg-[#DDE1D6] border-[#C2C8BA]',
    btn: 'bg-[#FAFBF8] border-[#C6CBBF] text-[#1F2937] hover:bg-[#EEF0EA]',
    btnActive: 'bg-[#15803D] border-[#166534] text-white',
    label: 'text-[#18211B]',
    sublabel: 'text-[#4F5A51]',
    divider: 'border-[#D5DACF]',
    isDark: false,
  },
  'cool-white': {
    body: 'bg-[#EEF2F7] border-[#B6C2D2] shadow-[0_18px_40px_-20px_rgba(15,23,42,0.28)]',
    bezel: 'bg-[#D6DFEA] border-[#B6C2D2]',
    btn: 'bg-white border-[#B9C5D4] text-[#0F172A] hover:bg-[#E8EEF6]',
    btnActive: 'bg-[#0369A1] border-[#075985] text-white',
    label: 'text-[#0F172A]',
    sublabel: 'text-[#475569]',
    divider: 'border-[#CFDAE7]',
    isDark: false,
  },
  ivory: {
    body: 'bg-[#F6F5EE] border-[#CFCBBF] shadow-[0_18px_40px_-20px_rgba(15,23,42,0.25)]',
    bezel: 'bg-[#E5E3D8] border-[#C9C4B6]',
    btn: 'bg-[#FFFDF9] border-[#CBC6B8] text-[#1C1917] hover:bg-[#EFECE3]',
    btnActive: 'bg-[#0F766E] border-[#115E59] text-white',
    label: 'text-[#1C1917]',
    sublabel: 'text-[#57534E]',
    divider: 'border-[#DFDCD0]',
    isDark: false,
  },
  'light-gray': {
    body: 'bg-[#E6E9EE] border-[#B8C0CC] shadow-[0_18px_40px_-20px_rgba(15,23,42,0.3)]',
    bezel: 'bg-[#D2D7E0] border-[#B2BAC7]',
    btn: 'bg-[#F8FAFC] border-[#B5BDC9] text-[#111827] hover:bg-white',
    btnActive: 'bg-[#B45309] border-[#92400E] text-white',
    label: 'text-[#111827]',
    sublabel: 'text-[#4B5563]',
    divider: 'border-[#CFD5DF]',
    isDark: false,
  },
  graphite: {
    body: 'bg-[#262B34] border-[#3F4756] shadow-[0_20px_44px_-18px_rgba(2,6,23,0.52)]',
    bezel: 'bg-[#1A1E25] border-[#3B4250]',
    btn: 'bg-[#343B48] border-[#495264] text-[#F1F5F9] hover:bg-[#3F4756]',
    btnActive: 'bg-[#D97706] border-[#F59E0B] text-[#111827]',
    label: 'text-[#F8FAFC]',
    sublabel: 'text-[#CBD5E1]',
    divider: 'border-[#38404E]',
    isDark: true,
  },
  'pebble-dark': {
    body: 'bg-[#1E222A] border-[#363D49] shadow-[0_20px_44px_-18px_rgba(2,6,23,0.55)]',
    bezel: 'bg-[#12151B] border-[#2E3540]',
    btn: 'bg-[#2B313C] border-[#3F4756] text-[#F1F5F9] hover:bg-[#353C49]',
    btnActive: 'bg-[#2563EB] border-[#60A5FA] text-white',
    label: 'text-[#F8FAFC]',
    sublabel: 'text-[#CBD5E1]',
    divider: 'border-[#313845]',
    isDark: true,
  },
  'dual-slate': {
    body: 'bg-[#414B59] border-[#2D3540] shadow-[0_20px_44px_-18px_rgba(15,23,42,0.45)]',
    bezel: 'bg-[#29313C] border-[#1E242D]',
    btn: 'bg-[#F1F5F9] border-[#CBD5E1] text-[#0F172A] hover:bg-white',
    btnActive: 'bg-[#1D4ED8] border-[#1E40AF] text-white',
    label: 'text-[#F8FAFC]',
    sublabel: 'text-[#CBD5E1]',
    divider: 'border-[#546072]',
    isDark: true,
  },
  'universal-silver': {
    body: 'bg-[#D9DFE6] border-[#9AA5B4] shadow-[0_18px_40px_-20px_rgba(15,23,42,0.34)]',
    bezel: 'bg-[#BFC8D4] border-[#95A1B1]',
    btn: 'bg-[#F4F6F9] border-[#9CA7B6] text-[#111827] hover:bg-white',
    btnActive: 'bg-[#1D4ED8] border-[#1E40AF] text-white',
    label: 'text-[#0F172A]',
    sublabel: 'text-[#334155]',
    divider: 'border-[#BCC5D1]',
    isDark: false,
  },
};

const LCD_STYLES: Record<LcdTheme, { bg: string; ink: string; muted: string; border: string; barFill: string }> = {
  'slate-blue': {
    bg: 'bg-[#C8D8DF]',
    ink: 'text-[#0F2430]',
    muted: 'text-[#365161]',
    border: 'border-[#96AEBA]',
    barFill: 'bg-[#0F2430]',
  },
  'lime-lcd': {
    bg: 'bg-[#CDD7B7]',
    ink: 'text-[#1D2812]',
    muted: 'text-[#445435]',
    border: 'border-[#9BA882]',
    barFill: 'bg-[#1D2812]',
  },
  'sky-blue': {
    bg: 'bg-[#C3DCF0]',
    ink: 'text-[#0B253B]',
    muted: 'text-[#325777]',
    border: 'border-[#8EB2CF]',
    barFill: 'bg-[#0B253B]',
  },
  sage: {
    bg: 'bg-[#C8D6CD]',
    ink: 'text-[#13291E]',
    muted: 'text-[#3B5949]',
    border: 'border-[#97AE9F]',
    barFill: 'bg-[#13291E]',
  },
  amber: {
    bg: 'bg-[#E5D3AD]',
    ink: 'text-[#2E210C]',
    muted: 'text-[#5C4620]',
    border: 'border-[#BDAA81]',
    barFill: 'bg-[#2E210C]',
  },
  'oled-amber': {
    bg: 'bg-[#111317]',
    ink: 'text-[#FBBF24]',
    muted: 'text-[#B59B5C]',
    border: 'border-[#333A46]',
    barFill: 'bg-[#FBBF24]',
  },
  'oled-white': {
    bg: 'bg-[#0F1217]',
    ink: 'text-[#F8FAFC]',
    muted: 'text-[#94A3B8]',
    border: 'border-[#323A46]',
    barFill: 'bg-[#F8FAFC]',
  },
  'ice-gray': {
    bg: 'bg-[#CFD6DE]',
    ink: 'text-[#111827]',
    muted: 'text-[#475569]',
    border: 'border-[#9BA6B4]',
    barFill: 'bg-[#111827]',
  },
};

function ModeIcon({ mode, className }: { mode: AcMode; className?: string }) {
  switch (mode) {
    case 'cool':
      return <Snowflake className={className} />;
    case 'dry':
      return <Droplets className={className} />;
    case 'fan':
      return <Fan className={className} />;
    case 'heat':
      return <Flame className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}

export function PhysicalRemote({
  profile,
  state,
  irPulseId,
  soundEnabled,
  onToggleSound,
  onPower,
  onTempChange,
  onCycleMode,
  onSelectMode,
  onCycleFan,
  onCycleSwing,
  onAdjustTimer,
  onToggleSleep,
  onToggleDisplayLight,
  onToggleFeature,
  onUniversalCodeStep,
}: PhysicalRemoteProps) {
  const shell = SHELL_STYLES[profile.shellTheme];
  const lcd = LCD_STYLES[profile.lcdTheme];
  const fanMeta = FAN_LABELS[state.fan];
  const swingMeta = SWING_LABELS[state.swing];
  const isOled = profile.lcdTheme === 'oled-amber' || profile.lcdTheme === 'oled-white';
  const tempDisplay = formatTemp(state.temp, profile.hasHalfDegree);

  return (
    <section
      aria-label={`Remot fisik ${profile.brand} ${profile.model}`}
      className="flex flex-col items-center gap-3"
    >
      {/* Sound toggle row directly above the handset */}
      <div className="w-full max-w-[336px] flex items-center justify-between px-1">
        <div className="text-xs text-[#526071] truncate">
          <span className="font-medium text-[#111827]">{profile.remoteCode}</span>
          <span aria-hidden="true" className="mx-1.5">·</span>
          <span>{profile.protocolName}</span>
        </div>
        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Matikan bunyi bip remot' : 'Nyalakan bunyi bip remot'}
          aria-pressed={soundEnabled}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#334155] hover:bg-white border border-transparent hover:border-[#D8DDE4] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          <span>{soundEnabled ? 'Suara Aktif' : 'Senyap'}</span>
        </button>
      </div>

      {/* Physical Remote Handset */}
      <div
        data-testid="physical-remote"
        className={`w-full max-w-[336px] rounded-[30px] border p-4 flex flex-col gap-3 transition-colors duration-200 ${shell.body}`}
      >
        {/* Top IR Blaster Lens */}
        <div className="flex flex-col items-center gap-1.5 -mt-0.5">
          <div className="relative flex items-center justify-center w-14 h-2.5 rounded-full bg-[#111318] border border-black/30">
            <span
              key={irPulseId}
              aria-hidden="true"
              className={`w-2 h-2 rounded-full bg-[#EF4444] ${irPulseId > 0 ? 'ir-led-flash' : 'opacity-0'}`}
            />
          </div>
          <div className="w-full flex items-baseline justify-between px-1">
            <span className={`text-sm font-bold tracking-tight ${shell.label}`}>
              {profile.brand}
            </span>
            <span className={`text-[11px] font-mono ${shell.sublabel}`}>
              {profile.category}
            </span>
          </div>
        </div>

        {/* Recessed Hardware LCD Display */}
        <div className={`rounded-2xl border p-1.5 ${shell.bezel}`}>
          <div
            data-testid="remote-lcd"
            className={`rounded-xl border px-3.5 py-2.5 min-h-[118px] flex flex-col justify-between transition-opacity duration-200 ${lcd.bg} ${lcd.border} ${
              !state.power ? 'opacity-65' : 'opacity-100'
            }`}
          >
            {/* Top LCD Status Bar */}
            <div className={`flex items-center justify-between text-[10px] font-mono font-semibold ${lcd.muted}`}>
              <span className="inline-flex items-center gap-1">
                <ModeIcon mode={state.mode} className="w-3 h-3" />
                {state.power ? state.mode.toUpperCase() : 'STANDBY'}
              </span>
              <span className="tabular-nums">
                {profile.isUniversal ? `CODE ${state.universalCode}` : `${profile.carrierKhz}kHz IR`}
              </span>
            </div>

            {/* Center LCD Main Temp Readout */}
            <div className="flex items-end justify-between gap-2 my-1">
              {state.power ? (
                <div className={`flex items-baseline gap-0.5 leading-none ${lcd.ink}`}>
                  <span
                    data-testid="remote-lcd-temp"
                    className="font-mono font-bold tabular-nums tracking-tight text-[48px]"
                  >
                    {tempDisplay}
                  </span>
                  <span className="font-mono text-lg font-semibold mb-1.5">°C</span>
                </div>
              ) : (
                <div className={`font-mono font-semibold text-2xl tracking-wider py-2 ${lcd.muted}`}>
                  --.- °C
                </div>
              )}

              {/* Fan Bar Indicator */}
              <div className="flex flex-col items-end gap-1 pb-1">
                <div className="flex items-end gap-[3px] h-6" aria-hidden="true">
                  {[1, 2, 3, 4, 5].map((level) => {
                    const filled = state.power && level <= fanMeta.bars;
                    return (
                      <span
                        key={level}
                        style={{ height: `${level * 4 + 4}px` }}
                        className={`w-[5px] rounded-[1px] transition-opacity ${lcd.barFill} ${
                          filled ? 'opacity-95' : 'opacity-20'
                        }`}
                      />
                    );
                  })}
                </div>
                <span className={`font-mono text-[10px] font-semibold ${lcd.muted}`}>
                  FAN {state.power ? fanMeta.shortLabel : 'OFF'}
                </span>
              </div>
            </div>

            {/* Bottom LCD Indicators */}
            <div className={`flex items-center justify-between gap-2 text-[10px] font-mono font-semibold border-t pt-1.5 ${
              isOled ? 'border-white/15' : 'border-black/15'
            } ${lcd.ink}`}>
              <span>{state.power ? swingMeta.shortLabel : 'MATI'}</span>
              <span>{state.sleep && state.power ? 'SLEEP' : state.timerHours > 0 ? `TMR ${state.timerHours}J` : 'TMR --'}</span>
              <span className="truncate max-w-[96px]">
                {state.power && state.activeFeatures.length > 0
                  ? state.activeFeatures
                      .map((fid) => profile.features.find((f) => f.id === fid)?.shortLabel)
                      .filter(Boolean)
                      .join('·')
                  : 'NORMAL'}
              </span>
            </div>
          </div>
        </div>

        {/* Universal Code Selector Row (only for K-1028E Universal remote) */}
        {profile.isUniversal && (
          <div className={`rounded-xl border px-3 py-2 flex items-center justify-between gap-2 ${shell.divider} ${shell.btn}`}>
            <div>
              <span className="block text-[10px] font-medium uppercase tracking-wide opacity-70">
                Kode Merek
              </span>
              <span className="font-mono text-sm font-bold tabular-nums">{state.universalCode}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onUniversalCodeStep(-1)}
                aria-label="Kurangi kode universal"
                className="w-9 h-9 rounded-lg border border-[#CBD5E1] bg-white text-[#111827] hover:bg-[#F1F5F9] flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onUniversalCodeStep(1)}
                aria-label="Tambah kode universal"
                className="w-9 h-9 rounded-lg border border-[#CBD5E1] bg-white text-[#111827] hover:bg-[#F1F5F9] flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Primary Power + Temperature Rocker */}
        <div className="grid grid-cols-2 gap-2.5 items-stretch">
          <button
            type="button"
            onClick={onPower}
            aria-label={state.power ? 'Matikan AC' : 'Nyalakan AC'}
            aria-pressed={state.power}
            className={`min-h-[80px] rounded-2xl border font-semibold text-xs flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-[0.96] ${
              state.power
                ? 'bg-[#DC2626] border-[#B91C1C] text-white hover:bg-[#B91C1C]'
                : shell.btn
            }`}
          >
            <Power className="w-5 h-5" />
            <span>{state.power ? 'ON / OFF' : 'NYALAKAN'}</span>
          </button>

          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => onTempChange(1)}
              disabled={!state.power || state.temp >= profile.maxTemp}
              aria-label="Naikkan suhu"
              className={`min-h-[40px] flex-1 rounded-xl border font-semibold text-xs flex items-center justify-center gap-1 cursor-pointer transition-all active:scale-[0.96] disabled:opacity-45 disabled:cursor-not-allowed ${shell.btn}`}
            >
              <ChevronUp className="w-4 h-4" />
              <span className="font-mono">TEMP</span>
            </button>
            <button
              type="button"
              onClick={() => onTempChange(-1)}
              disabled={!state.power || state.temp <= profile.minTemp}
              aria-label="Turunkan suhu"
              className={`min-h-[40px] flex-1 rounded-xl border font-semibold text-xs flex items-center justify-center gap-1 cursor-pointer transition-all active:scale-[0.96] disabled:opacity-45 disabled:cursor-not-allowed ${shell.btn}`}
            >
              <ChevronDown className="w-4 h-4" />
              <span className="font-mono">TEMP</span>
            </button>
          </div>
        </div>

        {/* Core Control Buttons: Mode / Fan / Swing */}
        <div className={`grid grid-cols-3 gap-2 pt-2.5 border-t ${shell.divider}`}>
          <button
            type="button"
            onClick={onCycleMode}
            disabled={!state.power}
            aria-label="Ganti mode AC"
            className={`min-h-[48px] rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer transition-all active:scale-[0.96] disabled:opacity-45 disabled:cursor-not-allowed ${shell.btn}`}
          >
            <ModeIcon mode={state.mode} className="w-4 h-4" />
            <span>Mode</span>
          </button>

          <button
            type="button"
            onClick={onCycleFan}
            disabled={!state.power}
            aria-label="Ganti kecepatan kipas"
            className={`min-h-[48px] rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer transition-all active:scale-[0.96] disabled:opacity-45 disabled:cursor-not-allowed ${shell.btn}`}
          >
            <Wind className="w-4 h-4" />
            <span>Kipas</span>
          </button>

          <button
            type="button"
            onClick={onCycleSwing}
            disabled={!state.power}
            aria-label="Ganti arah swing"
            className={`min-h-[48px] rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer transition-all active:scale-[0.96] disabled:opacity-45 disabled:cursor-not-allowed ${
              state.power && state.swing !== 'off' ? shell.btnActive : shell.btn
            }`}
          >
            <MoveVertical className="w-4 h-4" />
            <span>Swing</span>
          </button>
        </div>

        {/* Direct Mode Strip */}
        <div className="flex items-center gap-1.5" role="group" aria-label="Pilih mode langsung">
          {profile.modes.map((mode) => {
            const active = state.power && state.mode === mode;
            return (
              <button
                key={mode}
                type="button"
                disabled={!state.power}
                onClick={() => onSelectMode(mode)}
                aria-label={`Pilih mode ${mode}`}
                aria-pressed={active}
                className={`flex-1 h-9 rounded-lg border text-[11px] font-mono font-semibold uppercase cursor-pointer transition-all active:scale-[0.96] disabled:opacity-40 disabled:cursor-not-allowed ${
                  active ? shell.btnActive : shell.btn
                }`}
              >
                {mode === 'cool' ? 'Cool' : mode === 'dry' ? 'Dry' : mode === 'fan' ? 'Fan' : mode === 'auto' ? 'Auto' : 'Heat'}
              </button>
            );
          })}
        </div>

        {/* Brand-Specific Special Features */}
        <div className={`pt-3 border-t ${shell.divider} flex flex-col gap-2`}>
          <span className={`text-[11px] font-medium ${shell.sublabel}`}>
            Fitur Khusus {profile.brand}
          </span>
          <div className={`grid gap-2 ${profile.features.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
            {profile.features.map((feature) => {
              const active = state.power && state.activeFeatures.includes(feature.id);
              return (
                <button
                  key={feature.id}
                  type="button"
                  disabled={!state.power}
                  title={feature.description}
                  aria-label={`Fitur ${feature.label}`}
                  aria-pressed={active}
                  onClick={() => onToggleFeature(feature.id)}
                  className={`min-h-[46px] px-2 rounded-xl border text-[11px] font-semibold leading-tight text-center cursor-pointer transition-all active:scale-[0.96] disabled:opacity-40 disabled:cursor-not-allowed ${
                    active ? shell.btnActive : shell.btn
                  }`}
                >
                  {feature.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Secondary Utility Row: Timer, Sleep, Lampu Display */}
        <div className={`pt-3 border-t ${shell.divider} grid grid-cols-3 gap-2`}>
          <button
            type="button"
            disabled={!state.power}
            onClick={() => onAdjustTimer(state.timerHours >= 6 ? -state.timerHours : 1)}
            aria-label="Atur timer mati otomatis"
            className={`min-h-[46px] rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer transition-all active:scale-[0.96] disabled:opacity-40 disabled:cursor-not-allowed ${
              state.power && state.timerHours > 0 ? shell.btnActive : shell.btn
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span className="tabular-nums">{state.timerHours > 0 ? `${state.timerHours} jam` : 'Timer'}</span>
          </button>

          <button
            type="button"
            disabled={!state.power || state.mode === 'fan'}
            onClick={onToggleSleep}
            aria-label="Mode tidur (Sleep)"
            aria-pressed={state.sleep}
            className={`min-h-[46px] rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer transition-all active:scale-[0.96] disabled:opacity-40 disabled:cursor-not-allowed ${
              state.power && state.sleep ? shell.btnActive : shell.btn
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            <span>Sleep</span>
          </button>

          <button
            type="button"
            onClick={onToggleDisplayLight}
            aria-label="Nyalakan atau matikan lampu layar unit AC"
            aria-pressed={state.displayLight}
            className={`min-h-[46px] rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer transition-all active:scale-[0.96] ${
              state.displayLight ? shell.btnActive : shell.btn
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Layar AC</span>
          </button>
        </div>

        {/* Bottom Branding Stamp */}
        <p className={`text-center text-[11px] font-mono tabular-nums ${shell.sublabel}`}>
          {profile.model} · {profile.btu}
        </p>
      </div>
    </section>
  );
}
