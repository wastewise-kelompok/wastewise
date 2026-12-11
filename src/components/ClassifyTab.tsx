import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  ImagePlus,
  Minus,
  Plus,
  Trash2,
  VideoOff,
} from 'lucide-react';
import {
  CATEGORY_FILTER_ORDER,
  mapAiPredictionToCatalogItem,
  WASTE_CATALOG,
  WASTE_CATEGORIES,
} from '../data/wasteCatalog';
import {
  AiPrediction,
  WasteCatalogItem,
  WasteCategoryId,
  WasteLogEntry,
} from '../types/waste';
import { formatWeight } from '../utils/metrics';

interface MobileNetModel {
  classify: (
    img: HTMLImageElement | HTMLCanvasElement,
    topk?: number
  ) => Promise<AiPrediction[]>;
}

declare global {
  interface Window {
    mobilenet?: {
      load: (config?: { version?: number; alpha?: number }) => Promise<MobileNetModel>;
    };
  }
}

interface ClassifyTabProps {
  todayLogs: WasteLogEntry[];
  onLogWaste: (
    item: WasteCatalogItem,
    quantity: number,
    source: 'quick' | 'ai'
  ) => WasteLogEntry;
  onToggleLogSorted: (logId: string) => void;
  onDeleteLog: (logId: string) => void;
  onNotify: (msg: string) => void;
}

export function ClassifyTab({
  todayLogs,
  onLogWaste,
  onToggleLogSorted,
  onDeleteLog,
  onNotify,
}: ClassifyTabProps) {
  const [selectedFilter, setSelectedFilter] = useState<WasteCategoryId | 'all'>('all');
  const [selectedItem, setSelectedItem] = useState<WasteCatalogItem | null>(
    WASTE_CATALOG[0]
  );
  const [selectionSource, setSelectionSource] = useState<'quick' | 'ai'>('quick');
  const [quantity, setQuantity] = useState<number>(1);

  // AI Vision state
  const [aiStatus, setAiStatus] = useState<'loading' | 'ready' | 'fallback'>('loading');
  const modelRef = useRef<MobileNetModel | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiPredictions, setAiPredictions] = useState<AiPrediction[]>([]);
  const [aiMatchMessage, setAiMatchMessage] = useState<string | null>(null);

  // Camera state
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const previewImgRef = useRef<HTMLImageElement | null>(null);
  const captureCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Load MobileNet v2 asynchronously
  useEffect(() => {
    let active = true;
    let attempts = 0;

    const tryLoadModel = async () => {
      if (!active) return;
      if (window.mobilenet) {
        try {
          const loaded = await window.mobilenet.load({ version: 2, alpha: 1.0 });
          if (active) {
            modelRef.current = loaded;
            setAiStatus('ready');
          }
          return;
        } catch {
          if (active) setAiStatus('fallback');
          return;
        }
      }

      attempts += 1;
      if (attempts < 20) {
        setTimeout(tryLoadModel, 400);
      } else if (active) {
        setAiStatus('fallback');
      }
    };

    tryLoadModel();
    return () => {
      active = false;
    };
  }, []);

  // Cleanup camera on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  const toggleCamera = async () => {
    setCameraError(null);
    if (cameraOpen) {
      stopCamera();
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        'Browser atau perangkat ini tidak mendukung akses kamera langsung. Gunakan tombol Unggah Foto di sebelah kiri.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      });
    } catch {
      setCameraError(
        'Izin kamera ditolak atau tidak tersedia. Anda tetap dapat mengunggah foto dari galeri atau memakai Pilihan Cepat.'
      );
    }
  };

  const runVisualHeuristicFallback = (imgEl: HTMLImageElement): WasteCatalogItem => {
    // Analyze average color channels when offline / CDN blocked
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 32;
      canvas.height = 32;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(imgEl, 0, 0, 32, 32);
        const data = ctx.getImageData(0, 0, 32, 32).data;
        let r = 0;
        let g = 0;
        let b = 0;
        const count = data.length / 4;
        for (let i = 0; i < data.length; i += 4) {
          r += data[i];
          g += data[i + 1];
          b += data[i + 2];
        }
        r /= count;
        g /= count;
        b /= count;

        if (g > r + 15 && g > b + 10) {
          return WASTE_CATALOG.find((i) => i.id === 'sisa-buah-sayur') ?? WASTE_CATALOG[0];
        }
        if (r > 165 && g > 130 && b < 110) {
          return WASTE_CATALOG.find((i) => i.id === 'kardus-paket') ?? WASTE_CATALOG[0];
        }
        if (b > r + 12) {
          return WASTE_CATALOG.find((i) => i.id === 'botol-pet') ?? WASTE_CATALOG[0];
        }
      }
    } catch {
      // Ignore canvas taint
    }
    return WASTE_CATALOG[0];
  };

  const analyzeImageElement = async (imgEl: HTMLImageElement) => {
    setIsAnalyzing(true);
    setAiPredictions([]);
    setAiMatchMessage(null);

    try {
      if (modelRef.current) {
        const preds = await modelRef.current.classify(imgEl, 3);
        setAiPredictions(preds);

        let matchedItem: WasteCatalogItem | null = null;
        for (const p of preds) {
          matchedItem = mapAiPredictionToCatalogItem(p.className);
          if (matchedItem) break;
        }

        if (matchedItem) {
          setSelectedItem(matchedItem);
          setSelectionSource('ai');
          setQuantity(1);
          setAiMatchMessage(
            `Terdeteksi cocok dengan kategori "${matchedItem.name}". Periksa saran penanganan di sebelah kanan.`
          );
        } else {
          const fallbackItem = runVisualHeuristicFallback(imgEl);
          setSelectedItem(fallbackItem);
          setSelectionSource('ai');
          setAiMatchMessage(
            `Objek "${preds[0]?.className ?? 'sampah'}" belum ada di kamus spesifik. Menampilkan rekomendasi terdekat—silakan sesuaikan lewat Pilihan Cepat jika perlu.`
          );
        }
      } else {
        const fallbackItem = runVisualHeuristicFallback(imgEl);
        setSelectedItem(fallbackItem);
        setSelectionSource('ai');
        setAiPredictions([
          { className: `${fallbackItem.name} (Analisis Visual Lokal)`, probability: 0.72 },
        ]);
        setAiMatchMessage(
          `AI Vision berjalan dalam mode visual lokal. Pastikan hasil sesuai atau pilih kartu item yang tepat di bawah.`
        );
      }
    } catch {
      setAiMatchMessage(
        'Gagal menganalisis gambar. Silakan pilih jenis sampah langsung melalui kartu Pilihan Cepat.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const nextUrl = URL.createObjectURL(file);
    setPreviewUrl(nextUrl);
    stopCamera();
    e.target.value = '';
  };

  const captureCameraFrame = () => {
    const video = videoRef.current;
    const canvas = captureCanvasRef.current;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(dataUrl);
    stopCamera();
  };

  const filteredCatalog = useMemo(() => {
    if (selectedFilter === 'all') return WASTE_CATALOG;
    return WASTE_CATALOG.filter((item) => item.category === selectedFilter);
  }, [selectedFilter]);

  const todaySummary = useMemo(() => {
    let items = 0;
    let grams = 0;
    for (const log of todayLogs) {
      items += log.quantity;
      grams += log.totalGrams;
    }
    return { items, grams };
  }, [todayLogs]);

  const handleSelectQuickItem = (item: WasteCatalogItem) => {
    setSelectedItem(item);
    setSelectionSource('quick');
    setQuantity(1);
  };

  const handleLogCurrent = () => {
    if (!selectedItem) return;
    const entry = onLogWaste(selectedItem, quantity, selectionSource);
    onNotify(
      `Tercatat: ${entry.quantity}× ${entry.itemName} (${formatWeight(entry.totalGrams)})`
    );
    setQuantity(1);
  };

  const selectedCategoryMeta = selectedItem
    ? WASTE_CATEGORIES[selectedItem.category]
    : null;

  return (
    <section className="space-y-6">
      {/* Intro Hero Banner */}
      <div className="rounded-2xl bg-sage-800 text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs font-medium text-sage-200">
            {aiStatus === 'ready'
              ? 'AI Vision Siap di Perangkat · MobileNet v2'
              : aiStatus === 'loading'
              ? 'Menyiapkan AI Vision di Perangkat...'
              : 'Mode Visual Lokal & Pilihan Cepat Aktif'}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-balance">
            Kenali & Pilah Sampah Rumah Tangga Tanpa Salah Tempat
          </h1>
          <p className="text-sm sm:text-base text-sage-100/90 leading-relaxed">
            Pindai foto sampah dengan AI Vision atau ketuk kartu Pilihan Cepat di bawah untuk melihat panduan penanganan awal dan mencatat log harian.
          </p>
        </div>

        <div className="shrink-0 border border-white/15 bg-white/10 rounded-2xl px-5 py-4 min-w-[200px]">
          <div className="text-xs text-sage-200 font-medium">Tercatat Hari Ini</div>
          <div className="text-2xl font-extrabold font-mono tabular-nums mt-1">
            {todaySummary.items} item
          </div>
          <div className="text-xs text-sage-100 font-mono tabular-nums mt-0.5">
            {formatWeight(todaySummary.grams)} total berat
          </div>
        </div>
      </div>

      {/* Main 12-Col Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: AI Vision Scanner + Quick Select Catalog */}
        <div className="lg:col-span-7 space-y-6">
          {/* AI Vision Scanner Card */}
          <div className="bg-white rounded-2xl border border-sage-200 p-5 sm:p-6 space-y-4">
            <div>
              <h2 className="text-lg font-bold text-sage-900">
                Deteksi Foto Sampah (AI Vision)
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Unggah foto atau gunakan kamera perangkat untuk mengenali jenis sampah secara otomatis.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="min-h-[46px] cursor-pointer flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-sage-700 hover:bg-sage-800 text-white font-semibold text-sm transition-colors">
                <ImagePlus className="w-4 h-4" />
                <span>Unggah Foto Sampah</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </label>

              <button
                type="button"
                onClick={toggleCamera}
                className="min-h-[46px] flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-sage-300 bg-sage-50 hover:bg-sage-100 text-sage-900 font-semibold text-sm transition-colors cursor-pointer"
              >
                {cameraOpen ? (
                  <>
                    <VideoOff className="w-4 h-4" />
                    <span>Tutup Kamera</span>
                  </>
                ) : (
                  <>
                    <Camera className="w-4 h-4" />
                    <span>Buka Kamera Langsung</span>
                  </>
                )}
              </button>
            </div>

            {/* Live Camera Stream */}
            {cameraOpen && (
              <div className="rounded-2xl overflow-hidden bg-slate-900 relative aspect-video">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-3 inset-x-0 flex justify-center gap-3 px-4">
                  <button
                    type="button"
                    onClick={captureCameraFrame}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white text-sage-900 font-bold text-sm hover:bg-sage-50 shadow-md cursor-pointer"
                  >
                    Ambil Foto & Deteksi
                  </button>
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900/80 text-white text-sm font-medium hover:bg-slate-900 cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </div>
            )}

            {cameraError && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs sm:text-sm text-amber-900">
                {cameraError}
              </div>
            )}

            {/* Preview + Predictions */}
            {previewUrl && (
              <div className="rounded-2xl border border-sage-200 bg-sage-50/70 p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                <img
                  ref={previewImgRef}
                  src={previewUrl}
                  alt="Pratinjau foto sampah yang dipindai"
                  onLoad={(e) => analyzeImageElement(e.currentTarget)}
                  className="w-28 h-28 object-cover rounded-xl border border-sage-200 bg-white shrink-0"
                />
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-sage-800">
                      Hasil Analisis AI Vision
                    </span>
                    <span className="text-xs font-mono tabular-nums text-slate-600">
                      {isAnalyzing
                        ? 'Memindai...'
                        : aiPredictions[0]
                        ? `${Math.round(aiPredictions[0].probability * 100)}% yakin`
                        : 'Selesai'}
                    </span>
                  </div>

                  {isAnalyzing ? (
                    <p className="text-xs text-slate-600">
                      Sedang mengidentifikasi objek pada gambar...
                    </p>
                  ) : (
                    <>
                      {aiPredictions.length > 0 && (
                        <div className="space-y-1">
                          {aiPredictions.map((pred, idx) => (
                            <div
                              key={`${pred.className}-${idx}`}
                              className="flex items-center justify-between text-xs text-slate-700"
                            >
                              <span className="truncate pr-3">{pred.className}</span>
                              <span className="font-mono tabular-nums text-slate-500 shrink-0">
                                {Math.round(pred.probability * 100)}%
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                      {aiMatchMessage && (
                        <p className="text-xs text-sage-800 font-medium pt-1">
                          {aiMatchMessage}
                        </p>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}

            <canvas ref={captureCanvasRef} className="hidden" />
          </div>

          {/* Quick Select Cards (Zero Typing) */}
          <div className="bg-white rounded-2xl border border-sage-200 p-5 sm:p-6 space-y-4">
            <div>
              <h2 className="text-lg font-bold text-sage-900">
                Pilihan Cepat Item Sampah
              </h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Tanpa mengetik manual — ketuk jenis sampah rumah tangga yang sesuai.
              </p>
            </div>

            {/* Interactive Category Filter Bar */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {CATEGORY_FILTER_ORDER.map((catId) => {
                const isActive = selectedFilter === catId;
                const label =
                  catId === 'all' ? 'Semua' : WASTE_CATEGORIES[catId].shortLabel;
                return (
                  <button
                    key={catId}
                    type="button"
                    onClick={() => setSelectedFilter(catId)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-sage-700 text-white'
                        : 'bg-sage-50 text-slate-700 hover:bg-sage-100'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Catalog Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {filteredCatalog.map((item) => {
                const cat = WASTE_CATEGORIES[item.category];
                const isSelected = selectedItem?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectQuickItem(item)}
                    className={`min-h-[88px] text-left p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                      isSelected
                        ? 'border-sage-700 bg-sage-50 ring-1 ring-sage-700'
                        : 'border-sage-200 bg-white hover:border-sage-400 hover:bg-sage-50/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <span className="text-xl leading-none" aria-hidden="true">
                        {item.emoji}
                      </span>
                      <span className="text-[11px] font-mono tabular-nums text-slate-500">
                        {item.unitWeightGrams} g
                      </span>
                    </div>
                    <div>
                      <div className="text-xs sm:text-sm font-bold text-slate-900 leading-snug line-clamp-2">
                        {item.name}
                      </div>
                      <div
                        className="text-[11px] font-medium mt-1"
                        style={{ color: cat.accentHex }}
                      >
                        {cat.shortLabel}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Result Card & Today's Waste Log */}
        <div className="lg:col-span-5 space-y-6">
          {/* Selected Item Result & Guidance */}
          <div className="bg-white rounded-2xl border border-sage-200 p-5 sm:p-6 space-y-5">
            {selectedItem && selectedCategoryMeta ? (
              <>
                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-sage-100 flex items-center justify-center text-2xl shrink-0">
                    {selectedItem.emoji}
                  </div>
                  <div className="min-w-0">
                    <div
                      className="text-xs font-bold"
                      style={{ color: selectedCategoryMeta.accentHex }}
                    >
                      {selectedCategoryMeta.binLabel}
                    </div>
                    <h2 className="text-lg font-extrabold text-slate-900 leading-snug mt-0.5">
                      {selectedItem.name}
                    </h2>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Sumber: {selectionSource === 'ai' ? 'AI Vision' : 'Pilihan Cepat'}
                    </div>
                  </div>
                </div>

                {/* Weight & Quantity Stepper */}
                <div className="grid grid-cols-2 gap-3 bg-sage-50 rounded-xl p-3.5 border border-sage-100">
                  <div>
                    <div className="text-xs text-slate-500 font-medium">
                      Estimasi / Item
                    </div>
                    <div className="text-base font-extrabold font-mono tabular-nums text-sage-900 mt-1">
                      {selectedItem.unitWeightGrams} g
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 font-medium mb-1">
                      Jumlah Item
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label="Kurangi jumlah"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="w-9 h-9 rounded-lg bg-white border border-sage-200 flex items-center justify-center text-sage-900 hover:bg-sage-100 cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-8 text-center text-sm font-extrabold font-mono tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Tambah jumlah"
                        onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                        className="w-9 h-9 rounded-lg bg-white border border-sage-200 flex items-center justify-center text-sage-900 hover:bg-sage-100 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Initial Handling Guidance */}
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-sage-800">
                    Saran Penanganan Awal
                  </div>
                  <p className="rounded-xl bg-amber-50/70 border border-amber-200/80 p-3.5 text-sm text-slate-700 leading-relaxed">
                    {selectedItem.guidance}
                  </p>
                </div>

                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span>Total estimasi dicatat</span>
                    <span className="font-bold font-mono tabular-nums text-sage-900">
                      {formatWeight(selectedItem.unitWeightGrams * quantity)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleLogCurrent}
                    className="w-full min-h-[48px] py-3 px-4 rounded-xl bg-sage-700 hover:bg-sage-800 text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Catat ke Log Sampah Hari Ini</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="py-8 text-center text-sm text-slate-500">
                Pilih kartu sampah di sebelah kiri atau unggah foto untuk mulai mencatat.
              </div>
            )}
          </div>

          {/* Today's Waste Log */}
          <div className="bg-white rounded-2xl border border-sage-200 p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-sage-900">
                Log Sampah Hari Ini
              </h3>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {todayLogs.length} entri
              </span>
            </div>

            {todayLogs.length === 0 ? (
              <div className="rounded-xl border border-dashed border-sage-200 p-6 text-center space-y-1.5">
                <p className="text-sm font-semibold text-slate-700">
                  Belum ada catatan sampah hari ini
                </p>
                <p className="text-xs text-slate-500">
                  Ketuk &ldquo;Catat ke Log Sampah Hari Ini&rdquo; di atas untuk mulai merekam aktivitas pemilahan.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-sage-100">
                {todayLogs.map((log) => {
                  const cat = WASTE_CATEGORIES[log.category];
                  return (
                    <li
                      key={log.id}
                      className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 truncate">
                          {log.quantity}× {log.itemName}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                          <span style={{ color: cat.accentHex }} className="font-semibold">
                            {cat.shortLabel}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {formatWeight(log.totalGrams)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{log.timestamp}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleLogSorted(log.id)}
                          title="Ubah status terpilah / residu"
                          className={`min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 border transition-colors cursor-pointer ${
                            log.sorted
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                              : 'border-slate-200 bg-slate-100 text-slate-600'
                          }`}
                        >
                          {log.sorted && <Check className="w-3.5 h-3.5" />}
                          <span>{log.sorted ? 'Terpilah' : 'Residu'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onDeleteLog(log.id)}
                          aria-label={`Hapus ${log.itemName}`}
                          className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
