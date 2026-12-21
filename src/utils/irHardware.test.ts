import test from 'node:test';
import assert from 'node:assert/strict';
import { getProfileById } from '../data/remotes';
import { createDefaultState } from './acState';
import { encodeIrFrame } from './irProtocol';
import {
  encodeRawIrPattern,
  formatRawPatternPreview,
  getIrHardwareStatus,
  transmitIrSignal,
} from './irHardware';

test('encodeRawIrPattern builds valid odd-length microsecond mark/space pattern', () => {
  const changhong = getProfileById('changhong-csc');
  const frame = encodeIrFrame(changhong, createDefaultState(changhong));
  const raw = encodeRawIrPattern(frame);

  assert.equal(raw.carrierFrequencyHz, 38000);
  // Header (2) + 8 bytes * 8 bits * 2 (128) + trailing stop mark (1) = 131 pulses
  assert.equal(raw.patternUs.length, 131);
  assert.equal(raw.patternUs.length % 2, 1);
  assert.ok(raw.patternUs.every((duration) => duration > 0 && Number.isInteger(duration)));
  assert.equal(raw.patternUs[0], 9000);
  assert.equal(raw.patternUs[1], 4500);
});

test('encodeRawIrPattern uses compact header for Daikin protocol', () => {
  const daikin = getProfileById('daikin-ftkq');
  const frame = encodeIrFrame(daikin, createDefaultState(daikin));
  const raw = encodeRawIrPattern(frame);

  assert.equal(raw.carrierFrequencyHz, 38000);
  assert.equal(raw.patternUs[0], 3400);
  assert.equal(raw.patternUs[1], 1700);
  assert.match(formatRawPatternPreview(raw), /38000 Hz/);
});

test('hardware bridge falls back cleanly to simulation mode outside Android APK', async () => {
  const status = await getIrHardwareStatus();
  assert.equal(status.mode, 'simulation');
  assert.equal(status.canTransmit, false);

  const lg = getProfileById('lg-dualcool');
  const frame = encodeIrFrame(lg, createDefaultState(lg));
  const result = await transmitIrSignal(frame);
  assert.equal(result.mode, 'simulation');
  assert.equal(result.transmitted, false);
});
