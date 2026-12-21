import { useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';
import type { AcRemoteProfile } from '../types/ac';
import { filterProfiles } from '../utils/acState';

const CATEGORIES = ['Semua', 'Split', 'Cassette', 'Portable', 'Window'] as const;

interface AcBrandSidebarProps {
  profiles: AcRemoteProfile[];
  selectedId: string;
  query: string;
  category: string;
  onQueryChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onSelectProfile: (profileId: string) => void;
}

const SHELL_SWATCH: Record<AcRemoteProfile['shellTheme'], string> = {
  pearl: 'bg-[#F8FAFC] border-[#CBD5E1]',
  porcelain: 'bg-[#F3F4F1] border-[#CBD2C8]',
  'cool-white': 'bg-[#F1F5F9] border-[#B6C2D2]',
  ivory: 'bg-[#F7F6F0] border-[#D0CCC0]',
  'light-gray': 'bg-[#E5E7EB] border-[#B6BDC7]',
  graphite: 'bg-[#262B33] border-[#3E4652]',
  'pebble-dark': 'bg-[#1E232B] border-[#363E4A]',
  'dual-slate': 'bg-[#475569] border-[#334155]',
  'universal-silver': 'bg-[#D6DCE3] border-[#9AA5B4]',
};

export function AcBrandSidebar({
  profiles,
  selectedId,
  query,
  category,
  onQueryChange,
  onCategoryChange,
  onSelectProfile,
}: AcBrandSidebarProps) {
  const filtered = filterProfiles(profiles, query, category);
  const activeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    activeBtnRef.current?.scrollIntoView({ behavior: 'auto', block: 'nearest', inline: 'nearest' });
  }, [selectedId]);

  return (
    <section
      aria-label="Daftar jenis dan merek AC"
      className="bg-white border border-[#D8DDE4] rounded-2xl p-4 lg:p-5 flex flex-col gap-3.5"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-[15px] font-semibold text-[#111827] tracking-tight">Jenis & Merek AC</h2>
        <span className="text-xs font-mono tabular-nums text-[#64748B]">{filtered.length} model</span>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <label htmlFor="ac-search-input" className="sr-only">
          Cari merek atau model AC
        </label>
        <input
          id="ac-search-input"
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Cari merek, kode remot..."
          className="w-full h-10 pl-9 pr-9 rounded-lg border border-[#D8DDE4] bg-[#F8FAFC] text-sm text-[#111827] placeholder:text-[#64748B] focus:bg-white focus:border-[#1D4ED8] transition-colors"
        />
        {query && (
          <button
            type="button"
            onClick={() => onQueryChange('')}
            aria-label="Hapus pencarian AC"
            className="w-8 h-8 flex items-center justify-center rounded-md text-[#64748B] hover:text-[#111827] absolute right-1 top-1/2 -translate-y-1/2"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Interactive Category Segmented Filter */}
      <div
        role="group"
        aria-label="Filter jenis AC"
        className="flex items-center gap-1.5 flex-nowrap lg:flex-wrap overflow-x-auto pb-0.5 lg:pb-0 remote-scroll"
      >
        {CATEGORIES.map((item) => {
          const active = category === item;
          return (
            <button
              key={item}
              type="button"
              onClick={() => onCategoryChange(item)}
              aria-pressed={active}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#111827] text-white'
                  : 'bg-[#F2F4F7] text-[#475569] hover:bg-[#E2E8F0] hover:text-[#111827]'
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>

      {/* List: Horizontal scroll on mobile/tablet, vertical list on desktop */}
      {filtered.length === 0 ? (
        <div className="py-6 px-3 text-center rounded-xl bg-[#F8FAFC] border border-dashed border-[#CBD5E1]">
          <p className="text-sm font-medium text-[#334155]">Model tidak ditemukan</p>
          <p className="text-xs text-[#64748B] mt-1">Ubah kata kunci atau pilih kategori Semua.</p>
          <button
            type="button"
            onClick={() => {
              onQueryChange('');
              onCategoryChange('Semua');
            }}
            className="mt-3 px-3 py-1.5 text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
          >
            Reset filter
          </button>
        </div>
      ) : (
        <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-y-auto lg:max-h-[488px] pb-1 lg:pb-0 remote-scroll">
          {filtered.map((profile) => {
            const selected = profile.id === selectedId;
            return (
              <button
                key={profile.id}
                ref={selected ? activeBtnRef : null}
                type="button"
                onClick={() => onSelectProfile(profile.id)}
                aria-current={selected ? 'true' : undefined}
                className={`group shrink-0 lg:shrink w-[205px] lg:w-full text-left px-3.5 py-3 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
                  selected
                    ? 'bg-[#EFF6FF] border-[#93C5FD]'
                    : 'bg-white border-[#E2E8F0] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`w-4 h-7 rounded-[4px] border shrink-0 mt-0.5 ${SHELL_SWATCH[profile.shellTheme]}`}
                />
                <span className="min-w-0 flex-1">
                  <span
                    className={`block text-sm font-semibold truncate ${
                      selected ? 'text-[#1D4ED8]' : 'text-[#111827]'
                    }`}
                  >
                    {profile.brand}
                  </span>
                  <span className="block text-xs text-[#526071] truncate mt-0.5">
                    {profile.categoryDetail}
                  </span>
                  <span className="block text-[11px] font-mono tabular-nums text-[#64748B] mt-1">
                    {profile.minTemp}–{profile.maxTemp}°C · {profile.remoteCode}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
