import { useMemo, useState } from 'react';
import { Check, Copy, Trash2 } from 'lucide-react';
import type { CommandLogEntry, IrFrame } from '../types/ac';
import { encodeRawIrPattern, type IrHardwareStatus } from '../utils/irHardware';

interface IrSignalPanelProps {
  frame: IrFrame;
  logs: CommandLogEntry[];
  hardwareStatus: IrHardwareStatus;
  lastTransmitMessage: string | null;
  onClearLogs: () => void;
}

export function IrSignalPanel({
  frame,
  logs,
  hardwareStatus,
  lastTransmitMessage,
  onClearLogs,
}: IrSignalPanelProps) {
  const [copiedMode, setCopiedMode] = useState<'hex' | 'raw' | null>(null);
  const rawSignal = useMemo(() => encodeRawIrPattern(frame), [frame]);

  const handleCopy = async (mode: 'hex' | 'raw') => {
    const content =
      mode === 'hex'
        ? frame.hex
        : JSON.stringify({
            protocol: frame.protocolName,
            frequencyHz: rawSignal.carrierFrequencyHz,
            patternUs: rawSignal.patternUs,
          });
    try {
      await navigator.clipboard.writeText(content);
      setCopiedMode(mode);
      window.setTimeout(() => setCopiedMode(null), 1600);
    } catch {
      setCopiedMode(null);
    }
  };

  return (
    <section
      aria-label="Inspeksi sinyal inframerah dan riwayat perintah"
      className="bg-white border border-[#D8DDE4] rounded-2xl p-5 flex flex-col gap-5"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-semibold text-[#111827] tracking-tight">Sinyal IR Terakhir</h2>
          <p className="text-xs font-mono tabular-nums text-[#526071] mt-0.5">
            {frame.protocolName} · {frame.carrierKhz} kHz · {frame.bitLength} bit · {hardwareStatus.label}
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => void handleCopy('raw')}
            aria-label="Salin pola pulsa mikrodetik untuk Android IR"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#D8DDE4] bg-[#F8FAFC] hover:bg-[#EFF6FF] hover:border-[#93C5FD] text-xs font-medium text-[#1E293B] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copiedMode === 'raw' ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedMode === 'raw' ? 'Disalin' : 'Pola µs'}</span>
          </button>
          <button
            type="button"
            onClick={() => void handleCopy('hex')}
            aria-label="Salin kode HEX inframerah"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D8DDE4] bg-[#F8FAFC] hover:bg-[#EFF6FF] hover:border-[#93C5FD] text-xs font-medium text-[#1E293B] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copiedMode === 'hex' ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedMode === 'hex' ? 'Disalin' : 'Salin HEX'}</span>
          </button>
        </div>
      </div>

      {/* HEX Readout */}
      <div className="rounded-xl bg-[#0F172A] px-4 py-3.5 flex flex-col gap-2">
        <div
          data-testid="ir-hex-output"
          className="font-mono text-sm sm:text-[15px] font-semibold text-[#F8FAFC] tracking-wider tabular-nums break-all"
        >
          {frame.hex}
        </div>
        {/* Miniature PWM Waveform SVG */}
        <svg
          viewBox={`0 0 ${frame.pulses.length * 6} 28`}
          className="w-full h-7"
          role="img"
          aria-label="Visualisasi gelombang sinyal inframerah"
        >
          {frame.pulses.map((height, idx) => {
            const barH = Math.max(3, Math.round(height * 24));
            return (
              <rect
                key={idx}
                x={idx * 6}
                y={26 - barH}
                width={3.5}
                height={barH}
                rx={1}
                fill={height > 0.6 ? '#60A5FA' : '#64748B'}
              />
            );
          })}
        </svg>
        <p className="text-[11px] font-mono text-[#94A3B8]">
          {lastTransmitMessage ?? `${rawSignal.carrierFrequencyHz} Hz · ${rawSignal.patternUs.length} pulsa mikrodetik siap untuk APK Android`}
        </p>
      </div>

      {/* Byte Breakdown Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3 border-t border-[#E2E8F0] pt-4">
        {frame.segments.map((segment) => (
          <div key={segment.label} className="min-w-0">
            <span className="block text-[11px] text-[#64748B] truncate">{segment.label}</span>
            <span className="block font-mono text-xs font-semibold tabular-nums text-[#111827] mt-0.5">
              {segment.valueHex}
            </span>
            <span className="block text-[11px] text-[#526071] truncate">{segment.note}</span>
          </div>
        ))}
      </div>

      {/* Recent Command History */}
      <div className="border-t border-[#E2E8F0] pt-4 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold text-[#334155]">Riwayat Perintah</h3>
          {logs.length > 0 && (
            <button
              type="button"
              onClick={onClearLogs}
              aria-label="Bersihkan riwayat perintah"
              className="inline-flex items-center gap-1 text-xs text-[#64748B] hover:text-[#DC2626] transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Bersihkan</span>
            </button>
          )}
        </div>

        {logs.length === 0 ? (
          <p className="text-xs text-[#64748B] py-2">
            Belum ada perintah terkirim. Tekan tombol pada remot untuk melihat log sinyal IR.
          </p>
        ) : (
          <ul className="divide-y divide-[#EEF2F6] max-h-[168px] overflow-y-auto remote-scroll pr-1">
            {logs.slice(0, 8).map((entry) => (
              <li key={entry.id} className="py-2 flex items-start justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <span className="font-medium text-[#111827]">{entry.brand}</span>
                  <span aria-hidden="true" className="mx-1.5 text-[#94A3B8]">·</span>
                  <span className="text-[#475569]">{entry.summary}</span>
                </div>
                <span className="font-mono tabular-nums text-[#64748B] shrink-0">{entry.timestamp}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
