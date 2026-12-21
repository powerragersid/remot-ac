import type { AcMode, AcRemoteProfile, AcState, FanSpeed, SwingMode, UniversalCodeEntry } from '../types/ac';

export interface ModeMeta {
  label: string;
  shortLabel: string;
  description: string;
  airflowColor: string;
  accentText: string;
  badgeSurface: string;
}

export const MODE_META: Record<AcMode, ModeMeta> = {
  cool: {
    label: 'Dingin (Cool)',
    shortLabel: 'COOL',
    description: 'Menurunkan suhu ruangan sesuai target',
    airflowColor: '#2563EB',
    accentText: 'text-[#1D4ED8]',
    badgeSurface: 'bg-[#EFF6FF]',
  },
  dry: {
    label: 'Kering (Dry)',
    shortLabel: 'DRY',
    description: 'Mengurangi kelembapan udara ruangan',
    airflowColor: '#0D9488',
    accentText: 'text-[#0F766E]',
    badgeSurface: 'bg-[#F0FDFA]',
  },
  fan: {
    label: 'Kipas (Fan)',
    shortLabel: 'FAN',
    description: 'Sirkulasi udara tanpa kompresor pendingin',
    airflowColor: '#64748B',
    accentText: 'text-[#334155]',
    badgeSurface: 'bg-[#F1F5F9]',
  },
  auto: {
    label: 'Otomatis (Auto)',
    shortLabel: 'AUTO',
    description: 'Menyesuaikan mode & kipas secara otomatis',
    airflowColor: '#4F46E5',
    accentText: 'text-[#4338CA]',
    badgeSurface: 'bg-[#EEF2FF]',
  },
  heat: {
    label: 'Panas (Heat)',
    shortLabel: 'HEAT',
    description: 'Menghangatkan suhu ruangan',
    airflowColor: '#D97706',
    accentText: 'text-[#B45309]',
    badgeSurface: 'bg-[#FFFBEB]',
  },
};

export const FAN_LABELS: Record<FanSpeed, { label: string; shortLabel: string; bars: number; durationSec: number }> = {
  auto: { label: 'Otomatis', shortLabel: 'AUTO', bars: 3, durationSec: 2.0 },
  quiet: { label: 'Senyap', shortLabel: 'QUIET', bars: 1, durationSec: 3.1 },
  low: { label: 'Rendah', shortLabel: 'LOW', bars: 2, durationSec: 2.5 },
  med: { label: 'Sedang', shortLabel: 'MED', bars: 3, durationSec: 1.9 },
  high: { label: 'Tinggi', shortLabel: 'HIGH', bars: 4, durationSec: 1.35 },
  turbo: { label: 'Turbo', shortLabel: 'TURBO', bars: 5, durationSec: 0.95 },
};

export const SWING_LABELS: Record<SwingMode, { label: string; shortLabel: string }> = {
  off: { label: 'Diam', shortLabel: 'OFF' },
  vertical: { label: 'Vertikal', shortLabel: 'V-SWG' },
  horizontal: { label: 'Horizontal', shortLabel: 'H-SWG' },
  both: { label: '3D Auto', shortLabel: '3D-SWG' },
};

export function createDefaultState(profile: AcRemoteProfile): AcState {
  return {
    power: true,
    temp: clampTemp(profile.defaultTemp, profile),
    mode: profile.modes.includes('cool') ? 'cool' : profile.modes[0],
    fan: profile.fanSpeeds.includes('auto') ? 'auto' : profile.fanSpeeds[0],
    swing: profile.swingOptions.includes('vertical') ? 'vertical' : profile.swingOptions[0],
    timerHours: 0,
    sleep: false,
    activeFeatures: [],
    displayLight: true,
    universalCode: profile.isUniversal ? '740' : '000',
  };
}

export function clampTemp(value: number, profile: AcRemoteProfile): number {
  const clamped = Math.min(profile.maxTemp, Math.max(profile.minTemp, value));
  if (profile.tempStep === 0.5) {
    return Math.round(clamped * 2) / 2;
  }
  return Math.round(clamped);
}

export function formatTemp(value: number, hasHalfDegree = false): string {
  if (hasHalfDegree || !Number.isInteger(value)) {
    return value.toFixed(1);
  }
  return String(Math.round(value));
}

export function adjustTemp(state: AcState, profile: AcRemoteProfile, deltaSteps: number): AcState {
  const next = clampTemp(state.temp + deltaSteps * profile.tempStep, profile);
  return { ...state, temp: next };
}

export function cycleMode(state: AcState, profile: AcRemoteProfile): AcState {
  const idx = profile.modes.indexOf(state.mode);
  const nextMode = profile.modes[(idx + 1) % profile.modes.length];
  return {
    ...state,
    mode: nextMode,
    // Sleep makes sense mostly on cool/heat/auto
    sleep: nextMode === 'fan' ? false : state.sleep,
  };
}

export function setMode(state: AcState, profile: AcRemoteProfile, mode: AcMode): AcState {
  if (!profile.modes.includes(mode)) return state;
  return {
    ...state,
    mode,
    sleep: mode === 'fan' ? false : state.sleep,
  };
}

export function cycleFanSpeed(state: AcState, profile: AcRemoteProfile): AcState {
  const idx = profile.fanSpeeds.indexOf(state.fan);
  const nextFan = profile.fanSpeeds[(idx + 1) % profile.fanSpeeds.length];
  return { ...state, fan: nextFan };
}

export function cycleSwing(state: AcState, profile: AcRemoteProfile): AcState {
  const idx = profile.swingOptions.indexOf(state.swing);
  const nextSwing = profile.swingOptions[(idx + 1) % profile.swingOptions.length];
  return { ...state, swing: nextSwing };
}

export function adjustTimer(state: AcState, deltaHours: number): AcState {
  const next = Math.max(0, Math.min(12, Math.round((state.timerHours + deltaHours) * 2) / 2));
  return { ...state, timerHours: next };
}

export function toggleFeature(state: AcState, profile: AcRemoteProfile, featureId: string): AcState {
  const feature = profile.features.find((item) => item.id === featureId);
  if (!feature) return state;

  const isActive = state.activeFeatures.includes(featureId);
  if (isActive) {
    return {
      ...state,
      activeFeatures: state.activeFeatures.filter((id) => id !== featureId),
    };
  }

  const excluded = new Set(feature.exclusiveWith ?? []);
  const filtered = state.activeFeatures.filter((id) => !excluded.has(id));

  let nextTemp = state.temp;
  let nextMode = state.mode;
  let nextFan = state.fan;

  // Universal K-1028E shortcut behavior
  if (featureId === 'fast-c') {
    nextMode = 'cool';
    nextTemp = clampTemp(21, profile);
    nextFan = profile.fanSpeeds.includes('high') ? 'high' : state.fan;
  } else if (featureId === 'fast-h' && profile.modes.includes('heat')) {
    nextMode = 'heat';
    nextTemp = clampTemp(28, profile);
    nextFan = profile.fanSpeeds.includes('high') ? 'high' : state.fan;
  }

  return {
    ...state,
    mode: nextMode,
    temp: nextTemp,
    fan: nextFan,
    activeFeatures: [...filtered, featureId],
  };
}

export function sanitizeStateForProfile(state: AcState, profile: AcRemoteProfile): AcState {
  const validFeatureIds = new Set(profile.features.map((item) => item.id));
  return {
    ...state,
    temp: clampTemp(state.temp, profile),
    mode: profile.modes.includes(state.mode) ? state.mode : profile.modes[0],
    fan: profile.fanSpeeds.includes(state.fan) ? state.fan : profile.fanSpeeds[0],
    swing: profile.swingOptions.includes(state.swing) ? state.swing : profile.swingOptions[0],
    activeFeatures: state.activeFeatures.filter((id) => validFeatureIds.has(id)),
    universalCode: state.universalCode || (profile.isUniversal ? '740' : '000'),
  };
}

export function estimatePowerWatts(state: AcState, profile: AcRemoteProfile): number {
  if (!state.power) {
    return 2; // standby electronics
  }

  if (state.mode === 'fan') {
    const fanRatio =
      state.fan === 'quiet' ? 0.06 : state.fan === 'low' ? 0.08 : state.fan === 'med' ? 0.11 : 0.14;
    return Math.round(profile.baseWattage * fanRatio);
  }

  let factor = 0.72;
  if (state.mode === 'dry') factor = 0.52;
  if (state.mode === 'auto') factor = 0.65;
  if (state.mode === 'heat') factor = 0.92;

  if (state.mode === 'cool' || state.mode === 'auto') {
    // Lower target temperature increases compressor workload
    const tempDelta = 26 - state.temp;
    factor += tempDelta * 0.045;
  } else if (state.mode === 'heat') {
    const tempDelta = state.temp - 22;
    factor += tempDelta * 0.04;
  }

  if (state.fan === 'quiet') factor -= 0.08;
  if (state.fan === 'high') factor += 0.08;
  if (state.fan === 'turbo') factor += 0.16;
  if (state.sleep) factor -= 0.1;

  for (const id of state.activeFeatures) {
    const meta = profile.features.find((item) => item.id === id);
    if (meta?.powerFactor) {
      factor += meta.powerFactor;
    }
  }

  const clampedFactor = Math.max(0.18, Math.min(1.42, factor));
  return Math.round(profile.baseWattage * clampedFactor);
}

export function stepRoomTemperature(currentRoomTemp: number, state: AcState, ambientTemp = 30.5): number {
  if (!state.power || state.mode === 'fan') {
    // Drift gently toward outdoor ambient
    const diff = ambientTemp - currentRoomTemp;
    return Number((currentRoomTemp + diff * 0.04).toFixed(1));
  }

  const target = state.mode === 'dry' ? Math.max(23, state.temp) : state.temp;
  const diff = target - currentRoomTemp;
  if (Math.abs(diff) < 0.1) return Number(target.toFixed(1));

  const speedMultiplier =
    state.fan === 'turbo' ? 0.22 : state.fan === 'high' ? 0.16 : state.fan === 'quiet' ? 0.07 : 0.12;
  const step = Math.sign(diff) * Math.min(Math.abs(diff), 0.1 + Math.abs(diff) * speedMultiplier);
  return Number((currentRoomTemp + step).toFixed(1));
}

export function filterProfiles(
  profiles: AcRemoteProfile[],
  query: string,
  category: string,
): AcRemoteProfile[] {
  const q = query.trim().toLowerCase();
  return profiles.filter((profile) => {
    if (category !== 'Semua' && profile.category !== category) {
      return false;
    }
    if (!q) return true;
    return (
      profile.brand.toLowerCase().includes(q) ||
      profile.model.toLowerCase().includes(q) ||
      profile.categoryDetail.toLowerCase().includes(q) ||
      profile.remoteCode.toLowerCase().includes(q)
    );
  });
}

export function filterUniversalCodes(entries: UniversalCodeEntry[], query: string): UniversalCodeEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return entries;
  return entries.filter((entry) => {
    return (
      entry.brand.toLowerCase().includes(q) ||
      entry.country.toLowerCase().includes(q) ||
      entry.notes.toLowerCase().includes(q) ||
      entry.codes.some((code) => code.includes(q))
    );
  });
}
