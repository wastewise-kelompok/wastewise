import React, { useState } from 'react';
import { Download, RotateCcw, Trash2, Upload, X } from 'lucide-react';
import { WasteWisePersistedState } from '../types/waste';
import { PWAInstallButton } from './PWAInstallButton';

interface DataModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: WasteWisePersistedState;
  onLoadSample: () => void;
  onResetAll: () => void;
  onImportJson: (json: string) => boolean;
  onNotify: (msg: string) => void;
}

export function DataModal({
  isOpen,
  onClose,
  state,
  onLoadSample,
  onResetAll,
  onImportJson,
  onNotify,
}: DataModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  if (!isOpen) return null;

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wastewise-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Cadangan data JSON berhasil diunduh.');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportJson(String(reader.result ?? ''));
      if (ok) {
        onNotify('Data cadangan JSON berhasil dipulihkan.');
        onClose();
      } else {
        onNotify('Format berkas JSON tidak valid.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Kelola Data Lokal"
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md bg-white rounded-2xl border border-sage-200 shadow-xl p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-sage-900">
              Kelola Data Lokal
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Seluruh catatan pemilahan dan kebiasaan tersimpan otomatis di browser perangkat Anda.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmReset(false);
              onClose();
            }}
            aria-label="Tutup modal data"
            className="w-9 h-9 rounded-xl hover:bg-sage-50 flex items-center justify-center text-slate-500 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-2 gap-3 bg-sage-50 rounded-xl p-3.5 border border-sage-100 text-xs">
          <div>
            <div className="text-slate-500">Total Entri Log</div>
            <div className="text-lg font-extrabold font-mono tabular-nums text-sage-900 mt-0.5">
              {state.logs.length} entri
            </div>
          </div>
          <div>
            <div className="text-slate-500">Hari Kebiasaan Tercatat</div>
            <div className="text-lg font-extrabold font-mono tabular-nums text-sage-900 mt-0.5">
              {Object.keys(state.habitsByDate).length} hari
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-2.5">
          <PWAInstallButton variant="full" />

          <button
            type="button"
            onClick={handleExport}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-sage-200 hover:bg-sage-50 text-sage-900 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Ekspor Cadangan (JSON)</span>
          </button>

          <label className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-sage-200 hover:bg-sage-50 text-sage-900 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>Impor Cadangan (JSON)</span>
            <input
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={handleImportFile}
            />
          </label>

          <button
            type="button"
            onClick={() => {
              onLoadSample();
              onNotify('Data contoh 7 hari berhasil dimuat.');
              onClose();
            }}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-sage-100 hover:bg-sage-200 text-sage-900 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Muat Data Contoh 7 Hari</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-red-200 hover:bg-red-50 text-red-700 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Hapus Semua Data (Mulai Bersih)</span>
            </button>
          ) : (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 space-y-2">
              <p className="text-xs font-semibold text-red-800">
                Yakin ingin menghapus seluruh catatan sampah dan kebiasaan?
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[38px] rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetAll();
                    setConfirmReset(false);
                    onNotify('Semua data lokal telah dibersihkan.');
                    onClose();
                  }}
                  className="min-h-[38px] rounded-lg bg-red-600 hover:bg-red-700 text-xs font-bold text-white cursor-pointer"
                >
                  Ya, Hapus Semua
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
