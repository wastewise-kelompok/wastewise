import { BarChart3, Calculator, Camera, Database, Leaf, Sparkles } from 'lucide-react';
import { TabId } from '../types/waste';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  todayScore: number;
  onOpenRecap: () => void;
  onOpenDataModal: () => void;
}

export function Header({
  activeTab,
  onSelectTab,
  todayScore,
  onOpenRecap,
  onOpenDataModal,
}: HeaderProps) {
  const navItems: Array<{ id: TabId; label: string; mobileLabel: string }> = [
    { id: 'classify', label: 'Klasifikasi Sampah', mobileLabel: 'Klasifikasi' },
    { id: 'metric', label: 'Green Metric', mobileLabel: 'Metric' },
    { id: 'calculator', label: 'Kalkulator Dampak', mobileLabel: 'Kalkulator' },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-sage-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('classify')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sage-600 rounded-lg"
          >
            <span className="w-9 h-9 rounded-xl bg-sage-700 text-white flex items-center justify-center shrink-0">
              <Leaf className="w-5 h-5" />
            </span>
            <span className="text-lg font-extrabold tracking-tight text-sage-900">
              WasteWise
            </span>
          </button>

          {/* Zone 2: Clean Single-Line Navigation Links (Desktop) */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden md:flex items-center gap-7"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`relative py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-sage-800'
                      : 'text-slate-600 hover:text-sage-800'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-sage-700 rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary Action + Data Controls */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onSelectTab('metric')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-sage-800 hover:text-sage-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Lihat skor Green Metric hari ini"
            >
              <span className="text-slate-500 font-medium">Skor:</span>
              <span className="font-mono tabular-nums font-bold">{todayScore}/100</span>
            </button>

            <PWAInstallButton variant="header" />

            <button
              type="button"
              onClick={onOpenDataModal}
              title="Kelola Data Lokal"
              aria-label="Kelola Data Lokal"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-sage-200 text-slate-600 hover:bg-sage-50 hover:text-sage-800 transition-colors cursor-pointer"
            >
              <Database className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onOpenRecap}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-sage-700 hover:bg-sage-800 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98]"
            >
              <Sparkles className="w-4 h-4" />
              <span>WasteWise Recap</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Navigasi Bawah"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-sage-200 grid grid-cols-4 h-16"
      >
        <button
          type="button"
          onClick={() => onSelectTab('classify')}
          className={`flex flex-col items-center justify-center gap-1 min-h-[44px] text-[11px] font-semibold transition-colors ${
            activeTab === 'classify' ? 'text-sage-700' : 'text-slate-500'
          }`}
        >
          <Camera className="w-5 h-5" />
          <span>Klasifikasi</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('metric')}
          className={`flex flex-col items-center justify-center gap-1 min-h-[44px] text-[11px] font-semibold transition-colors ${
            activeTab === 'metric' ? 'text-sage-700' : 'text-slate-500'
          }`}
        >
          <BarChart3 className="w-5 h-5" />
          <span>Metric</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('calculator')}
          className={`flex flex-col items-center justify-center gap-1 min-h-[44px] text-[11px] font-semibold transition-colors ${
            activeTab === 'calculator' ? 'text-sage-700' : 'text-slate-500'
          }`}
        >
          <Calculator className="w-5 h-5" />
          <span>Kalkulator</span>
        </button>

        <button
          type="button"
          onClick={onOpenRecap}
          className="flex flex-col items-center justify-center gap-1 min-h-[44px] text-[11px] font-bold text-sage-800"
        >
          <Sparkles className="w-5 h-5 text-amber-600" />
          <span>Recap</span>
        </button>
      </nav>
    </>
  );
}
