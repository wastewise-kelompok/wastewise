export type TabId = 'classify' | 'metric' | 'calculator';

export type WasteCategoryId =
  | 'organik'
  | 'plastik'
  | 'kertas'
  | 'logam_kaca'
  | 'b3'
  | 'residu';

export interface WasteCategoryMeta {
  id: WasteCategoryId;
  label: string;
  shortLabel: string;
  binLabel: string;
  accentHex: string;
  textClass: string;
  bgSoftClass: string;
  borderClass: string;
  isRecyclableOrCompostable: boolean;
}

export interface WasteCatalogItem {
  id: string;
  name: string;
  category: WasteCategoryId;
  unitWeightGrams: number;
  guidance: string;
  keywords: string[];
  emoji: string;
}

export interface WasteLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: string; // HH:mm
  itemId: string;
  itemName: string;
  category: WasteCategoryId;
  quantity: number;
  unitWeightGrams: number;
  totalGrams: number;
  sorted: boolean;
  source: 'quick' | 'ai';
}

export interface HabitDefinition {
  id: string;
  title: string;
  subtitle: string;
  points: number;
}

export type DailyHabitsMap = Record<string, Record<string, boolean>>;

export interface CalculatorItemDef {
  id: string;
  name: string;
  unitLabel: string;
  gramsPerUnit: number;
  co2PerUnitKg: number;
  maxWeekly: number;
  alternativeTip: string;
}

export type CalculatorCounts = Record<string, number>;

export type Timeframe = 'weekly' | 'monthly' | 'yearly';

export interface WasteWisePersistedState {
  logs: WasteLogEntry[];
  habitsByDate: DailyHabitsMap;
  calculatorWeeklyCounts: CalculatorCounts;
  householdName: string;
}

export interface DayMetricPoint {
  date: string;
  dayShort: string;
  dayNumber: string;
  score: number;
  sortedGrams: number;
  residuGrams: number;
  totalGrams: number;
  habitsCompleted: number;
  totalHabits: number;
  itemCount: number;
}

export interface EcoPersona {
  title: string;
  subtitle: string;
  description: string;
  badgeCode: string;
}

export interface WasteSummaryImpact {
  totalPcs: number;
  totalKg: number;
  totalCo2Kg: number;
  treesEquivalent: number;
  kmMotorEquivalent: number;
}

export interface RecapData {
  periodLabel: string;
  householdName: string;
  totalGrams7Days: number;
  sortedGrams7Days: number;
  residuGrams7Days: number;
  totalItems7Days: number;
  sortedPercentage: number;
  averageGreenScore: number;
  todayGreenScore: number;
  bestDay: DayMetricPoint;
  ecoPersona: EcoPersona;
  topCategory: {
    meta: WasteCategoryMeta;
    grams: number;
    percentage: number;
    items: number;
  } | null;
  weeklyImpact: WasteSummaryImpact;
  activeDaysCount: number;
}

export type PosterThemeId = 'midnight_eco' | 'sage_forest' | 'warm_terracotta';

export interface PosterThemeConfig {
  id: PosterThemeId;
  name: string;
  subtitle: string;
  bgPrimary: string;
  bgSecondary: string;
  cardBg: string;
  cardBorder: string;
  accent: string;
  accentSecondary: string;
  textPrimary: string;
  textMuted: string;
  swatchColors: [string, string, string];
}

export interface AiPrediction {
  className: string;
  probability: number;
}
