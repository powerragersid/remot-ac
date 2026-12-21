import { useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import type { UniversalCodeEntry } from '../types/ac';
import { filterUniversalCodes } from '../utils/acState';

interface UniversalCodesViewProps {
  entries: UniversalCodeEntry[];
  activeUniversalCode: string;
  onApplyCode: (entry: UniversalCodeEntry, code: string) => void;
}

export function UniversalCodesView({
  entries,
  activeUniversalCode,
  onApplyCode,
}: UniversalCodesViewProps) {
  const [query, setQuery] = useState('');
  const filtered = filterUniversalCodes(entries, query);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#D8DDE4] pb-5">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-bold text-[#111827] tracking-tight">
            Database Kode Remot Universal
          </h1>
          <p className="text-sm text-[#526071] mt-1 max-w-2xl">
            Daftar kode pasangan ala K-1028E untuk berbagai merek AC di Indonesia. Pilih kode untuk langsung memuatnya ke simulator remot.
          </p>
        </div>

        <div className="relative w-full sm:w-[290px]">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <label htmlFor="universal-code-search" className="sr-only">
            Cari merek atau nomor kode universal
          </label>
          <input
            id="universal-code-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari Polytron, 740, LG..."
            className="w-full h-10 pl-9 pr-9 rounded-lg border border-[#D8DDE4] bg-white text-sm text-[#111827] placeholder:text-[#64748B] focus:border-[#1D4ED8]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Hapus pencarian kode"
              className="w-8 h-8 flex items-center justify-center rounded-md text-[#64748B] hover:text-[#111827] absolute right-1 top-1/2 -translate-y-1/2"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-dashed border-[#CBD5E1] rounded-2xl py-12 px-4 text-center">
          <p className="text-base font-semibold text-[#111827]">Kode merek tidak ditemukan</p>
          <p className="text-sm text-[#526071] mt-1">
            Coba cari dengan nama merek lain seperti Daikin, Sharp, Gree, Polytron, atau angka kode 3 digit.
          </p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="mt-4 px-4 py-2 rounded-lg bg-[#111827] text-white text-xs font-medium hover:bg-[#1E293B] cursor-pointer"
          >
            Tampilkan Semua Merek
          </button>
        </div>
      ) : (
        <div className="bg-white border border-[#D8DDE4] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                  <th className="py-3 px-4 sm:px-5">Merek AC</th>
                  <th className="py-3 px-4">Asal</th>
                  <th className="py-3 px-4">Kode Universal (K-1028E)</th>
                  <th className="py-3 px-4 hidden md:table-cell">Catatan Seri</th>
                  <th className="py-3 px-4 sm:px-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F6] text-sm">
                {filtered.map((entry) => {
                  const defaultCode = entry.codes[0];
                  return (
                    <tr key={entry.id} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="py-3.5 px-4 sm:px-5 font-semibold text-[#111827] whitespace-nowrap">
                        {entry.brand}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#526071] whitespace-nowrap">
                        {entry.country}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {entry.codes.map((code) => {
                            const isCurrent = activeUniversalCode === code;
                            return (
                              <button
                                key={code}
                                type="button"
                                onClick={() => onApplyCode(entry, code)}
                                aria-label={`Gunakan kode ${code} untuk ${entry.brand}`}
                                className={`px-2 py-1 rounded border text-xs font-mono tabular-nums cursor-pointer transition-colors ${
                                  isCurrent
                                    ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                                    : 'bg-[#F8FAFC] border-[#CBD5E1] text-[#1E293B] hover:border-[#1D4ED8] hover:text-[#1D4ED8]'
                                }`}
                              >
                                {code}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#526071] hidden md:table-cell max-w-[260px]">
                        {entry.notes}
                      </td>
                      <td className="py-3.5 px-4 sm:px-5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onApplyCode(entry, defaultCode)}
                          aria-label={`Terapkan kode ${entry.brand}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                        >
                          <span>Terapkan</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
