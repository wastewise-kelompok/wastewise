import { useCallback, useEffect, useState } from 'react';
import {
  createEmptyPersistedState,
  createSamplePersistedState,
  formatLocalDateKey,
} from '../data/wasteCatalog';
import {
  WasteCatalogItem,
  WasteLogEntry,
  WasteWisePersistedState,
} from '../types/waste';

const STORAGE_KEY = 'wastewise_store_v1';

function loadInitialState(): WasteWisePersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<WasteWisePersistedState>;
      if (parsed && Array.isArray(parsed.logs) && parsed.habitsByDate) {
        return {
          logs: parsed.logs,
          habitsByDate: parsed.habitsByDate,
          calculatorWeeklyCounts:
            parsed.calculatorWeeklyCounts ?? createSamplePersistedState().calculatorWeeklyCounts,
          householdName: parsed.householdName || 'Rumah Hijauku',
        };
      }
    }
  } catch {
    // Fall back to sample seed
  }
  return createSamplePersistedState();
}

export function useWasteWiseStore() {
  const [state, setState] = useState<WasteWisePersistedState>(() => loadInitialState());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [state]);

  const todayKey = formatLocalDateKey(new Date());

  const logWasteItem = useCallback(
    (
      item: WasteCatalogItem,
      quantity: number,
      source: 'quick' | 'ai' = 'quick'
    ) => {
      const now = new Date();
      const dateKey = formatLocalDateKey(now);
      const timestamp = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;
      const safeQty = Math.max(1, Math.min(99, quantity));
      const newEntry: WasteLogEntry = {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        date: dateKey,
        timestamp,
        itemId: item.id,
        itemName: item.name,
        category: item.category,
        quantity: safeQty,
        unitWeightGrams: item.unitWeightGrams,
        totalGrams: item.unitWeightGrams * safeQty,
        sorted: item.category !== 'residu',
        source,
      };
      setState((prev) => ({
        ...prev,
        logs: [newEntry, ...prev.logs],
      }));
      return newEntry;
    },
    []
  );

  const toggleLogSorted = useCallback((logId: string) => {
    setState((prev) => ({
      ...prev,
      logs: prev.logs.map((log) =>
        log.id === logId ? { ...log, sorted: !log.sorted } : log
      ),
    }));
  }, []);

  const deleteLogEntry = useCallback((logId: string) => {
    setState((prev) => ({
      ...prev,
      logs: prev.logs.filter((log) => log.id !== logId),
    }));
  }, []);

  const toggleHabit = useCallback(
    (habitId: string, dateKey: string = todayKey) => {
      setState((prev) => {
        const currentDay = prev.habitsByDate[dateKey] ?? {};
        return {
          ...prev,
          habitsByDate: {
            ...prev.habitsByDate,
            [dateKey]: {
              ...currentDay,
              [habitId]: !currentDay[habitId],
            },
          },
        };
      });
    },
    [todayKey]
  );

  const updateCalculatorCount = useCallback((itemId: string, count: number) => {
    setState((prev) => ({
      ...prev,
      calculatorWeeklyCounts: {
        ...prev.calculatorWeeklyCounts,
        [itemId]: Math.max(0, count),
      },
    }));
  }, []);

  const applyCalculatorPreset = useCallback((counts: Record<string, number>) => {
    setState((prev) => ({
      ...prev,
      calculatorWeeklyCounts: { ...counts },
    }));
  }, []);

  const setHouseholdName = useCallback((name: string) => {
    setState((prev) => ({
      ...prev,
      householdName: name,
    }));
  }, []);

  const loadSampleData = useCallback(() => {
    setState(createSamplePersistedState());
  }, []);

  const resetAllData = useCallback(() => {
    setState(createEmptyPersistedState());
  }, []);

  const importJsonData = useCallback((rawJson: string): boolean => {
    try {
      const parsed = JSON.parse(rawJson) as Partial<WasteWisePersistedState>;
      if (!parsed || !Array.isArray(parsed.logs) || typeof parsed.habitsByDate !== 'object') {
        return false;
      }
      setState({
        logs: parsed.logs,
        habitsByDate: parsed.habitsByDate ?? {},
        calculatorWeeklyCounts:
          parsed.calculatorWeeklyCounts ?? createEmptyPersistedState().calculatorWeeklyCounts,
        householdName: parsed.householdName || 'Rumah Hijauku',
      });
      return true;
    } catch {
      return false;
    }
  }, []);

  return {
    state,
    todayKey,
    logWasteItem,
    toggleLogSorted,
    deleteLogEntry,
    toggleHabit,
    updateCalculatorCount,
    applyCalculatorPreset,
    setHouseholdName,
    loadSampleData,
    resetAllData,
    importJsonData,
  };
}
