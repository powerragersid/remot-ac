import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { AcRemoteProfile, AcState } from '../types/ac';
import { FAN_LABELS, MODE_META, formatTemp } from '../utils/acState';

interface SaveRoomModalProps {
  open: boolean;
  profile: AcRemoteProfile;
  state: AcState;
  onClose: () => void;
  onSave: (name: string, roomLabel: string) => void;
}

export function SaveRoomModal({ open, profile, state, onClose, onSave }: SaveRoomModalProps) {
  const [name, setName] = useState('');
  const [roomLabel, setRoomLabel] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setName('');
      setRoomLabel('');
      setError('');
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedRoom = roomLabel.trim();
    if (!trimmedName || !trimmedRoom) {
      setError('Mohon isi nama preset dan nama ruangan terlebih dahulu.');
      return;
    }
    onSave(trimmedName, trimmedRoom);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="save-room-title"
    >
      <div className="w-full max-w-md bg-white border border-[#D8DDE4] rounded-2xl p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="save-room-title" className="text-lg font-semibold text-[#111827]">
              Simpan Preset Ruangan
            </h2>
            <p className="text-xs text-[#526071] mt-1">
              {profile.brand} {profile.model} · {MODE_META[state.mode].shortLabel}{' '}
              {formatTemp(state.temp, profile.hasHalfDegree)}°C · Kipas {FAN_LABELS[state.fan].label}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog simpan ruangan"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#111827] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4" noValidate>
          <div>
            <label htmlFor="preset-name-input" className="block text-xs font-medium text-[#334155] mb-1.5">
              Nama Preset
            </label>
            <input
              id="preset-name-input"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="Contoh: Mode Dingin Malam"
              autoFocus
              className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] bg-white text-sm text-[#111827] placeholder:text-[#94A3B8] focus:border-[#1D4ED8]"
            />
          </div>

          <div>
            <label htmlFor="preset-room-input" className="block text-xs font-medium text-[#334155] mb-1.5">
              Nama Ruangan
            </label>
            <input
              id="preset-room-input"
              type="text"
              value={roomLabel}
              onChange={(e) => {
                setRoomLabel(e.target.value);
                if (error) setError('');
              }}
              placeholder="Contoh: Kamar Tidur Anak"
              className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] bg-white text-sm text-[#111827] placeholder:text-[#94A3B8] focus:border-[#1D4ED8]"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-[#D8DDE4] text-sm font-medium text-[#334155] hover:bg-[#F8FAFC] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#1D4ED8] text-sm font-medium text-white hover:bg-[#1E40AF] cursor-pointer"
            >
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
