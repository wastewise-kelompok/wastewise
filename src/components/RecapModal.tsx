import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Share2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { POSTER_THEMES } from '../data/wasteCatalog';
import { PosterThemeId, RecapData } from '../types/waste';
import { formatWeight } from '../utils/metrics';
import {
  buildRecapCaption,
  getPosterTheme,
  renderRecapPosterCanvas,
} from '../utils/posterCanvas';

interface RecapModalProps {
  isOpen: boolean;
  onClose: () => void;
  recap: RecapData;
  householdName: string;
  onChangeHouseholdName: (name: string) => void;
  onNotify: (msg: string) => void;
}

const TOTAL_SLIDES = 4;

export function RecapModal({
  isOpen,
  onClose,
  recap,
  householdName,
  onChangeHouseholdName,
  onNotify,
}: RecapModalProps) {
  const [slide, setSlide] = useState<number>(0);
  const [themeId, setThemeId] = useState<PosterThemeId>('midnight_eco');
  const [copiedCaption, setCopiedCaption] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setSlide(0);
    setCopiedCaption(false);
  }, [isOpen]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        setSlide((s) => Math.min(TOTAL_SLIDES - 1, s + 1));
      } else if (e.key === 'ArrowLeft') {
        setSlide((s) => Math.max(0, s - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  // Render 1080x1920 HD Canvas whenever Slide 4 is visible or theme/data changes
  useEffect(() => {
    if (!isOpen || slide !== 3 || !canvasRef.current) return;
    renderRecapPosterCanvas(canvasRef.current, recap, themeId);
  }, [isOpen, slide, recap, themeId]);

  if (!isOpen) return null;

  const activeTheme = getPosterTheme(themeId);

  const handleDownloadPoster = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderRecapPosterCanvas(canvas, recap, themeId);
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `wastewise-recap-9x16-${themeId}.png`;
    link.href = dataUrl;
    link.click();
    onNotify('Poster HD (1080×1920 px) berhasil diunduh.');
  };

  const handleCopyCaption = async () => {
    const caption = buildRecapCaption(recap);
    try {
      await navigator.clipboard.writeText(caption);
      setCopiedCaption(true);
      onNotify('Caption & tagar berhasil disalin.');
      setTimeout(() => setCopiedCaption(false), 2500);
    } catch {
      onNotify('Gagal menyalin otomatis. Silakan salin teks secara manual.');
    }
  };

  const handleSharePoster = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderRecapPosterCanvas(canvas, recap, themeId);

    const caption = buildRecapCaption(recap);

    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/png')
      );
      if (blob && navigator.share) {
        const file = new File([blob], 'wastewise-recap-9x16.png', {
          type: 'image/png',
        });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: 'WasteWise Recap Minggu Ini',
            text: caption,
            files: [file],
          });
          onNotify('Berhasil membuka menu berbagi.');
          return;
        }
      }
    } catch {
      // User cancelled or share unsupported -> fallback
    }

    // Fallback for desktop browsers without Web Share file support
    handleDownloadPoster();
    try {
      await navigator.clipboard.writeText(caption);
      setCopiedCaption(true);
      onNotify('Poster diunduh & caption disalin — siap diunggah ke IG Story, WA, atau TikTok.');
    } catch {
      onNotify('Poster diunduh — siap diunggah ke IG Story, WA, atau TikTok.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="WasteWise Recap"
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-6 overflow-y-auto"
    >
      <div className="relative w-full max-w-4xl rounded-3xl overflow-hidden border border-white/15 bg-[#0C1913] text-white shadow-2xl flex flex-col max-h-[94vh]">
        {/* Top Story Progress Bars & Close */}
        <div className="p-4 sm:p-5 space-y-3 border-b border-white/10 shrink-0">
          <div className="grid grid-cols-4 gap-2">
            {[0, 1, 2, 3].map((idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setSlide(idx)}
                className="h-2 py-1 flex items-center cursor-pointer"
              >
                <span
                  className={`block w-full h-1 rounded-full transition-colors ${
                    idx <= slide ? 'bg-emerald-400' : 'bg-white/20'
                  }`}
                />
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-emerald-400">
                WasteWise Recap
              </div>
              <div className="text-xs text-slate-300">{recap.periodLabel}</div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup WasteWise Recap"
              className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Slide Viewport */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-8">
          <AnimatePresence mode="wait">
            {slide === 0 && (
              <motion.div
                key="slide-0"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.24 }}
                className="min-h-[380px] flex flex-col justify-between gap-6"
              >
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-emerald-300">
                    Slide 1 dari 4 · Jejak Sampahmu
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-balance">
                    Minggu ini, {recap.householdName} mencatat{' '}
                    <span className="text-emerald-400 font-mono tabular-nums">
                      {formatWeight(recap.totalGrams7Days)}
                    </span>{' '}
                    sampah rumah tangga.
                  </h2>
                  <p className="text-sm sm:text-base text-slate-300 max-w-xl">
                    Dari total {recap.totalItems7Days} item selama {recap.activeDaysCount} hari aktif, sebagian besar berhasil diarahkan agar tidak berakhir sebagai residu.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-white/10 border border-white/10 p-5">
                    <div className="text-xs text-slate-300">Persentase Terpilah</div>
                    <div className="text-5xl font-extrabold font-mono tabular-nums text-emerald-400 mt-2">
                      {recap.sortedPercentage}%
                    </div>
                    <div className="text-xs text-slate-300 mt-2">
                      {formatWeight(recap.sortedGrams7Days)} terkelola ·{' '}
                      {formatWeight(recap.residuGrams7Days)} residu
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white/10 border border-white/10 p-5 flex flex-col justify-between">
                    <div className="text-xs text-slate-300">
                      Rasio Terkelola vs Residu
                    </div>
                    <div className="space-y-2 my-3">
                      <div className="h-4 rounded-full bg-white/15 overflow-hidden flex">
                        <div
                          className="h-full bg-emerald-400"
                          style={{ width: `${recap.sortedPercentage}%` }}
                        />
                        <div
                          className="h-full bg-slate-500"
                          style={{ width: `${100 - recap.sortedPercentage}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-xs font-mono tabular-nums text-slate-300">
                        <span>Terpilah {recap.sortedPercentage}%</span>
                        <span>Residu {100 - recap.sortedPercentage}%</span>
                      </div>
                    </div>
                    <div className="text-xs text-emerald-200">
                      Setiap gram yang dipilah mengurangi beban TPA lokal.
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {slide === 1 && (
              <motion.div
                key="slide-1"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.24 }}
                className="min-h-[380px] flex flex-col justify-between gap-6"
              >
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-amber-300">
                    Slide 2 dari 4 · Eco Persona & Skor Terbaik
                  </div>
                  <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-amber-300 text-balance">
                    {recap.ecoPersona.title}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-200 max-w-xl leading-relaxed">
                    {recap.ecoPersona.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-white/10 border border-white/10 p-5">
                    <div className="text-xs text-slate-300">
                      Rata-Rata Green Metric (7 Hari)
                    </div>
                    <div className="flex items-baseline gap-2 mt-2">
                      <span className="text-5xl font-extrabold font-mono tabular-nums text-emerald-400">
                        {recap.averageGreenScore}
                      </span>
                      <span className="text-lg font-mono text-slate-400">/100</span>
                    </div>
                    <div className="text-xs text-slate-300 mt-2">
                      {recap.ecoPersona.subtitle}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white/10 border border-white/10 p-5">
                    <div className="text-xs text-slate-300">
                      Hari Paling Hijau Minggu Ini
                    </div>
                    <div className="text-3xl font-extrabold mt-2 text-white">
                      {recap.bestDay.dayShort}, {recap.bestDay.date}
                    </div>
                    <div className="text-sm font-mono tabular-nums text-amber-300 font-bold mt-1">
                      Skor {recap.bestDay.score}/100 · {recap.bestDay.habitsCompleted} kebiasaan
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {slide === 2 && (
              <motion.div
                key="slide-2"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.24 }}
                className="min-h-[380px] flex flex-col justify-between gap-6"
              >
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-emerald-300">
                    Slide 3 dari 4 · Top Kategori & Dampak Nyata
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-balance">
                    Kategori #1:{' '}
                    <span className="text-emerald-400">
                      {recap.topCategory?.meta.label ?? 'Belum Ada Catatan'}
                    </span>
                  </h2>
                  <p className="text-sm sm:text-base text-slate-300 max-w-xl">
                    {recap.topCategory
                      ? `Sebanyak ${formatWeight(recap.topCategory.grams)} (${recap.topCategory.percentage}% dari total mingguan) berasal dari kategori ini.`
                      : 'Mulai catat sampah harian untuk memunculkan kategori terbanyak Anda.'}
                  </p>
                </div>

                <div className="rounded-2xl bg-white/10 border border-white/10 p-5 space-y-4">
                  <div className="text-xs font-bold text-amber-300">
                    Dampak Pengurangan Sekali Pakai (Waste Summary / Minggu)
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <div className="text-3xl sm:text-4xl font-extrabold font-mono tabular-nums text-white">
                        {recap.weeklyImpact.totalPcs}
                      </div>
                      <div className="text-xs text-slate-300 mt-1">
                        pcs barang dihindari
                      </div>
                    </div>
                    <div>
                      <div className="text-3xl sm:text-4xl font-extrabold font-mono tabular-nums text-emerald-400">
                        {recap.weeklyImpact.totalKg.toLocaleString('id-ID', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </div>
                      <div className="text-xs text-slate-300 mt-1">
                        kg plastik dicegah
                      </div>
                    </div>
                    <div>
                      <div className="text-3xl sm:text-4xl font-extrabold font-mono tabular-nums text-amber-300">
                        {recap.weeklyImpact.totalCo2Kg.toLocaleString('id-ID', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </div>
                      <div className="text-xs text-slate-300 mt-1">
                        kg CO₂e terhindari
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {slide === 3 && (
              <motion.div
                key="slide-3"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.24 }}
                className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start"
              >
                {/* Left: True 9:16 1080x1920 Canvas Preview */}
                <div className="md:col-span-5 flex justify-center">
                  <div className="w-full max-w-[260px] aspect-[9/16] rounded-2xl overflow-hidden border border-white/20 shadow-xl bg-black">
                    <canvas
                      ref={canvasRef}
                      className="w-full h-full object-contain block"
                    />
                  </div>
                </div>

                {/* Right: Customization & Share Controls */}
                <div className="md:col-span-7 space-y-5">
                  <div>
                    <div className="text-xs font-semibold text-emerald-300">
                      Slide 4 dari 4 · Kartu Poster HD 9:16 (1080×1920 px)
                    </div>
                    <h2 className="text-2xl font-extrabold mt-1">
                      Siap Dibagikan ke Story, WA, atau TikTok
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1">
                      Poster dirender pada resolusi penuh 1080×1920 piksel langsung di perangkat Anda.
                    </p>
                  </div>

                  {/* Household Name Input */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="householdNameInput"
                      className="text-xs font-semibold text-slate-200 block"
                    >
                      Nama Rumah Tangga / Akun pada Poster
                    </label>
                    <input
                      id="householdNameInput"
                      type="text"
                      maxLength={28}
                      value={householdName}
                      onChange={(e) => onChangeHouseholdName(e.target.value)}
                      placeholder="Contoh: Rumah Hijauku"
                      className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-400"
                    />
                  </div>

                  {/* 3 Poster Theme Selectors */}
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-slate-200">
                      Pilih Tema Warna Poster
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {POSTER_THEMES.map((t) => {
                        const selected = t.id === themeId;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setThemeId(t.id)}
                            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                              selected
                                ? 'border-emerald-400 bg-white/15'
                                : 'border-white/15 bg-white/5 hover:bg-white/10'
                            }`}
                          >
                            <div className="flex items-center gap-1.5 mb-2">
                              {t.swatchColors.map((hex) => (
                                <span
                                  key={hex}
                                  className="w-4 h-4 rounded-full border border-white/30"
                                  style={{ backgroundColor: hex }}
                                />
                              ))}
                            </div>
                            <div className="text-xs font-bold text-white">
                              {t.name}
                            </div>
                            <div className="text-[11px] text-slate-300 mt-0.5 leading-tight">
                              {t.subtitle}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-2.5 pt-1">
                    <button
                      type="button"
                      onClick={handleDownloadPoster}
                      style={{ backgroundColor: activeTheme.accent }}
                      className="w-full min-h-[48px] px-4 py-3 rounded-xl text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 hover:brightness-105 transition cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Unduh Poster HD (1080×1920 PNG)</span>
                    </button>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={handleSharePoster}
                        className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer"
                      >
                        <Share2 className="w-4 h-4" />
                        <span>Bagikan ke Story / WA</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleCopyCaption}
                        className="min-h-[44px] px-4 py-2.5 rounded-xl border border-white/20 hover:bg-white/10 text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer"
                      >
                        {copiedCaption ? (
                          <>
                            <Check className="w-4 h-4 text-emerald-400" />
                            <span>Caption Tersalin!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            <span>Salin Caption & Tagar</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Story Navigation */}
        <div className="p-4 sm:px-6 border-t border-white/10 flex items-center justify-between gap-3 shrink-0 bg-black/25">
          <button
            type="button"
            disabled={slide === 0}
            onClick={() => setSlide((s) => Math.max(0, s - 1))}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-35 disabled:cursor-not-allowed text-xs sm:text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Sebelumnya</span>
          </button>

          <span className="text-xs font-mono tabular-nums text-slate-300">
            {slide + 1} / {TOTAL_SLIDES}
          </span>

          {slide < TOTAL_SLIDES - 1 ? (
            <button
              type="button"
              onClick={() => setSlide((s) => Math.min(TOTAL_SLIDES - 1, s + 1))}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <span>Lanjut</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              Selesai
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
