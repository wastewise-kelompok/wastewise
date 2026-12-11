import { useMemo, useState } from 'react';
import { ArrowRight, Check, Sparkles } from 'lucide-react';
import { DAILY_HABITS } from '../data/wasteCatalog';
import {
  DayMetricPoint,
  RecapData,
  WasteWisePersistedState,
} from '../types/waste';
import {
  build7DayTrend,
  buildCategoryBreakdown,
  formatWeight,
  getEcoPersona,
  getReductionBonusPoints,
} from '../utils/metrics';

interface MetricTabProps {
  state: WasteWisePersistedState;
  todayKey: string;
  recap: RecapData;
  onToggleHabit: (habitId: string) => void;
  onOpenRecap: () => void;
}

export function MetricTab({
  state,
  todayKey,
  recap,
  onToggleHabit,
  onOpenRecap,
}: MetricTabProps) {
  const trend = useMemo(() => build7DayTrend(state), [state]);
  const breakdown = useMemo(() => buildCategoryBreakdown(state, 7), [state]);
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(6);

  const todayPoint: DayMetricPoint = trend[trend.length - 1];
  const focusedDay: DayMetricPoint = trend[selectedDayIndex] ?? todayPoint;
  const todayHabits = state.habitsByDate[todayKey] ?? {};

  const reductionBonus = getReductionBonusPoints(state.calculatorWeeklyCounts);
  const sortingPoints =
    todayPoint.totalGrams > 0
      ? Math.round((todayPoint.sortedGrams / todayPoint.totalGrams) * 45)
      : todayPoint.habitsCompleted > 0
      ? 18
      : 0;
  const habitPoints = DAILY_HABITS.reduce(
    (sum, h) => sum + (todayHabits[h.id] ? h.points : 0),
    0
  );

  const todayPersona = getEcoPersona(todayPoint.score);

  // Radial gauge math
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset =
    circumference - (Math.min(100, todayPoint.score) / 100) * circumference;

  const maxDayGrams = Math.max(
    400,
    ...trend.map((d) => d.totalGrams)
  );

  return (
    <section className="space-y-6">
      {/* WasteWise Recap Editorial Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-sage-900 via-sage-800 to-emerald-900 text-white p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="text-xs font-semibold text-emerald-300">
            {recap.periodLabel} · {recap.ecoPersona.title}
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-balance">
            Lihat WasteWise Recap Minggu Ini & Buat Kartu Poster HD 9:16
          </h2>
          <p className="text-sm text-sage-100/90 leading-relaxed">
            Rangkuman interaktif ala Spotify Wrapped berisi jejak sampah terkelola, Eco Persona rumah tangga, kategori #1, dan poster siap bagikan ke Instagram Story atau WhatsApp.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenRecap}
          className="min-h-[48px] px-5 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-sage-950 font-extrabold text-sm flex items-center justify-center gap-2 shrink-0 transition-colors cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>Buka WasteWise Recap</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Top Row: Score Gauge + 7-Day Interactive Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Green Metric Score Card */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-sage-200 p-6 flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-xs font-semibold text-slate-500">
                Green Metric Hari Ini
              </div>
              <h3 className="text-xl font-extrabold text-sage-900 mt-0.5">
                {todayPersona.title}
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                {todayPersona.description}
              </p>
            </div>

            {/* Radial Progress Gauge */}
            <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
              <svg className="w-32 h-32 -rotate-90" viewBox="0 0 140 140">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#E6EFE6"
                  strokeWidth="12"
                />
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#3D7A4E"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-extrabold font-mono tabular-nums text-sage-900 leading-none">
                  {todayPoint.score}
                </span>
                <span className="text-[11px] font-mono text-slate-500 mt-1">
                  / 100
                </span>
              </div>
            </div>
          </div>

          {/* 3-Factor Formula Breakdown */}
          <div className="space-y-3 pt-2 border-t border-sage-100">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">
                  Rasio Pemilahan Sampah
                </span>
                <span className="font-mono tabular-nums font-bold text-sage-800">
                  {sortingPoints}/45
                </span>
              </div>
              <div className="h-2 rounded-full bg-sage-100 overflow-hidden">
                <div
                  className="h-full bg-sage-600 rounded-full transition-all duration-300"
                  style={{ width: `${(sortingPoints / 45) * 100}%` }}
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">
                  Kebiasaan Hijau Harian
                </span>
                <span className="font-mono tabular-nums font-bold text-sage-800">
                  {habitPoints}/40
                </span>
              </div>
              <div className="h-2 rounded-full bg-sage-100 overflow-hidden">
                <div
                  className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                  style={{ width: `${(habitPoints / 40) * 100}%` }}
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">
                  Bonus Pengurangan Sekali Pakai
                </span>
                <span className="font-mono tabular-nums font-bold text-sage-800">
                  {reductionBonus}/15
                </span>
              </div>
              <div className="h-2 rounded-full bg-sage-100 overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full transition-all duration-300"
                  style={{ width: `${(reductionBonus / 15) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 7-Day Trend Bar Chart */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-sage-200 p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-bold text-sage-900">
                Tren Green Metric & Pemilahan (7 Hari)
              </h3>
              <p className="text-xs text-slate-500">
                Ketuk salah satu hari untuk memeriksa detail berat terpilah vs residu.
              </p>
            </div>
            <div className="text-xs font-mono tabular-nums text-sage-800 font-semibold">
              Rata-rata: {recap.averageGreenScore}/100
            </div>
          </div>

          {/* Interactive 7-Day Bars */}
          <div className="grid grid-cols-7 gap-2 sm:gap-3 pt-4 pb-1 items-end h-48">
            {trend.map((day, idx) => {
              const isSelected = idx === selectedDayIndex;
              const scoreHeight = Math.max(8, day.score);
              const weightRatio = Math.min(100, Math.round((day.totalGrams / maxDayGrams) * 100));
              return (
                <button
                  key={day.date}
                  type="button"
                  onClick={() => setSelectedDayIndex(idx)}
                  className={`flex flex-col items-center justify-end h-full gap-1.5 rounded-xl p-1.5 transition-colors cursor-pointer ${
                    isSelected ? 'bg-sage-50 ring-1 ring-sage-300' : 'hover:bg-sage-50/60'
                  }`}
                >
                  <span className="text-[11px] font-mono tabular-nums font-bold text-sage-900">
                    {day.score}
                  </span>
                  <div className="w-full max-w-[32px] flex-1 flex items-end justify-center gap-1">
                    <div
                      className={`w-3.5 rounded-t-md transition-all duration-300 ${
                        isSelected ? 'bg-sage-700' : 'bg-sage-500'
                      }`}
                      style={{ height: `${scoreHeight}%` }}
                      title={`Skor ${day.score}/100`}
                    />
                    <div
                      className="w-2 rounded-t-md bg-amber-400/80 transition-all duration-300"
                      style={{ height: `${Math.max(4, weightRatio)}%` }}
                      title={`Berat ${formatWeight(day.totalGrams)}`}
                    />
                  </div>
                  <div className="text-center leading-tight">
                    <div className="text-[11px] font-bold text-slate-700">
                      {day.dayShort}
                    </div>
                    <div className="text-[10px] font-mono tabular-nums text-slate-400">
                      {day.dayNumber}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Day Detail Bar */}
          <div className="rounded-xl bg-sage-50 border border-sage-100 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="font-bold text-sage-900">
              {focusedDay.dayShort}, {focusedDay.date}
            </div>
            <div className="flex flex-wrap items-center gap-4 font-mono tabular-nums text-slate-700">
              <span>Skor: {focusedDay.score}/100</span>
              <span className="text-emerald-700">
                Terpilah: {formatWeight(focusedDay.sortedGrams)}
              </span>
              <span className="text-slate-500">
                Residu: {formatWeight(focusedDay.residuGrams)}
              </span>
              <span>
                Kebiasaan: {focusedDay.habitsCompleted}/{focusedDay.totalHabits}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Daily Habits Checklist + 7-Day Category Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Daily Habits Checklist */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-sage-200 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-bold text-sage-900">
                Kebiasaan Hijau Hari Ini
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Centang kebiasaan yang sudah dilakukan hari ini untuk meningkatkan Skor Green Metric.
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums font-bold text-sage-800">
              {todayPoint.habitsCompleted}/{DAILY_HABITS.length} selesai
            </span>
          </div>

          <div className="divide-y divide-sage-100">
            {DAILY_HABITS.map((habit) => {
              const checked = Boolean(todayHabits[habit.id]);
              return (
                <button
                  key={habit.id}
                  type="button"
                  onClick={() => onToggleHabit(habit.id)}
                  className="w-full min-h-[60px] py-3 flex items-center justify-between gap-4 text-left hover:bg-sage-50/60 px-2 rounded-xl transition-colors cursor-pointer"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <span
                      className={`mt-0.5 w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                        checked
                          ? 'bg-sage-700 border-sage-700 text-white'
                          : 'bg-white border-sage-300 text-transparent'
                      }`}
                    >
                      <Check className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <div
                        className={`text-sm font-semibold ${
                          checked ? 'text-sage-900' : 'text-slate-800'
                        }`}
                      >
                        {habit.title}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {habit.subtitle}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-mono tabular-nums font-semibold text-sage-700 shrink-0">
                    +{habit.points} poin
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 7-Day Category Distribution */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-sage-200 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-sage-900">
                Komposisi Sampah (7 Hari)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Distribusi berat sampah berdasarkan kategori pemilahan.
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums font-bold text-slate-700">
              {formatWeight(recap.totalGrams7Days)}
            </span>
          </div>

          <div className="space-y-3.5 pt-1">
            {breakdown.map((row) => (
              <div key={row.meta.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">
                    {row.meta.label}
                  </span>
                  <span className="font-mono tabular-nums text-slate-600">
                    {formatWeight(row.grams)} · {row.percentage}%
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-sage-100 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${row.percentage}%`,
                      backgroundColor: row.meta.accentHex,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
