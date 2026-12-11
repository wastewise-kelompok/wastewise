import { useMemo, useState } from 'react';
import { CalculatorTab } from './components/CalculatorTab';
import { ClassifyTab } from './components/ClassifyTab';
import { DataModal } from './components/DataModal';
import { Header } from './components/Header';
import { MetricTab } from './components/MetricTab';
import { OfflineIndicator } from './components/OfflineIndicator';
import { RecapModal } from './components/RecapModal';
import { useWasteWiseStore } from './hooks/useWasteWiseStore';
import { TabId } from './types/waste';
import { buildRecapData } from './utils/metrics';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('classify');
  const [isRecapOpen, setIsRecapOpen] = useState(false);
  const [isDataModalOpen, setIsDataModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const {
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
  } = useWasteWiseStore();

  const recap = useMemo(() => buildRecapData(state), [state]);

  const todayLogs = useMemo(
    () => state.logs.filter((log) => log.date === todayKey),
    [state.logs, todayKey]
  );

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9F6] text-[#1E2923] pb-24 md:pb-12">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        todayScore={recap.todayGreenScore}
        onOpenRecap={() => setIsRecapOpen(true)}
        onOpenDataModal={() => setIsDataModalOpen(true)}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6">
        {activeTab === 'classify' && (
          <ClassifyTab
            todayLogs={todayLogs}
            onLogWaste={logWasteItem}
            onToggleLogSorted={toggleLogSorted}
            onDeleteLog={deleteLogEntry}
            onNotify={showToast}
          />
        )}

        {activeTab === 'metric' && (
          <MetricTab
            state={state}
            todayKey={todayKey}
            recap={recap}
            onToggleHabit={toggleHabit}
            onOpenRecap={() => setIsRecapOpen(true)}
          />
        )}

        {activeTab === 'calculator' && (
          <CalculatorTab
            counts={state.calculatorWeeklyCounts}
            recap={recap}
            onUpdateCount={updateCalculatorCount}
            onApplyPreset={applyCalculatorPreset}
            onOpenRecap={() => setIsRecapOpen(true)}
          />
        )}
      </main>

      <RecapModal
        isOpen={isRecapOpen}
        onClose={() => setIsRecapOpen(false)}
        recap={recap}
        householdName={state.householdName}
        onChangeHouseholdName={setHouseholdName}
        onNotify={showToast}
      />

      <DataModal
        isOpen={isDataModalOpen}
        onClose={() => setIsDataModalOpen(false)}
        state={state}
        onLoadSample={loadSampleData}
        onResetAll={resetAllData}
        onImportJson={importJsonData}
        onNotify={showToast}
      />

      <OfflineIndicator />

      {/* Non-intrusive Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 right-4 left-4 sm:left-auto sm:max-w-sm z-50 rounded-xl bg-sage-900 text-white px-4 py-3 text-xs sm:text-sm font-semibold shadow-lg border border-white/10"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
