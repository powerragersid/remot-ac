import type { CSSProperties } from 'react';
import type { AcRemoteProfile, AcState } from '../types/ac';
import {
  FAN_LABELS,
  MODE_META,
  SWING_LABELS,
  estimatePowerWatts,
  formatTemp,
} from '../utils/acState';

interface VirtualAcUnitProps {
  profile: AcRemoteProfile;
  state: AcState;
  roomTemp: number;
}

export function VirtualAcUnit({ profile, state, roomTemp }: VirtualAcUnitProps) {
  const modeMeta = MODE_META[state.mode];
  const fanMeta = FAN_LABELS[state.fan];
  const swingMeta = SWING_LABELS[state.swing];
  const watts = estimatePowerWatts(state, profile);
  const isWindFree = state.power && state.activeFeatures.includes('windfree');
  const flowColor = state.power ? modeMeta.airflowColor : 'transparent';
  const flowDuration = `${fanMeta.durationSec}s`;

  const displayTemp = formatTemp(state.temp, profile.hasHalfDegree);
  const swingAngle = !state.power
    ? -8
    : state.swing === 'off'
      ? 14
      : state.swing === 'vertical'
        ? 30
        : state.swing === 'horizontal'
          ? 18
          : 34;

  const activeFeatureLabels = state.activeFeatures
    .map((id) => profile.features.find((item) => item.id === id)?.label)
    .filter((label): label is string => Boolean(label));

  return (
    <section
      aria-label="Simulasi unit AC indoor"
      className="bg-white border border-[#D8DDE4] rounded-2xl p-5 flex flex-col gap-5"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-semibold text-[#111827] tracking-tight">
            Unit AC {profile.brand} — {profile.categoryDetail}
          </h2>
          <p className="text-xs text-[#526071] mt-0.5">
            {profile.origin}
            <span aria-hidden="true" className="mx-1.5">·</span>
            {profile.btu}
            <span aria-hidden="true" className="mx-1.5">·</span>
            {state.power ? modeMeta.label : 'Standby (Mati)'}
          </p>
        </div>
        <span
          data-testid="unit-power-status"
          className={`text-xs font-semibold ${
            state.power ? modeMeta.accentText : 'text-[#64748B]'
          }`}
        >
          {state.power ? 'Aktif' : 'Mati'}
        </span>
      </div>

      {/* Live Visual Unit Canvas */}
      <div className="rounded-xl bg-[#F4F6F9] border border-[#E2E8F0] px-4 py-5 min-h-[192px] flex flex-col items-center justify-center relative overflow-hidden">
        {profile.category === 'Split' && (
          <div className="w-full max-w-[390px] flex flex-col items-center">
            {/* Wall-mounted Split AC Indoor Unit */}
            <div className="w-full h-[98px] bg-white border border-[#CBD5E1] rounded-2xl shadow-[0_12px_28px_-16px_rgba(15,23,42,0.28)] relative flex flex-col justify-between p-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#64748B] tracking-wide">
                  {profile.brand}
                </span>
                {/* LED Display Window */}
                <div className="flex items-center gap-2.5">
                  {state.power && state.displayLight ? (
                    <span
                      data-testid="unit-temp-display"
                      className="font-mono text-base font-bold tabular-nums px-2 py-0.5 rounded bg-[#0F172A] text-[#F8FAFC]"
                    >
                      {displayTemp}°
                    </span>
                  ) : (
                    <span
                      data-testid="unit-temp-display"
                      className="font-mono text-xs font-medium px-2 py-0.5 rounded bg-[#E2E8F0] text-[#64748B]"
                    >
                      {state.power ? 'LED Off' : 'OFF'}
                    </span>
                  )}
                </div>
              </div>

              {/* Intake line + Louver vent */}
              <div className="w-full h-3 rounded-full bg-[#E2E8F0] relative overflow-visible">
                <div
                  style={{
                    transform: `rotateX(${swingAngle}deg)`,
                    transformOrigin: 'top center',
                  }}
                  className="absolute inset-x-1 top-1 h-2 rounded-full bg-[#94A3B8] transition-transform duration-500"
                />
              </div>
            </div>

            {/* Airflow streams */}
            <div
              className="w-[88%] h-[62px] flex justify-around items-start pt-1.5 relative"
              aria-hidden="true"
            >
              {state.power &&
                [0, 1, 2, 3, 4, 5].map((idx) => (
                  <div
                    key={idx}
                    style={
                      {
                        '--flow-duration': flowDuration,
                        animationDelay: `${idx * 0.24}s`,
                        background: `linear-gradient(to bottom, ${flowColor}, transparent)`,
                      } as CSSProperties
                    }
                    className="ac-airflow w-[3px] h-12 rounded-full"
                  />
                ))}
              {!state.power && (
                <span className="text-xs text-[#64748B] pt-4">
                  Tekan tombol ON / OFF pada remot untuk menyalakan unit
                </span>
              )}
            </div>
          </div>
        )}

        {profile.category === 'Cassette' && (
          <div className="w-full max-w-[360px] flex flex-col items-center gap-3">
            {/* 4-Way Ceiling Cassette Underside */}
            <div className="w-[260px] h-[160px] bg-white border border-[#CBD5E1] rounded-2xl shadow-[0_14px_30px_-18px_rgba(15,23,42,0.3)] relative flex items-center justify-center p-4">
              {/* 4 directional louvers */}
              <span
                className="w-32 h-2.5 rounded-full absolute top-3 left-1/2 -translate-x-1/2 transition-colors"
                style={{ backgroundColor: state.power ? '#64748B' : '#CBD5E1' }}
              />
              <span
                className="w-32 h-2.5 rounded-full absolute bottom-3 left-1/2 -translate-x-1/2 transition-colors"
                style={{ backgroundColor: state.power ? '#64748B' : '#CBD5E1' }}
              />
              <span
                className="h-20 w-2.5 rounded-full absolute left-3 top-1/2 -translate-y-1/2 transition-colors"
                style={{ backgroundColor: state.power ? '#64748B' : '#CBD5E1' }}
              />
              <span
                className="h-20 w-2.5 rounded-full absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                style={{ backgroundColor: state.power ? '#64748B' : '#CBD5E1' }}
              />

              {/* WindFree micro-hole mist overlay */}
              {isWindFree && (
                <div
                  aria-hidden="true"
                  className="ac-mist absolute inset-6 rounded-xl pointer-events-none"
                  style={{
                    backgroundImage: `radial-gradient(${flowColor}40 1.5px, transparent 1.5px)`,
                    backgroundSize: '8px 8px',
                  }}
                />
              )}

              {/* Center panel readout */}
              <div className="z-10 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-3 text-center">
                <span className="block text-[10px] font-semibold text-[#64748B]">
                  {isWindFree ? 'WINDFREE' : '4-WAY CASSETTE'}
                </span>
                <span
                  data-testid="unit-temp-display"
                  className="block font-mono text-2xl font-bold tabular-nums text-[#0F172A] mt-0.5"
                >
                  {state.power && state.displayLight ? `${displayTemp}°` : state.power ? '--' : 'OFF'}
                </span>
              </div>

              {/* Radial airflow bars */}
              {state.power && !isWindFree && (
                <>
                  <span
                    aria-hidden="true"
                    style={{ '--flow-duration': flowDuration, background: `linear-gradient(to bottom, ${flowColor}, transparent)` } as CSSProperties}
                    className="ac-airflow w-1 h-7 rounded-full absolute -bottom-8 left-1/3"
                  />
                  <span
                    aria-hidden="true"
                    style={{ '--flow-duration': flowDuration, animationDelay: '0.3s', background: `linear-gradient(to bottom, ${flowColor}, transparent)` } as CSSProperties}
                    className="ac-airflow w-1 h-7 rounded-full absolute -bottom-8 left-1/2"
                  />
                  <span
                    aria-hidden="true"
                    style={{ '--flow-duration': flowDuration, animationDelay: '0.6s', background: `linear-gradient(to bottom, ${flowColor}, transparent)` } as CSSProperties}
                    className="ac-airflow w-1 h-7 rounded-full absolute -bottom-8 left-2/3"
                  />
                </>
              )}
            </div>
            <p className="text-xs text-[#526071]">
              {!state.power
                ? 'Unit plafon dalam mode standby'
                : isWindFree
                  ? 'Udara menyebar halus melalui 23.000 lubang mikro'
                  : `Distribusi 4 arah · Swing ${swingMeta.label}`}
            </p>
          </div>
        )}

        {profile.category === 'Portable' && (
          <div className="flex items-center justify-center gap-6">
            {/* Upright Portable AC Tower */}
            <div className="w-[126px] h-[172px] bg-white border border-[#CBD5E1] rounded-2xl shadow-[0_14px_30px_-18px_rgba(15,23,42,0.3)] flex flex-col justify-between p-3 relative">
              {/* Top angled exhaust louver */}
              <div className="h-9 rounded-lg bg-[#1E293B] flex items-center justify-center gap-1 px-2">
                {[0, 1, 2, 3].map((slat) => (
                  <span
                    key={slat}
                    style={{ transform: `rotate(${state.power ? (state.swing === 'vertical' ? -18 : -6) : 0}deg)` }}
                    className="w-1 h-5 rounded-full bg-[#64748B] transition-transform duration-300"
                  />
                ))}
              </div>
              {/* Front control readout */}
              <div className="text-center">
                <span
                  data-testid="unit-temp-display"
                  className="inline-block font-mono text-xl font-bold tabular-nums px-2 py-0.5 rounded bg-[#0F172A] text-white"
                >
                  {state.power && state.displayLight ? `${displayTemp}°` : state.power ? '--' : 'OFF'}
                </span>
                <span className="block text-[10px] font-medium text-[#64748B] mt-1">{profile.brand}</span>
              </div>
              {/* Lower air intake grille */}
              <div className="flex flex-col gap-1">
                {[0, 1, 2, 3].map((row) => (
                  <span key={row} className="w-full h-1 rounded-full bg-[#CBD5E1]" />
                ))}
              </div>
            </div>

            {/* Side airflow preview */}
            <div className="w-28 flex flex-col gap-3" aria-hidden="true">
              {state.power ? (
                [0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    style={{
                      '--flow-duration': flowDuration,
                      animationDelay: `${idx * 0.3}s`,
                      background: `linear-gradient(to right, ${flowColor}, transparent)`,
                    } as CSSProperties}
                    className="ac-airflow-portable h-[3px] w-20 rounded-full"
                  />
                ))
              ) : (
                <span className="text-xs text-[#64748B]">Portable unit mati</span>
              )}
            </div>
          </div>
        )}

        {profile.category === 'Window' && (
          <div className="w-full max-w-[330px] flex flex-col items-center">
            {/* Window AC box */}
            <div className="w-full h-[120px] bg-[#ECEFF3] border-2 border-[#94A3B8] rounded-xl p-2.5 flex gap-2.5 shadow-[0_12px_28px_-16px_rgba(15,23,42,0.3)]">
              <div className="flex-1 bg-white border border-[#CBD5E1] rounded-lg p-2 flex flex-col justify-between">
                {[0, 1, 2, 3, 4].map((row) => (
                  <span
                    key={row}
                    className="w-full h-1.5 rounded-full transition-colors"
                    style={{ backgroundColor: state.power ? '#64748B' : '#CBD5E1' }}
                  />
                ))}
              </div>
              <div className="w-24 bg-[#1E293B] rounded-lg p-2 flex flex-col items-center justify-between text-white">
                <span className="text-[10px] font-mono text-[#CBD5E1]">K-{state.universalCode}</span>
                <span
                  data-testid="unit-temp-display"
                  className="font-mono text-2xl font-bold tabular-nums"
                >
                  {state.power && state.displayLight ? `${displayTemp}°` : state.power ? '--' : 'OFF'}
                </span>
                <span className="text-[10px] font-mono text-[#94A3B8]">{state.mode.toUpperCase()}</span>
              </div>
            </div>
            <div className="w-[70%] h-12 flex justify-around pt-1.5" aria-hidden="true">
              {state.power &&
                [0, 1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    style={{
                      '--flow-duration': flowDuration,
                      animationDelay: `${idx * 0.28}s`,
                      background: `linear-gradient(to bottom, ${flowColor}, transparent)`,
                    } as CSSProperties}
                    className="ac-airflow w-[3px] h-9 rounded-full"
                  />
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Clean Unboxed Specs / Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-1 border-t border-[#E2E8F0]">
        <div>
          <span className="block text-[11px] text-[#64748B]">Suhu Target</span>
          <span className="block font-mono text-lg font-semibold tabular-nums text-[#111827] mt-0.5">
            {state.power ? `${displayTemp}°C` : '—'}
          </span>
        </div>
        <div>
          <span className="block text-[11px] text-[#64748B]">Suhu Ruang</span>
          <span className="block font-mono text-lg font-semibold tabular-nums text-[#111827] mt-0.5">
            {roomTemp.toFixed(1)}°C
          </span>
        </div>
        <div>
          <span className="block text-[11px] text-[#64748B]">Estimasi Daya</span>
          <span className="block font-mono text-lg font-semibold tabular-nums text-[#111827] mt-0.5">
            {watts} W
          </span>
        </div>
        <div>
          <span className="block text-[11px] text-[#64748B]">Kipas & Swing</span>
          <span className="block text-sm font-semibold text-[#111827] mt-1.5 truncate">
            {state.power ? `${fanMeta.label} · ${swingMeta.label}` : 'Berhenti'}
          </span>
        </div>
      </div>

      {/* Active Features Inline Note */}
      {state.power && activeFeatureLabels.length > 0 && (
        <p className="text-xs text-[#334155] border-t border-[#E2E8F0] pt-3">
          <span className="text-[#64748B]">Fitur aktif:</span>{' '}
          <span className="font-medium text-[#111827]">{activeFeatureLabels.join(' · ')}</span>
        </p>
      )}
    </section>
  );
}
