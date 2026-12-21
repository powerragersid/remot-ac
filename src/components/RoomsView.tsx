import { Play, Plus, Trash2 } from 'lucide-react';
import type { RoomPreset } from '../types/ac';
import { getProfileById } from '../data/remotes';
import { FAN_LABELS, MODE_META, SWING_LABELS, formatTemp } from '../utils/acState';

interface RoomsViewProps {
  presets: RoomPreset[];
  onLoadPreset: (preset: RoomPreset) => void;
  onDeletePreset: (presetId: string) => void;
  onOpenSaveModal: () => void;
}

export function RoomsView({
  presets,
  onLoadPreset,
  onDeletePreset,
  onOpenSaveModal,
}: RoomsViewProps) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#D8DDE4] pb-5">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-bold text-[#111827] tracking-tight">
            Ruangan & Preset Tersimpan
          </h1>
          <p className="text-sm text-[#526071] mt-1">
            Simpan kombinasi merek AC, suhu, mode, dan kipas favorit untuk dipakai ulang kapan saja. Tersimpan otomatis di peramban ini.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenSaveModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-medium hover:bg-[#1E40AF] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Preset</span>
        </button>
      </div>

      {presets.length === 0 ? (
        <div className="bg-white border border-dashed border-[#CBD5E1] rounded-2xl py-14 px-4 text-center">
          <p className="text-base font-semibold text-[#111827]">Belum ada preset ruangan</p>
          <p className="text-sm text-[#526071] mt-1 max-w-md mx-auto">
            Atur remot AC sesuai kebutuhan ruangan Anda, lalu simpan sebagai preset agar bisa diaktifkan hanya dengan satu klik.
          </p>
          <button
            type="button"
            onClick={onOpenSaveModal}
            className="mt-5 px-4 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-medium hover:bg-[#1E40AF] cursor-pointer"
          >
            Simpan Preset Pertama
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {presets.map((preset) => {
            const profile = getProfileById(preset.profileId);
            const modeMeta = MODE_META[preset.state.mode];
            const fanMeta = FAN_LABELS[preset.state.fan];
            const swingMeta = SWING_LABELS[preset.state.swing];

            return (
              <article
                key={preset.id}
                className="bg-white border border-[#D8DDE4] rounded-2xl p-5 flex flex-col justify-between gap-5"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs text-[#526071] truncate">{preset.roomLabel}</p>
                      <h2 className="text-base font-semibold text-[#111827] truncate mt-0.5">
                        {preset.name}
                      </h2>
                    </div>
                    <span className="font-mono text-2xl font-bold tabular-nums text-[#111827] shrink-0">
                      {preset.state.power ? `${formatTemp(preset.state.temp, profile.hasHalfDegree)}°C` : 'OFF'}
                    </span>
                  </div>

                  <div className="text-xs text-[#475569] space-y-1 border-t border-[#EEF2F6] pt-3">
                    <p>
                      <span className="font-medium text-[#111827]">{profile.brand}</span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span>{profile.categoryDetail}</span>
                    </p>
                    <p>
                      <span>{modeMeta.label}</span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span>Kipas {fanMeta.label}</span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span>Swing {swingMeta.label}</span>
                    </p>
                    <p className="text-[#64748B]">Disimpan: {preset.savedAt}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#EEF2F6]">
                  <button
                    type="button"
                    onClick={() => onLoadPreset(preset)}
                    aria-label={`Gunakan preset '${preset.name}'`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#EFF6FF] text-[#1D4ED8] hover:bg-[#DBEAFE] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Gunakan Preset</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeletePreset(preset.id)}
                    aria-label={`Hapus preset '${preset.name}'`}
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
