import type { AcMode, AcRemoteProfile, AcState, FanSpeed, IrFrame, SwingMode } from '../types/ac';
import { formatTemp } from './acState';

const MODE_CODES: Record<AcMode, number> = {
  auto: 0x00,
  cool: 0x01,
  dry: 0x02,
  fan: 0x03,
  heat: 0x04,
};

const FAN_CODES: Record<FanSpeed, number> = {
  auto: 0x00,
  quiet: 0x01,
  low: 0x02,
  med: 0x03,
  high: 0x04,
  turbo: 0x05,
};

const SWING_CODES: Record<SwingMode, number> = {
  off: 0x00,
  vertical: 0x01,
  horizontal: 0x02,
  both: 0x03,
};

function toHexByte(value: number): string {
  return (value & 0xff).toString(16).toUpperCase().padStart(2, '0');
}

function toBinByte(value: number): string {
  return (value & 0xff).toString(2).padStart(8, '0');
}

export function encodeIrFrame(profile: AcRemoteProfile, state: AcState): IrFrame {
  const headerByte = 0x28 ^ (profile.protocolAddress & 0x0f);
  const addressByte = profile.protocolAddress & 0xff;
  const powerModeByte = ((state.power ? 1 : 0) << 4) | (MODE_CODES[state.mode] & 0x0f);

  // Encode temperature offset relative to 16°C in 0.5°C units
  const tempRaw = Math.max(0, Math.min(63, Math.round((state.temp - 16) * 2)));
  const tempSleepByte = ((state.sleep ? 1 : 0) << 7) | (tempRaw & 0x3f);

  const fanSwingByte = ((FAN_CODES[state.fan] & 0x0f) << 4) | (SWING_CODES[state.swing] & 0x0f);

  // Bitmask for active brand-specific features + timer nibble
  let featureMask = 0;
  profile.features.forEach((feature, index) => {
    if (state.activeFeatures.includes(feature.id)) {
      featureMask |= 1 << (index % 4);
    }
  });
  const timerHalfHours = Math.max(0, Math.min(15, Math.round(state.timerHours)));
  const featTimerByte = ((featureMask & 0x0f) << 4) | (timerHalfHours & 0x0f);

  const codeNumeric = parseInt(state.universalCode, 10);
  const extByte = Number.isFinite(codeNumeric) ? codeNumeric & 0xff : 0x00;

  const payload = [headerByte, addressByte, powerModeByte, tempSleepByte, fanSwingByte, featTimerByte, extByte];
  const checksum = payload.reduce((acc, b) => acc ^ b, 0x55) & 0xff;
  const bytes = [...payload, checksum];

  const hex = bytes.map(toHexByte).join(' ');
  const checksumHex = toHexByte(checksum);
  const binaryPreview = bytes.slice(0, 4).map(toBinByte).join(' ');

  // Generate deterministic PWM burst heights for SVG waveform visualization
  const pulses: number[] = [1.0, 0.95, 0.15]; // IR lead burst
  for (let i = 0; i < 6; i += 1) {
    const b = bytes[i];
    for (let bit = 7; bit >= 4; bit -= 1) {
      const isOne = ((b >> bit) & 1) === 1;
      pulses.push(isOne ? 0.85 : 0.42);
      pulses.push(0.12);
    }
  }
  pulses.push(0.92); // Stop bit

  return {
    protocolName: profile.protocolName,
    carrierKhz: profile.carrierKhz,
    bitLength: profile.bitLength,
    bytes,
    hex,
    checksumHex,
    binaryPreview,
    segments: [
      { label: 'Alamat', valueHex: `${toHexByte(headerByte)} ${toHexByte(addressByte)}`, note: profile.brand },
      {
        label: 'Daya & Mode',
        valueHex: toHexByte(powerModeByte),
        note: `${state.power ? 'ON' : 'OFF'} · ${state.mode.toUpperCase()}`,
      },
      {
        label: 'Suhu',
        valueHex: toHexByte(tempSleepByte),
        note: `${formatTemp(state.temp, profile.hasHalfDegree)}°C${state.sleep ? ' + Sleep' : ''}`,
      },
      {
        label: 'Kipas & Swing',
        valueHex: toHexByte(fanSwingByte),
        note: `${state.fan.toUpperCase()} · ${state.swing.toUpperCase()}`,
      },
      {
        label: 'Fitur & Timer',
        valueHex: toHexByte(featTimerByte),
        note: `${state.activeFeatures.length} fitur · ${state.timerHours > 0 ? `${state.timerHours}j` : 'Off'}`,
      },
      { label: 'Checksum', valueHex: checksumHex, note: 'XOR 0x55' },
    ],
    pulses,
  };
}

export function getCommandSummary(profile: AcRemoteProfile, state: AcState): string {
  if (!state.power) {
    return 'Daya MATI (Standby)';
  }
  const parts = [
    `${state.mode.toUpperCase()} ${formatTemp(state.temp, profile.hasHalfDegree)}°C`,
    `Kipas ${state.fan.toUpperCase()}`,
  ];
  if (state.swing !== 'off') {
    parts.push(`Swing ${state.swing.toUpperCase()}`);
  }
  if (state.timerHours > 0) {
    parts.push(`Timer ${state.timerHours}j`);
  }
  if (state.sleep) {
    parts.push('Sleep');
  }
  return parts.join(' · ');
}
