import { useEffect, useMemo, useState } from 'react';
import { AC_PROFILES, UNIVERSAL_CODES, createSeedPresets, getProfileById } from './data/remotes';
import type { AcMode, AcState, AppView, CommandLogEntry, RoomPreset, UniversalCodeEntry } from './types/ac';
import {
  adjustTemp,
  adjustTimer,
  createDefaultState,
  cycleFanSpeed,
  cycleMode,
  cycleSwing,
  sanitizeStateForProfile,
  setMode,
  stepRoomTemperature,
  toggleFeature,
} from './utils/acState';
import { encodeIrFrame, getCommandSummary } from './utils/irProtocol';
import { getIrHardwareStatus, transmitIrSignal, type IrHardwareStatus } from './utils/irHardware';
import { playAcBeep } from './utils/audio';
import { AcBrandSidebar } from './components/AcBrandSidebar';
import { PhysicalRemote } from './components/PhysicalRemote';
import { VirtualAcUnit } from './components/VirtualAcUnit';
import { IrSignalPanel } from './components/IrSignalPanel';
import { UniversalCodesView } from './components/UniversalCodesView';
import { RoomsView } from './components/RoomsView';
import { SaveRoomModal } from './components/SaveRoomModal';

const STORAGE_PRESETS_KEY = 'remotac_presets_v1';
const STORAGE_ACTIVE_PROFILE_KEY = 'remotac_active_profile_v1';

function loadSavedPresets(): RoomPreset[] {
  try {
    const raw = localStorage.getItem(STORAGE_PRESETS_KEY);
    if (!raw) return createSeedPresets();
    const parsed = JSON.parse(raw) as RoomPreset[];
    return Array.isArray(parsed) ? parsed : createSeedPresets();
  } catch {
    return createSeedPresets();
  }
}

function loadSavedProfileId(): string {
  try {
    const saved = localStorage.getItem(STORAGE_ACTIVE_PROFILE_KEY);
    if (saved && AC_PROFILES.some((item) => item.id === saved)) {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return AC_PROFILES[0].id;
}

function formatNowTime(): string {
  const now = new Date();
  return now.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export default function App() {
  const [view, setView] = useState<AppView>('remote');
  const [selectedProfileId, setSelectedProfileId] = useState<string>(() => loadSavedProfileId());
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Semua');
  const [stateByProfile, setStateByProfile] = useState<Record<string, AcState>>(() => {
    const initial: Record<string, AcState> = {};
    for (const profile of AC_PROFILES) {
      initial[profile.id] = createDefaultState(profile);
    }
    return initial;
  });
  const [roomTemp, setRoomTemp] = useState<number>(28.4);
  const [irPulseId, setIrPulseId] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [logs, setLogs] = useState<CommandLogEntry[]>([]);
  const [presets, setPresets] = useState<RoomPreset[]>(() => loadSavedPresets());
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);
  const [hardwareStatus, setHardwareStatus] = useState<IrHardwareStatus>({
    mode: 'simulation',
    label: 'Mode Simulasi Browser',
    canTransmit: false,
  });
  const [lastTransmitMessage, setLastTransmitMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void getIrHardwareStatus().then((status) => {
      if (active) setHardwareStatus(status);
    });
    return () => {
      active = false;
    };
  }, []);

  const profile = useMemo(() => getProfileById(selectedProfileId), [selectedProfileId]);
  const acState = stateByProfile[profile.id] ?? createDefaultState(profile);
  const irFrame = useMemo(() => encodeIrFrame(profile, acState), [profile, acState]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PRESETS_KEY, JSON.stringify(presets));
    } catch {
      // ignore storage errors
    }
  }, [presets]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ACTIVE_PROFILE_KEY, selectedProfileId);
    } catch {
      // ignore storage errors
    }
  }, [selectedProfileId]);

  // Simulate ambient room temperature gently approaching AC target temperature
  useEffect(() => {
    const timer = window.setInterval(() => {
      setRoomTemp((prev) => stepRoomTemperature(prev, acState));
    }, 2400);
    return () => window.clearInterval(timer);
  }, [acState]);

  useEffect(() => {
    if (!feedbackNotice) return;
    const timeout = window.setTimeout(() => setFeedbackNotice(null), 3200);
    return () => window.clearTimeout(timeout);
  }, [feedbackNotice]);

  const commitState = (
    targetProfileId: string,
    nextState: AcState,
    actionLabel: string,
    beepType: 'click' | 'power-on' | 'power-off' = 'click',
  ) => {
    const targetProfile = getProfileById(targetProfileId);
    const sanitized = sanitizeStateForProfile(nextState, targetProfile);
    setStateByProfile((prev) => ({
      ...prev,
      [targetProfileId]: sanitized,
    }));
    setIrPulseId((id) => id + 1);
    playAcBeep(beepType, soundEnabled);

    const frame = encodeIrFrame(targetProfile, sanitized);
    void transmitIrSignal(frame).then((res) => {
      setLastTransmitMessage(res.message);
    });
    const entry: CommandLogEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: formatNowTime(),
      profileId: targetProfile.id,
      brand: targetProfile.brand,
      model: targetProfile.model,
      action: actionLabel,
      summary: getCommandSummary(targetProfile, sanitized),
      hex: frame.hex,
    };
    setLogs((prev) => [entry, ...prev].slice(0, 20));
  };

  const handleSelectProfile = (nextId: string) => {
    setSelectedProfileId(nextId);
    setIrPulseId((id) => id + 1);
  };

  const handlePower = () => {
    const nextPower = !acState.power;
    commitState(
      profile.id,
      { ...acState, power: nextPower },
      nextPower ? 'Power ON' : 'Power OFF',
      nextPower ? 'power-on' : 'power-off',
    );
  };

  const handleTempChange = (deltaSteps: number) => {
    commitState(profile.id, adjustTemp(acState, profile, deltaSteps), deltaSteps > 0 ? 'Suhu Naik' : 'Suhu Turun');
  };

  const handleCycleMode = () => {
    commitState(profile.id, cycleMode(acState, profile), 'Ganti Mode');
  };

  const handleSelectMode = (mode: AcMode) => {
    commitState(profile.id, setMode(acState, profile, mode), `Mode ${mode.toUpperCase()}`);
  };

  const handleCycleFan = () => {
    commitState(profile.id, cycleFanSpeed(acState, profile), 'Ganti Kipas');
  };

  const handleCycleSwing = () => {
    commitState(profile.id, cycleSwing(acState, profile), 'Ganti Swing');
  };

  const handleAdjustTimer = (deltaHours: number) => {
    commitState(profile.id, adjustTimer(acState, deltaHours), 'Atur Timer');
  };

  const handleToggleSleep = () => {
    commitState(profile.id, { ...acState, sleep: !acState.sleep }, 'Mode Sleep');
  };

  const handleToggleDisplayLight = () => {
    commitState(profile.id, { ...acState, displayLight: !acState.displayLight }, 'Lampu Layar AC');
  };

  const handleToggleFeature = (featureId: string) => {
    const feature = profile.features.find((item) => item.id === featureId);
    commitState(profile.id, toggleFeature(acState, profile, featureId), feature?.label ?? 'Fitur');
  };

  const handleUniversalCodeStep = (delta: number) => {
    const current = parseInt(acState.universalCode, 10) || 0;
    const next = ((current + delta) % 1000 + 1000) % 1000;
    const formatted = String(next).padStart(3, '0');
    commitState(profile.id, { ...acState, universalCode: formatted }, `Kode ${formatted}`);
  };

  const handleApplyUniversalCode = (entry: UniversalCodeEntry, code: string) => {
    const targetId = entry.primaryProfileId || 'universal-window';
    const targetProfile = getProfileById(targetId);
    const existing = stateByProfile[targetId] ?? createDefaultState(targetProfile);
    setSelectedProfileId(targetId);
    setView('remote');
    commitState(
      targetId,
      { ...existing, power: true, universalCode: code },
      `Kode ${code}`,
      'power-on',
    );
    setFeedbackNotice(`Kode ${code} diterapkan untuk ${entry.brand} (${targetProfile.model}).`);
  };

  const handleSavePreset = (name: string, roomLabel: string) => {
    const newPreset: RoomPreset = {
      id: `preset-${Date.now()}`,
      name,
      roomLabel,
      profileId: profile.id,
      state: { ...acState, activeFeatures: [...acState.activeFeatures] },
      savedAt: formatNowTime(),
    };
    setPresets((prev) => [newPreset, ...prev]);
    setFeedbackNotice(`Preset "${name}" tersimpan untuk ${roomLabel}.`);
  };

  const handleLoadPreset = (preset: RoomPreset) => {
    const targetProfile = getProfileById(preset.profileId);
    setSelectedProfileId(targetProfile.id);
    setView('remote');
    commitState(targetProfile.id, preset.state, `Muat Preset ${preset.name}`, 'power-on');
    setFeedbackNotice(`Preset "${preset.name}" dimuat ke remot ${targetProfile.brand}.`);
  };

  const handleDeletePreset = (presetId: string) => {
    setPresets((prev) => prev.filter((item) => item.id !== presetId));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F2F4F7] text-[#111827]">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#D8DDE4]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setView('remote')}
            className="text-lg font-bold tracking-tight text-[#111827] whitespace-nowrap shrink-0 cursor-pointer"
          >
            RemotAC
          </button>

          {/* Zone 2: Clean single-line navigation links */}
          <nav aria-label="Navigasi utama" className="flex items-center gap-3.5 sm:gap-6">
            <button
              type="button"
              onClick={() => setView('remote')}
              aria-current={view === 'remote' ? 'page' : undefined}
              className={`text-[13px] sm:text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                view === 'remote'
                  ? 'border-[#1D4ED8] text-[#111827]'
                  : 'border-transparent text-[#526071] hover:text-[#111827]'
              }`}
            >
              Remot
            </button>
            <button
              type="button"
              onClick={() => setView('codes')}
              aria-current={view === 'codes' ? 'page' : undefined}
              className={`text-[13px] sm:text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                view === 'codes'
                  ? 'border-[#1D4ED8] text-[#111827]'
                  : 'border-transparent text-[#526071] hover:text-[#111827]'
              }`}
            >
              Kode Universal
            </button>
            <button
              type="button"
              onClick={() => setView('rooms')}
              aria-current={view === 'rooms' ? 'page' : undefined}
              className={`text-[13px] sm:text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                view === 'rooms'
                  ? 'border-[#1D4ED8] text-[#111827]'
                  : 'border-transparent text-[#526071] hover:text-[#111827]'
              }`}
            >
              Ruangan
            </button>
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="shrink-0 hidden sm:block">
            <button
              type="button"
              onClick={() => setSaveModalOpen(true)}
              className="px-4 py-2 rounded-lg bg-[#1D4ED8] text-white text-xs sm:text-sm font-medium hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Simpan Ruangan
            </button>
          </div>
        </div>
      </header>

      {/* Action feedback notice */}
      {feedbackNotice && (
        <div
          role="status"
          className="bg-[#EFF6FF] border-b border-[#BFDBFE] px-4 py-2 text-center text-xs font-medium text-[#1E3A8A]"
        >
          {feedbackNotice}
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">
        {view === 'remote' && (
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 flex flex-col gap-5">
            {/* Compact Desktop Intro Row */}
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111827]">
                  Kontroler Remot AC Multi-Merek
                </h1>
                <p className="text-xs sm:text-sm text-[#526071] mt-0.5">
                  {AC_PROFILES.length} tipe remot fisik · Split Inverter, Cassette 4-Way, Portable, dan Window Universal
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSaveModalOpen(true)}
                className="sm:hidden px-3.5 py-2 rounded-lg bg-[#1D4ED8] text-white text-xs font-medium hover:bg-[#1E40AF] whitespace-nowrap cursor-pointer"
              >
                Simpan Ruangan
              </button>
            </div>

            {/* 3-Column Workbench */}
            <div className="grid grid-cols-1 lg:grid-cols-[276px_360px_minmax(0,1fr)] gap-6 items-start">
              <AcBrandSidebar
                profiles={AC_PROFILES}
                selectedId={profile.id}
                query={searchQuery}
                category={categoryFilter}
                onQueryChange={setSearchQuery}
                onCategoryChange={setCategoryFilter}
                onSelectProfile={handleSelectProfile}
              />

              <PhysicalRemote
                profile={profile}
                state={acState}
                irPulseId={irPulseId}
                soundEnabled={soundEnabled}
                onToggleSound={() => setSoundEnabled((prev) => !prev)}
                onPower={handlePower}
                onTempChange={handleTempChange}
                onCycleMode={handleCycleMode}
                onSelectMode={handleSelectMode}
                onCycleFan={handleCycleFan}
                onCycleSwing={handleCycleSwing}
                onAdjustTimer={handleAdjustTimer}
                onToggleSleep={handleToggleSleep}
                onToggleDisplayLight={handleToggleDisplayLight}
                onToggleFeature={handleToggleFeature}
                onUniversalCodeStep={handleUniversalCodeStep}
              />

              <div className="flex flex-col gap-5 min-w-0">
                <VirtualAcUnit profile={profile} state={acState} roomTemp={roomTemp} />
                <IrSignalPanel
                  frame={irFrame}
                  logs={logs}
                  hardwareStatus={hardwareStatus}
                  lastTransmitMessage={lastTransmitMessage}
                  onClearLogs={() => setLogs([])}
                />
              </div>
            </div>
          </div>
        )}

        {view === 'codes' && (
          <UniversalCodesView
            entries={UNIVERSAL_CODES}
            activeUniversalCode={acState.universalCode}
            onApplyCode={handleApplyUniversalCode}
          />
        )}

        {view === 'rooms' && (
          <RoomsView
            presets={presets}
            onLoadPreset={handleLoadPreset}
            onDeletePreset={handleDeletePreset}
            onOpenSaveModal={() => setSaveModalOpen(true)}
          />
        )}
      </main>

      <footer className="border-t border-[#D8DDE4] bg-white mt-8">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#526071]">
          <span>RemotAC · Simulator remot AC universal berbasis web</span>
          <span>Catatan: Browser tidak memiliki pemancar inframerah fisik; kode IR disimulasikan secara langsung.</span>
        </div>
      </footer>

      <SaveRoomModal
        open={saveModalOpen}
        profile={profile}
        state={acState}
        onClose={() => setSaveModalOpen(false)}
        onSave={handleSavePreset}
      />
    </div>
  );
}
