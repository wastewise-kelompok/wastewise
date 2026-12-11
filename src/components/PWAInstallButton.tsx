import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'full';
}

export function PWAInstallButton({ variant = 'header' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={
          variant === 'full'
            ? 'w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-sage-700 hover:bg-sage-800 text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors'
            : 'min-h-[40px] px-3 py-2 rounded-xl border border-sage-200 bg-sage-50 hover:bg-sage-100 text-sage-900 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors'
        }
      >
        <Download className="w-4 h-4" />
        <span>Pasang App</span>
      </button>
    );
  }

  if (isIOS || variant === 'full') {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          className={
            variant === 'full'
              ? 'w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-sage-200 bg-sage-50 hover:bg-sage-100 text-sage-900 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors'
              : 'min-h-[40px] px-3 py-2 rounded-xl border border-sage-200 bg-sage-50 hover:bg-sage-100 text-sage-900 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors'
          }
        >
          <Smartphone className="w-4 h-4" />
          <span>Pasang di HP</span>
        </button>

        {showGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Panduan Pasang Aplikasi WasteWise"
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="w-full max-w-sm rounded-2xl bg-white border border-sage-200 p-6 shadow-xl space-y-4">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-base font-extrabold text-sage-900">
                  Pasang WasteWise di Layar Utama
                </h3>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label="Tutup panduan"
                  className="w-8 h-8 rounded-lg hover:bg-sage-50 flex items-center justify-center text-slate-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {isIOS ? (
                <ol className="text-sm text-slate-700 space-y-2 list-decimal list-inside">
                  <li>
                    Ketuk ikon <strong>Bagikan (Share)</strong> pada bilah Safari.
                  </li>
                  <li>
                    Gulir ke bawah dan pilih <strong>Tambahkan ke Layar Utama</strong>.
                  </li>
                  <li>
                    Ketuk <strong>Tambah</strong> untuk membuka WasteWise seperti aplikasi.
                  </li>
                </ol>
              ) : (
                <ol className="text-sm text-slate-700 space-y-2 list-decimal list-inside">
                  <li>
                    Buka menu browser (ikon titik tiga di Chrome/Edge) atau ikon install di bilah alamat.
                  </li>
                  <li>
                    Pilih <strong>Tambahkan ke layar utama</strong> atau <strong>Instal aplikasi</strong>.
                  </li>
                </ol>
              )}

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="w-full min-h-[42px] rounded-xl bg-sage-700 hover:bg-sage-800 text-white text-sm font-bold cursor-pointer"
              >
                Mengerti
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
