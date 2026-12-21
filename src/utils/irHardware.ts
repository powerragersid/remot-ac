import type { IrFrame } from '../types/ac';

export interface RawIrSignal {
  carrierFrequencyHz: number;
  patternUs: number[];
}

export interface IrHardwareStatus {
  mode: 'native-ir' | 'native-no-emitter' | 'simulation';
  label: string;
  canTransmit: boolean;
}

export interface IrTransmitResult {
  mode: IrHardwareStatus['mode'];
  transmitted: boolean;
  message: string;
}

interface NativeIrBridge {
  hasIrEmitter: () => Promise<{ available: boolean }> | { available: boolean };
  transmit: (payload: { frequency: number; pattern: number[] }) => Promise<{ ok?: boolean }> | boolean;
}

interface CapacitorLike {
  isNativePlatform?: () => boolean;
  Plugins?: {
    IrBlaster?: NativeIrBridge;
  };
}

interface AndroidWindow extends Window {
  Capacitor?: CapacitorLike;
  AndroidIR?: {
    hasIrEmitter?: () => boolean;
    transmit?: (frequencyHz: number, patternJson: string) => boolean;
  };
}

/**
 * Convert an encoded IrFrame into alternating ON/OFF microsecond pulse durations
 * suitable for Android's ConsumerIrManager.transmit(frequencyHz, pattern[]).
 * Always starts and ends on an ON (mark) pulse so array length is odd.
 */
export function encodeRawIrPattern(frame: IrFrame): RawIrSignal {
  const carrierFrequencyHz = Math.round(frame.carrierKhz * 1000);

  // Protocol-specific NEC/HVAC style header timings (microseconds)
  const isDaikinOrMitsu =
    frame.protocolName.startsWith('DAIKIN') || frame.protocolName.startsWith('MITSUBISHI');
  const headerMark = isDaikinOrMitsu ? 3400 : 9000;
  const headerSpace = isDaikinOrMitsu ? 1700 : 4500;
  const bitMark = isDaikinOrMitsu ? 430 : 560;
  const zeroSpace = isDaikinOrMitsu ? 430 : 560;
  const oneSpace = isDaikinOrMitsu ? 1300 : 1690;
  const stopMark = bitMark;

  const patternUs: number[] = [headerMark, headerSpace];

  for (const byte of frame.bytes) {
    // Transmit LSB-first as used by most HVAC IR protocols
    for (let bit = 0; bit < 8; bit += 1) {
      const isOne = ((byte >> bit) & 1) === 1;
      patternUs.push(bitMark, isOne ? oneSpace : zeroSpace);
    }
  }

  patternUs.push(stopMark);

  return {
    carrierFrequencyHz,
    patternUs,
  };
}

export function formatRawPatternPreview(raw: RawIrSignal): string {
  const firstTen = raw.patternUs.slice(0, 10).join(', ');
  const suffix = raw.patternUs.length > 10 ? `, ... (${raw.patternUs.length} pulsa)` : '';
  return `${raw.carrierFrequencyHz} Hz · [${firstTen}${suffix}]`;
}

function getAndroidWindow(): AndroidWindow | null {
  if (typeof window === 'undefined') return null;
  return window as AndroidWindow;
}

export async function getIrHardwareStatus(): Promise<IrHardwareStatus> {
  const win = getAndroidWindow();
  if (!win) {
    return {
      mode: 'simulation',
      label: 'Mode Simulasi Browser',
      canTransmit: false,
    };
  }

  // Direct WebView JavascriptInterface fallback
  if (typeof win.AndroidIR?.hasIrEmitter === 'function' && typeof win.AndroidIR?.transmit === 'function') {
    try {
      const available = Boolean(win.AndroidIR.hasIrEmitter());
      return available
        ? { mode: 'native-ir', label: 'IR Blaster Android Siap', canTransmit: true }
        : { mode: 'native-no-emitter', label: 'HP Tanpa Sensor IR', canTransmit: false };
    } catch {
      return { mode: 'native-no-emitter', label: 'Sensor IR Tidak Terbaca', canTransmit: false };
    }
  }

  // Capacitor native plugin (android-native/IrBlasterPlugin.java)
  const plugin = win.Capacitor?.Plugins?.IrBlaster;
  if (plugin && typeof plugin.hasIrEmitter === 'function') {
    try {
      const res = await plugin.hasIrEmitter();
      return res?.available
        ? { mode: 'native-ir', label: 'IR Blaster Android Siap', canTransmit: true }
        : { mode: 'native-no-emitter', label: 'HP Tanpa Sensor IR', canTransmit: false };
    } catch {
      return { mode: 'native-no-emitter', label: 'Sensor IR Tidak Terbaca', canTransmit: false };
    }
  }

  return {
    mode: 'simulation',
    label: 'Mode Simulasi Browser',
    canTransmit: false,
  };
}

export async function transmitIrSignal(frame: IrFrame): Promise<IrTransmitResult> {
  const win = getAndroidWindow();
  const raw = encodeRawIrPattern(frame);

  if (win?.AndroidIR?.transmit) {
    try {
      const ok = win.AndroidIR.transmit(raw.carrierFrequencyHz, JSON.stringify(raw.patternUs));
      return ok
        ? {
            mode: 'native-ir',
            transmitted: true,
            message: `Terkirim via IR Android (${raw.carrierFrequencyHz} Hz)`,
          }
        : {
            mode: 'native-no-emitter',
            transmitted: false,
            message: 'Perangkat tidak memiliki pemancar IR aktif',
          };
    } catch {
      return {
        mode: 'native-no-emitter',
        transmitted: false,
        message: 'Gagal mengirim sinyal ke pemancar IR Android',
      };
    }
  }

  const plugin = win?.Capacitor?.Plugins?.IrBlaster;
  if (plugin && typeof plugin.transmit === 'function') {
    try {
      await plugin.transmit({
        frequency: raw.carrierFrequencyHz,
        pattern: raw.patternUs,
      });
      return {
        mode: 'native-ir',
        transmitted: true,
        message: `Terkirim via IR Android (${raw.carrierFrequencyHz} Hz)`,
      };
    } catch {
      return {
        mode: 'native-no-emitter',
        transmitted: false,
        message: 'Gagal mengirim sinyal melalui plugin IR Android',
      };
    }
  }

  return {
    mode: 'simulation',
    transmitted: false,
    message: 'Disimulasikan di browser (siap dipancarkan saat menjadi APK)',
  };
}
