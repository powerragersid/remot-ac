export type AcCategory = 'Split' | 'Cassette' | 'Portable' | 'Window';

export type AcMode = 'cool' | 'dry' | 'fan' | 'auto' | 'heat';

export type FanSpeed = 'auto' | 'quiet' | 'low' | 'med' | 'high' | 'turbo';

export type SwingMode = 'off' | 'vertical' | 'horizontal' | 'both';

export type RemoteShellTheme =
  | 'pearl'
  | 'porcelain'
  | 'cool-white'
  | 'ivory'
  | 'light-gray'
  | 'graphite'
  | 'pebble-dark'
  | 'dual-slate'
  | 'universal-silver';

export type LcdTheme =
  | 'slate-blue'
  | 'lime-lcd'
  | 'sky-blue'
  | 'sage'
  | 'amber'
  | 'oled-amber'
  | 'oled-white'
  | 'ice-gray';

export interface AcSpecialFeature {
  id: string;
  label: string;
  shortLabel: string;
  description: string;
  exclusiveWith?: string[];
  /** Optional relative power adjustment factor (e.g. -0.25 for eco, +0.25 for turbo) */
  powerFactor?: number;
}

export interface AcRemoteProfile {
  id: string;
  brand: string;
  model: string;
  remoteCode: string;
  origin: string;
  category: AcCategory;
  categoryDetail: string;
  protocolName: string;
  protocolAddress: number;
  carrierKhz: number;
  bitLength: number;
  minTemp: number;
  maxTemp: number;
  tempStep: number;
  defaultTemp: number;
  modes: AcMode[];
  fanSpeeds: FanSpeed[];
  swingOptions: SwingMode[];
  features: AcSpecialFeature[];
  shellTheme: RemoteShellTheme;
  lcdTheme: LcdTheme;
  baseWattage: number;
  btu: string;
  hasHalfDegree: boolean;
  /** Optional universal code bank pairing number (e.g. K-1028E) */
  isUniversal?: boolean;
  buttonLayout: 'classic' | 'ergonomic' | 'minimal' | 'compact' | 'universal';
}

export interface AcState {
  power: boolean;
  temp: number;
  mode: AcMode;
  fan: FanSpeed;
  swing: SwingMode;
  timerHours: number; // 0 = off, 0.5..12
  sleep: boolean;
  activeFeatures: string[];
  displayLight: boolean;
  universalCode: string;
}

export interface RoomPreset {
  id: string;
  name: string;
  roomLabel: string;
  profileId: string;
  state: AcState;
  savedAt: string;
}

export interface IrFrame {
  protocolName: string;
  carrierKhz: number;
  bitLength: number;
  bytes: number[];
  hex: string;
  checksumHex: string;
  binaryPreview: string;
  segments: Array<{
    label: string;
    valueHex: string;
    note: string;
  }>;
  pulses: number[]; // Normalized bar heights (0..1) representing PWM burst timing
}

export interface CommandLogEntry {
  id: string;
  timestamp: string;
  profileId: string;
  brand: string;
  model: string;
  action: string;
  summary: string;
  hex: string;
}

export interface UniversalCodeEntry {
  id: string;
  brand: string;
  country: string;
  codes: string[];
  primaryProfileId: string;
  notes: string;
}

export type AppView = 'remote' | 'codes' | 'rooms';
