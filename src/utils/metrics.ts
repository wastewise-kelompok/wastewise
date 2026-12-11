import {
  CALCULATOR_ITEMS,
  DAILY_HABITS,
  getRecentDateKeys,
  WASTE_CATEGORIES,
} from '../data/wasteCatalog';
import {
  CalculatorCounts,
  DayMetricPoint,
  EcoPersona,
  RecapData,
  Timeframe,
  WasteCategoryId,
  WasteWisePersistedState,
  WasteSummaryImpact,
} from '../types/waste';

const INDONESIAN_DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export function formatWeight(grams: number): string {
  if (grams >= 1000) {
    return `${(grams / 1000).toLocaleString('id-ID', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} kg`;
  }
  return `${Math.round(grams).toLocaleString('id-ID')} g`;
}

export function calculateCalculatorImpact(
  counts: CalculatorCounts,
  timeframe: Timeframe = 'weekly'
): WasteSummaryImpact {
  const multiplier = timeframe === 'weekly' ? 1 : timeframe === 'monthly' ? 4.33 : 52;
  let totalPcs = 0;
  let totalGrams = 0;
  let totalCo2Kg = 0;

  for (const def of CALCULATOR_ITEMS) {
    const qty = Math.max(0, counts[def.id] ?? 0) * multiplier;
    totalPcs += qty;
    totalGrams += qty * def.gramsPerUnit;
    totalCo2Kg += qty * def.co2PerUnitKg;
  }

  const totalKg = totalGrams / 1000;
  const treesEquivalent = totalCo2Kg / 21.77; // ~21.77 kg CO2 absorbed by 1 mature tree/year
  const kmMotorEquivalent = totalCo2Kg / 0.11; // ~110 g CO2/km average motorcycle

  return {
    totalPcs: Math.round(totalPcs),
    totalKg,
    totalCo2Kg,
    treesEquivalent,
    kmMotorEquivalent,
  };
}

export function computeDayMetric(
  dateKey: string,
  state: WasteWisePersistedState,
  reductionBonusPoints: number
): DayMetricPoint {
  const dayLogs = state.logs.filter((l) => l.date === dateKey);
  const dayHabits = state.habitsByDate[dateKey] ?? {};

  let sortedGrams = 0;
  let residuGrams = 0;
  let itemCount = 0;

  for (const log of dayLogs) {
    itemCount += log.quantity;
    if (log.sorted && log.category !== 'residu') {
      sortedGrams += log.totalGrams;
    } else {
      residuGrams += log.totalGrams;
    }
  }

  const totalGrams = sortedGrams + residuGrams;
  const habitsCompleted = DAILY_HABITS.filter((h) => Boolean(dayHabits[h.id])).length;
  const habitPoints = DAILY_HABITS.reduce(
    (sum, h) => sum + (dayHabits[h.id] ? h.points : 0),
    0
  );

  // Sorting points (max 45)
  let sortingPoints = 0;
  if (totalGrams > 0) {
    const ratio = sortedGrams / totalGrams;
    sortingPoints = Math.round(ratio * 45);
  } else if (habitsCompleted > 0) {
    // Give partial baseline when habits are checked without waste generated
    sortingPoints = 18;
  }

  const hasActivity = totalGrams > 0 || habitsCompleted > 0;
  const rawScore = hasActivity
    ? Math.min(100, sortingPoints + habitPoints + reductionBonusPoints)
    : 0;

  const parsed = new Date(`${dateKey}T12:00:00`);
  const dayShort = INDONESIAN_DAYS[parsed.getDay()] ?? '';
  const dayNumber = String(parsed.getDate());

  return {
    date: dateKey,
    dayShort,
    dayNumber,
    score: rawScore,
    sortedGrams,
    residuGrams,
    totalGrams,
    habitsCompleted,
    totalHabits: DAILY_HABITS.length,
    itemCount,
  };
}

export function getReductionBonusPoints(counts: CalculatorCounts): number {
  const weekly = calculateCalculatorImpact(counts, 'weekly');
  if (weekly.totalPcs >= 40) return 15;
  if (weekly.totalPcs >= 25) return 12;
  if (weekly.totalPcs >= 10) return 8;
  if (weekly.totalPcs > 0) return 5;
  return 0;
}

export function getEcoPersona(score: number): EcoPersona {
  if (score >= 85) {
    return {
      title: 'Pahlawan Nol Sampah',
      subtitle: 'Konsistensi Pemilahan Tertinggi',
      description:
        'Rumah tanggamu menjaga rasio pemilahan sangat tinggi dan konsisten menghindari plastik sekali pakai sepanjang minggu.',
      badgeCode: 'LEVEL 4 · ELITE HIJAU',
    };
  }
  if (score >= 70) {
    return {
      title: 'Pemilah Cermat',
      subtitle: 'Kebiasaan Hijau Terjaga',
      description:
        'Sebagian besar sampah rumah tangga sudah terpilah sebelum masuk tempat pembuangan, dengan kebiasaan hijau yang kuat.',
      badgeCode: 'LEVEL 3 · PEMILAH CERMAT',
    };
  }
  if (score >= 50) {
    return {
      title: 'Penjelajah Hijau',
      subtitle: 'Ritme Pemilahan Berkembang',
      description:
        'Langkahmu memilah organik dan anorganik sudah mulai terbentuk. Tambah 1–2 kebiasaan harian untuk menembus skor 70+.',
      badgeCode: 'LEVEL 2 · PENJELAJAH',
    };
  }
  return {
    title: 'Langkah Awal Hijau',
    subtitle: 'Mulai dari Rumah Hari Ini',
    description:
      'Setiap botol yang dibilas dan sisa sayur yang dipisahkan adalah awal perubahan nyata. Mulai catat item pertamamu hari ini.',
    badgeCode: 'LEVEL 1 · LANGKAH AWAL',
  };
}

export function build7DayTrend(state: WasteWisePersistedState): DayMetricPoint[] {
  const dates = getRecentDateKeys(7);
  const bonus = getReductionBonusPoints(state.calculatorWeeklyCounts);
  return dates.map((d) => computeDayMetric(d, state, bonus));
}

export function buildCategoryBreakdown(state: WasteWisePersistedState, days = 7) {
  const dates = new Set(getRecentDateKeys(days));
  const totals: Record<WasteCategoryId, { grams: number; items: number }> = {
    organik: { grams: 0, items: 0 },
    plastik: { grams: 0, items: 0 },
    kertas: { grams: 0, items: 0 },
    logam_kaca: { grams: 0, items: 0 },
    b3: { grams: 0, items: 0 },
    residu: { grams: 0, items: 0 },
  };

  let grandTotalGrams = 0;

  for (const log of state.logs) {
    if (!dates.has(log.date)) continue;
    totals[log.category].grams += log.totalGrams;
    totals[log.category].items += log.quantity;
    grandTotalGrams += log.totalGrams;
  }

  return (Object.keys(WASTE_CATEGORIES) as WasteCategoryId[])
    .map((catId) => {
      const entry = totals[catId];
      const percentage =
        grandTotalGrams > 0 ? Math.round((entry.grams / grandTotalGrams) * 100) : 0;
      return {
        meta: WASTE_CATEGORIES[catId],
        grams: entry.grams,
        items: entry.items,
        percentage,
      };
    })
    .sort((a, b) => b.grams - a.grams);
}

export function buildRecapData(state: WasteWisePersistedState): RecapData {
  const trend = build7DayTrend(state);
  const breakdown = buildCategoryBreakdown(state, 7);

  let totalGrams7Days = 0;
  let sortedGrams7Days = 0;
  let residuGrams7Days = 0;
  let totalItems7Days = 0;

  for (const day of trend) {
    totalGrams7Days += day.totalGrams;
    sortedGrams7Days += day.sortedGrams;
    residuGrams7Days += day.residuGrams;
    totalItems7Days += day.itemCount;
  }

  const activeDays = trend.filter((d) => d.score > 0);
  const averageGreenScore =
    activeDays.length > 0
      ? Math.round(activeDays.reduce((s, d) => s + d.score, 0) / activeDays.length)
      : 0;

  const todayGreenScore = trend[trend.length - 1]?.score ?? 0;

  const bestDay = trend.reduce((best, curr) =>
    curr.score >= best.score ? curr : best
  );

  const sortedPercentage =
    totalGrams7Days > 0 ? Math.round((sortedGrams7Days / totalGrams7Days) * 100) : 0;

  const topCatCandidate = breakdown.find((b) => b.grams > 0) ?? null;
  const weeklyImpact = calculateCalculatorImpact(
    state.calculatorWeeklyCounts,
    'weekly'
  );

  const startDate = trend[0]?.date.slice(5).replace('-', '/') ?? '';
  const endDate = trend[trend.length - 1]?.date.slice(5).replace('-', '/') ?? '';

  return {
    periodLabel: `7 Hari Terakhir · ${startDate} – ${endDate}`,
    householdName: state.householdName.trim() || 'Rumah Hijauku',
    totalGrams7Days,
    sortedGrams7Days,
    residuGrams7Days,
    totalItems7Days,
    sortedPercentage,
    averageGreenScore,
    todayGreenScore,
    bestDay,
    ecoPersona: getEcoPersona(averageGreenScore),
    topCategory: topCatCandidate,
    weeklyImpact,
    activeDaysCount: activeDays.length,
  };
}
