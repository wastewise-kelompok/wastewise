import { useMemo, useState } from 'react';
import { Minus, Plus, Sparkles } from 'lucide-react';
import { CALCULATOR_ITEMS, CALCULATOR_PRESETS } from '../data/wasteCatalog';
import {
  CalculatorCounts,
  RecapData,
  Timeframe,
} from '../types/waste';
import { calculateCalculatorImpact, formatWeight } from '../utils/metrics';

interface CalculatorTabProps {
  counts: CalculatorCounts;
  recap: RecapData;
  onUpdateCount: (itemId: string, count: number) => void;
  onApplyPreset: (counts: CalculatorCounts) => void;
  onOpenRecap: () => void;
}

export function CalculatorTab({
  counts,
  recap,
  onUpdateCount,
  onApplyPreset,
  onOpenRecap,
}: CalculatorTabProps) {
  const [timeframe, setTimeframe] = useState<Timeframe>('weekly');

  const impact = useMemo(
    () => calculateCalculatorImpact(counts, timeframe),
    [counts, timeframe]
  );

  const weeklyImpact = useMemo(
    () => calculateCalculatorImpact(counts, 'weekly'),
    [counts]
  );

  const timeframeLabel =
    timeframe === 'weekly'
      ? 'Per Minggu'
      : timeframe === 'monthly'
      ? 'Per Bulan (×4,33)'
      : 'Per Tahun (×52)';

  return (
    <section className="space-y-6">
      {/* Header & Presets */}
      <div className="bg-white rounded-2xl border border-sage-200 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl font-extrabold text-sage-900">
            Kalkulator Pengurangan Sampah Sekali Pakai
          </h2>
          <p className="text-sm text-slate-600">
            Atur jumlah barang sekali pakai yang berhasil Anda hindari setiap minggu untuk menghitung Waste Summary & emisi karbon yang dicegah.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {CALCULATOR_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onApplyPreset(preset.counts)}
              className="min-h-[40px] px-3.5 py-2 rounded-xl border border-sage-200 bg-sage-50 hover:bg-sage-100 text-sage-900 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main 12-Col Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive Calculator Controls */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-sage-200 p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-sage-900">
              Barang Dihindari per Minggu
            </h3>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {weeklyImpact.totalPcs} pcs / minggu
            </span>
          </div>

          <div className="divide-y divide-sage-100">
            {CALCULATOR_ITEMS.map((item) => {
              const qty = counts[item.id] ?? 0;
              const weeklyGrams = qty * item.gramsPerUnit;
              return (
                <div key={item.id} className="py-4 first:pt-0 last:pb-0 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold text-slate-900">
                        {item.name}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {item.alternativeTip} · {item.gramsPerUnit} g/{item.unitLabel}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        aria-label={`Kurangi ${item.name}`}
                        onClick={() => onUpdateCount(item.id, Math.max(0, qty - 1))}
                        className="w-9 h-9 rounded-lg border border-sage-200 bg-white hover:bg-sage-50 flex items-center justify-center text-sage-900 cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-12 text-center text-sm font-extrabold font-mono tabular-nums text-sage-900">
                        {qty}
                      </span>
                      <button
                        type="button"
                        aria-label={`Tambah ${item.name}`}
                        onClick={() =>
                          onUpdateCount(item.id, Math.min(item.maxWeekly, qty + 1))
                        }
                        className="w-9 h-9 rounded-lg border border-sage-200 bg-white hover:bg-sage-50 flex items-center justify-center text-sage-900 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={0}
                      max={item.maxWeekly}
                      value={qty}
                      aria-label={`Slider ${item.name}`}
                      onChange={(e) =>
                        onUpdateCount(item.id, Number(e.target.value))
                      }
                      className="flex-1 accent-sage-700 cursor-pointer h-2"
                    />
                    <span className="text-xs font-mono tabular-nums text-slate-600 w-20 text-right shrink-0">
                      {formatWeight(weeklyGrams)}/mgg
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Waste Summary Output */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-sage-900 text-white rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-emerald-300">
                  Waste Summary
                </div>
                <h3 className="text-lg font-extrabold mt-0.5">
                  Proyeksi Dampak Nyata
                </h3>
              </div>

              {/* Segmented Timeframe Selector */}
              <div className="flex items-center gap-1 p-1 rounded-xl bg-white/10">
                {(
                  [
                    { id: 'weekly', label: 'Minggu' },
                    { id: 'monthly', label: 'Bulan' },
                    { id: 'yearly', label: 'Tahun' },
                  ] as const
                ).map((tf) => (
                  <button
                    key={tf.id}
                    type="button"
                    onClick={() => setTimeframe(tf.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      timeframe === tf.id
                        ? 'bg-white text-sage-950'
                        : 'text-sage-100 hover:text-white'
                    }`}
                  >
                    {tf.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="text-xs text-sage-200 font-medium">
              Estimasi akumulasi {timeframeLabel}
            </div>

            {/* 3 Key Impact Numbers */}
            <div className="grid grid-cols-3 gap-3 pt-1">
              <div className="rounded-xl bg-white/10 border border-white/10 p-3.5">
                <div className="text-2xl font-extrabold font-mono tabular-nums">
                  {impact.totalPcs.toLocaleString('id-ID')}
                </div>
                <div className="text-[11px] text-sage-200 mt-1">
                  pcs dihindari
                </div>
              </div>

              <div className="rounded-xl bg-white/10 border border-white/10 p-3.5">
                <div className="text-2xl font-extrabold font-mono tabular-nums text-emerald-300">
                  {impact.totalKg.toLocaleString('id-ID', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </div>
                <div className="text-[11px] text-sage-200 mt-1">
                  kg dicegah
                </div>
              </div>

              <div className="rounded-xl bg-white/10 border border-white/10 p-3.5">
                <div className="text-2xl font-extrabold font-mono tabular-nums text-amber-300">
                  {impact.totalCo2Kg.toLocaleString('id-ID', {
                    minimumFractionDigits: 1,
                    maximumFractionDigits: 1,
                  })}
                </div>
                <div className="text-[11px] text-sage-200 mt-1">
                  kg CO₂e
                </div>
              </div>
            </div>

            {/* Real-World Equivalencies */}
            <div className="rounded-xl bg-white/5 border border-white/10 p-4 space-y-2 text-xs text-sage-100">
              <div className="font-bold text-white">Kesetaraan Ekologis:</div>
              <div className="flex items-center justify-between">
                <span>Serapan karbon pohon dewasa / tahun</span>
                <span className="font-mono tabular-nums font-bold text-emerald-300">
                  {impact.treesEquivalent.toLocaleString('id-ID', {
                    minimumFractionDigits: 1,
                    maximumFractionDigits: 1,
                  })}{' '}
                  pohon
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Emisi perjalanan sepeda motor dihemat</span>
                <span className="font-mono tabular-nums font-bold text-amber-300">
                  {Math.round(impact.kmMotorEquivalent).toLocaleString('id-ID')} km
                </span>
              </div>
            </div>
          </div>

          {/* Combined Summary + Recap CTA */}
          <div className="bg-white rounded-2xl border border-sage-200 p-5 sm:p-6 space-y-4">
            <h3 className="text-base font-bold text-sage-900">
              Gabungan Log Pemilahan + Pengurangan
            </h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between py-1 border-b border-sage-100">
                <span className="text-slate-600">Sampah terpilah (7 hari)</span>
                <span className="font-mono tabular-nums font-bold text-sage-800">
                  {formatWeight(recap.sortedGrams7Days)}
                </span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-sage-100">
                <span className="text-slate-600">Plastik sekali pakai dicegah / mgg</span>
                <span className="font-mono tabular-nums font-bold text-emerald-700">
                  {weeklyImpact.totalKg.toLocaleString('id-ID', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{' '}
                  kg
                </span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-800 font-semibold">
                  Total beban TPA berkurang / mgg
                </span>
                <span className="font-mono tabular-nums font-extrabold text-sage-900">
                  {formatWeight(recap.sortedGrams7Days + weeklyImpact.totalKg * 1000)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenRecap}
              className="w-full min-h-[48px] py-3 px-4 rounded-xl bg-sage-700 hover:bg-sage-800 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Tampilkan di WasteWise Recap 9:16</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
