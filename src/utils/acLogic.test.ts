import test from 'node:test';
import assert from 'node:assert/strict';
import type { AcState } from '../types/ac';
import { AC_PROFILES, UNIVERSAL_CODES, getProfileById } from '../data/remotes';
import {
  adjustTemp,
  adjustTimer,
  createDefaultState,
  cycleFanSpeed,
  cycleMode,
  cycleSwing,
  estimatePowerWatts,
  filterProfiles,
  filterUniversalCodes,
  sanitizeStateForProfile,
  stepRoomTemperature,
  toggleFeature,
} from './acState';
import { encodeIrFrame, getCommandSummary } from './irProtocol';

test('adjustTemp respects half-degree step and min/max clamping for Daikin', () => {
  const daikin = getProfileById('daikin-ftkq');
  let state = createDefaultState(daikin);
  assert.equal(state.temp, 24);

  state = adjustTemp(state, daikin, -1);
  assert.equal(state.temp, 23.5);

  state = adjustTemp(state, daikin, -100);
  assert.equal(state.temp, daikin.minTemp);

  state = adjustTemp(state, daikin, 100);
  assert.equal(state.temp, daikin.maxTemp);
});

test('cycleMode wraps across profile modes and clears sleep when entering fan mode', () => {
  const lg = getProfileById('lg-dualcool');
  let state: AcState = { ...createDefaultState(lg), mode: 'dry', sleep: true };

  state = cycleMode(state, lg);
  assert.equal(state.mode, 'fan');
  assert.equal(state.sleep, false);

  state = cycleMode(state, lg);
  assert.equal(state.mode, 'auto');

  state = cycleMode(state, lg);
  assert.equal(state.mode, 'cool');
});

test('cycleFanSpeed and cycleSwing cycle strictly through supported options', () => {
  const midea = getProfileById('midea-portable');
  let state = createDefaultState(midea);
  assert.equal(state.fan, 'auto');

  state = cycleFanSpeed(state, midea);
  assert.equal(state.fan, 'low');

  state = { ...state, swing: 'vertical' };
  state = cycleSwing(state, midea);
  assert.equal(state.swing, 'off');
  state = cycleSwing(state, midea);
  assert.equal(state.swing, 'vertical');
});

test('toggleFeature enforces mutual exclusivity and universal shortcuts', () => {
  const daikin = getProfileById('daikin-ftkq');
  let state = createDefaultState(daikin);

  state = toggleFeature(state, daikin, 'powerful');
  assert.deepEqual(state.activeFeatures, ['powerful']);

  // Econo excludes Powerful
  state = toggleFeature(state, daikin, 'econo');
  assert.deepEqual(state.activeFeatures, ['econo']);

  // Universal K-1028E Fast Cool shortcut sets cool 21C high fan
  const univ = getProfileById('universal-window');
  let uState = createDefaultState(univ);
  uState = toggleFeature(uState, univ, 'fast-c');
  assert.equal(uState.mode, 'cool');
  assert.equal(uState.temp, 21);
  assert.equal(uState.fan, 'high');
});

test('sanitizeStateForProfile clamps out-of-range settings when switching AC types', () => {
  const gree = getProfileById('gree-gwc');
  const daikin = getProfileById('daikin-ftkq');
  const greeState = {
    ...createDefaultState(gree),
    temp: 16,
    mode: 'heat' as const,
    fan: 'turbo' as const,
    activeFeatures: ['turbo-gree'],
  };

  const sanitized = sanitizeStateForProfile(greeState, daikin);
  assert.equal(sanitized.temp, daikin.minTemp);
  assert.equal(sanitized.mode, 'cool');
  assert.equal(sanitized.fan, 'auto');
  assert.deepEqual(sanitized.activeFeatures, []);
});

test('estimatePowerWatts reacts to power, mode, temp, and eco/powerful features', () => {
  const daikin = getProfileById('daikin-ftkq');
  const base = createDefaultState(daikin);
  const offWatts = estimatePowerWatts({ ...base, power: false }, daikin);
  const fanWatts = estimatePowerWatts({ ...base, mode: 'fan' }, daikin);
  const cool24Watts = estimatePowerWatts({ ...base, mode: 'cool', temp: 24 }, daikin);
  const cool18PowerfulWatts = estimatePowerWatts(
    { ...base, mode: 'cool', temp: 18, activeFeatures: ['powerful'] },
    daikin,
  );
  const cool27EconoWatts = estimatePowerWatts(
    { ...base, mode: 'cool', temp: 27, activeFeatures: ['econo'] },
    daikin,
  );

  assert.equal(offWatts, 2);
  assert.ok(fanWatts < cool24Watts);
  assert.ok(cool27EconoWatts < cool24Watts);
  assert.ok(cool18PowerfulWatts > cool24Watts);
});

test('adjustTimer and stepRoomTemperature behave deterministically', () => {
  const lg = getProfileById('lg-dualcool');
  let state = createDefaultState(lg);
  state = adjustTimer(state, 2);
  assert.equal(state.timerHours, 2);
  state = adjustTimer(state, 20);
  assert.equal(state.timerHours, 12);
  state = adjustTimer(state, -20);
  assert.equal(state.timerHours, 0);

  const coolerTemp = stepRoomTemperature(28.0, { ...state, power: true, mode: 'cool', temp: 22 });
  assert.ok(coolerTemp < 28.0);

  const offDrift = stepRoomTemperature(22.0, { ...state, power: false }, 30.0);
  assert.ok(offDrift > 22.0);
});

test('encodeIrFrame returns deterministic HEX frame with valid XOR checksum', () => {
  const samsung = getProfileById('samsung-windfree');
  const state = createDefaultState(samsung);
  const frameA = encodeIrFrame(samsung, state);
  const frameB = encodeIrFrame(samsung, state);

  assert.equal(frameA.hex, frameB.hex);
  assert.equal(frameA.bytes.length, 8);

  const expectedChecksum = frameA.bytes.slice(0, 7).reduce((acc, b) => acc ^ b, 0x55) & 0xff;
  assert.equal(frameA.bytes[7], expectedChecksum);
  assert.equal(frameA.checksumHex, expectedChecksum.toString(16).toUpperCase().padStart(2, '0'));

  const changedFrame = encodeIrFrame(samsung, { ...state, temp: 26 });
  assert.notEqual(frameA.hex, changedFrame.hex);
  assert.match(getCommandSummary(samsung, state), /COOL 22°C/);
});

test('filterProfiles and filterUniversalCodes match brand, category, and numeric codes', () => {
  const portables = filterProfiles(AC_PROFILES, '', 'Portable');
  assert.equal(portables.length, 1);
  assert.equal(portables[0].brand, 'Midea');

  const polytron = filterUniversalCodes(UNIVERSAL_CODES, 'Polytron');
  assert.equal(polytron.length, 1);
  assert.ok(polytron[0].codes.includes('100'));

  const byCode = filterUniversalCodes(UNIVERSAL_CODES, '740');
  assert.ok(byCode.some((entry) => entry.brand === 'Daikin'));
});

test('Changhong profile supports Turbo Jet/ECO exclusivity, KK29A search, and IR encoding', () => {
  const changhong = getProfileById('changhong-csc');
  assert.equal(changhong.brand, 'Changhong');
  assert.equal(changhong.remoteCode, 'KK29A');

  const matches = filterProfiles(AC_PROFILES, 'kk29a', 'Semua');
  assert.equal(matches.length, 1);
  assert.equal(matches[0].id, 'changhong-csc');

  let state = createDefaultState(changhong);
  state = toggleFeature(state, changhong, 'turbo-changhong');
  assert.deepEqual(state.activeFeatures, ['turbo-changhong']);
  state = toggleFeature(state, changhong, 'eco-changhong');
  assert.deepEqual(state.activeFeatures, ['eco-changhong']);
  state = toggleFeature(state, changhong, 'self-clean');
  assert.deepEqual(state.activeFeatures, ['eco-changhong', 'self-clean']);

  const frame = encodeIrFrame(changhong, state);
  assert.equal(frame.protocolName, 'CHANGHONG-64');
  assert.equal(frame.bytes.length, 8);

  const codeEntry = UNIVERSAL_CODES.find((entry) => entry.id === 'code-changhong');
  assert.equal(codeEntry?.primaryProfileId, 'changhong-csc');
});

