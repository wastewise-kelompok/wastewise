import {
  CalculatorCounts,
  CalculatorItemDef,
  HabitDefinition,
  PosterThemeConfig,
  WasteCatalogItem,
  WasteCategoryId,
  WasteCategoryMeta,
  WasteLogEntry,
  WasteWisePersistedState,
} from '../types/waste';

export const WASTE_CATEGORIES: Record<WasteCategoryId, WasteCategoryMeta> = {
  organik: {
    id: 'organik',
    label: 'Organik & Kompos',
    shortLabel: 'Organik',
    binLabel: 'Tong Hijau · Organik',
    accentHex: '#3D7A4E',
    textClass: 'text-emerald-800',
    bgSoftClass: 'bg-emerald-50',
    borderClass: 'border-emerald-200',
    isRecyclableOrCompostable: true,
  },
  plastik: {
    id: 'plastik',
    label: 'Plastik Daur Ulang',
    shortLabel: 'Plastik',
    binLabel: 'Tong Kuning · Daur Ulang',
    accentHex: '#0284C7',
    textClass: 'text-sky-800',
    bgSoftClass: 'bg-sky-50',
    borderClass: 'border-sky-200',
    isRecyclableOrCompostable: true,
  },
  kertas: {
    id: 'kertas',
    label: 'Kertas & Kardus',
    shortLabel: 'Kertas',
    binLabel: 'Tong Biru · Kertas',
    accentHex: '#B45309',
    textClass: 'text-amber-800',
    bgSoftClass: 'bg-amber-50',
    borderClass: 'border-amber-200',
    isRecyclableOrCompostable: true,
  },
  logam_kaca: {
    id: 'logam_kaca',
    label: 'Logam & Kaca',
    shortLabel: 'Logam & Kaca',
    binLabel: 'Tong Kuning · Anorganik Bernilai',
    accentHex: '#4F46E5',
    textClass: 'text-indigo-800',
    bgSoftClass: 'bg-indigo-50',
    borderClass: 'border-indigo-200',
    isRecyclableOrCompostable: true,
  },
  b3: {
    id: 'b3',
    label: 'B3 & Elektronik',
    shortLabel: 'B3 / E-Waste',
    binLabel: 'Tong Merah · Limbah Khusus B3',
    accentHex: '#DC2626',
    textClass: 'text-red-800',
    bgSoftClass: 'bg-red-50',
    borderClass: 'border-red-200',
    isRecyclableOrCompostable: true,
  },
  residu: {
    id: 'residu',
    label: 'Residu Sulit Didaur Ulang',
    shortLabel: 'Residu',
    binLabel: 'Tong Abu-Abu · Residu TPA',
    accentHex: '#475569',
    textClass: 'text-slate-700',
    bgSoftClass: 'bg-slate-100',
    borderClass: 'border-slate-300',
    isRecyclableOrCompostable: false,
  },
};

export const CATEGORY_FILTER_ORDER: Array<WasteCategoryId | 'all'> = [
  'all',
  'organik',
  'plastik',
  'kertas',
  'logam_kaca',
  'b3',
  'residu',
];

export const WASTE_CATALOG: WasteCatalogItem[] = [
  {
    id: 'botol-pet',
    name: 'Botol Plastik PET',
    category: 'plastik',
    unitWeightGrams: 25,
    emoji: '🧴',
    guidance:
      'Kosongkan sisa cairan, bilas ringan, lepaskan label jika mudah, dan remukkan botol agar hemat ruang sebelum disetor ke Bank Sampah.',
    keywords: ['water bottle', 'bottle', 'plastic', 'soda bottle', 'pop bottle', 'jug', 'pill bottle'],
  },
  {
    id: 'cup-plastik',
    name: 'Gelas & Cup Minuman Plastik',
    category: 'plastik',
    unitWeightGrams: 18,
    emoji: '🥤',
    guidance:
      'Buang sisa minuman dan sedotan. Bilas bagian dalam cup hingga tidak lengket lalu pisahkan tutupnya agar mudah dipilah.',
    keywords: ['cup', 'coffee mug', 'measuring cup', 'beaker', 'cocktail shaker', 'pitcher'],
  },
  {
    id: 'kantong-kresek',
    name: 'Kantong Plastik / Kresek Bersih',
    category: 'plastik',
    unitWeightGrams: 8,
    emoji: '🛍️',
    guidance:
      'Pastikan kantong kering dan tidak terkena minyak makanan. Lipat segitiga untuk dipakai ulang atau kumpulkan ke dropbox daur ulang plastik.',
    keywords: ['plastic bag', 'shopping bag', 'grocery', 'bag', 'pack'],
  },
  {
    id: 'sisa-buah-sayur',
    name: 'Kulit Buah & Sisa Sayuran',
    category: 'organik',
    unitWeightGrams: 140,
    emoji: '🍌',
    guidance:
      'Cocok langsung masuk komposter, lubang biopori, atau diolah menjadi eco-enzyme (khusus kulit buah segar tanpa minyak/bumbu).',
    keywords: [
      'banana',
      'apple',
      'orange',
      'lemon',
      'pineapple',
      'vegetable',
      'cabbage',
      'broccoli',
      'carrot',
      'cucumber',
      'potato',
      'tomato',
      'strawberry',
      'mango',
      'pomegranate',
      'corn',
      'mushroom',
    ],
  },
  {
    id: 'sisa-makanan',
    name: 'Sisa Makanan Masak',
    category: 'organik',
    unitWeightGrams: 180,
    emoji: '🍲',
    guidance:
      'Tiriskan kuah/minyak berlebih terlebih dahulu agar tidak menimbulkan bau, lalu masukkan ke wadah kompos tertutup atau pakan maggot BSF.',
    keywords: ['plate', 'food', 'rice', 'pizza', 'bread', 'sandwich', 'burger', 'noodle', 'soup', 'meat', 'bowl'],
  },
  {
    id: 'ampas-kopi-teh',
    name: 'Ampas Kopi & Daun Teh',
    category: 'organik',
    unitWeightGrams: 35,
    emoji: '☕',
    guidance:
      'Keluarkan teh dari kantong jika berbahan nilon. Ampas kopi & teh kaya nitrogen dan sangat baik sebagai campuran kompos atau pupuk tanaman.',
    keywords: ['espresso', 'coffee', 'teapot', 'tea'],
  },
  {
    id: 'kardus-paket',
    name: 'Kardus & Kotak Paket',
    category: 'kertas',
    unitWeightGrams: 220,
    emoji: '📦',
    guidance:
      'Lepaskan selotip plastik dan label resi, lalu lipat pipih kardus. Jaga tetap kering agar nilai jual dan kualitas seratnya tetap tinggi.',
    keywords: ['carton', 'cardboard', 'box', 'crate', 'mailbag', 'envelope', 'packet'],
  },
  {
    id: 'kertas-koran',
    name: 'Kertas HVS, Buku & Koran',
    category: 'kertas',
    unitWeightGrams: 60,
    emoji: '📄',
    guidance:
      'Pisahkan klip besi atau plastik sampul. Kertas bersih tanpa laminasi maupun noda minyak sangat mudah didaur ulang menjadi bubur kertas.',
    keywords: ['paper', 'book', 'notebook', 'newspaper', 'magazine', 'binder', 'tissue', 'menu'],
  },
  {
    id: 'karton-minuman',
    name: 'Karton Susu / Tetra Pak',
    category: 'kertas',
    unitWeightGrams: 32,
    emoji: '🧃',
    guidance:
      'Buka ujung lipatan karton, bilas sisa susu/jus hingga bersih, keringkan, lalu pipihkan sebelum dikirim ke mitra daur ulang UBC/Tetra Pak.',
    keywords: ['milk can', 'carton', 'juice'],
  },
  {
    id: 'kaleng-minuman',
    name: 'Kaleng Aluminium & Logam',
    category: 'logam_kaca',
    unitWeightGrams: 16,
    emoji: '🥫',
    guidance:
      'Bilas sisa minuman atau saus di dalam kaleng, tiriskan hingga kering. Tekan sedikit jika aman (hati-hati tepi tajam kaleng sarden/kornet).',
    keywords: ['can', 'tin', 'beer can', 'soda can', 'aluminum', 'pan', 'pot', 'kettle'],
  },
  {
    id: 'botol-kaca',
    name: 'Botol & Stoples Kaca',
    category: 'logam_kaca',
    unitWeightGrams: 260,
    emoji: '🍾',
    guidance:
      'Cuci bersih dan pisahkan tutup logam/plastiknya. Stoples kaca utuh dapat dipakai ulang untuk menyimpan bumbu; jika retak, bungkus koran dan beri label.',
    keywords: ['wine bottle', 'beer bottle', 'glass', 'jar', 'goblet', 'vase', 'perfume'],
  },
  {
    id: 'baterai-bekas',
    name: 'Baterai & Powerbank Bekas',
    category: 'b3',
    unitWeightGrams: 45,
    emoji: '🔋',
    guidance:
      'JANGAN dibuang ke tempat sampah biasa. Tutup kutub baterai dengan selotip, simpan dalam wadah kering tertutup, lalu serahkan ke dropbox E-Waste.',
    keywords: ['battery', 'power', 'remote', 'flashlight', 'cell'],
  },
  {
    id: 'lampu-ewaste',
    name: 'Lampu LED / Kabel & Gadget Rusak',
    category: 'b3',
    unitWeightGrams: 110,
    emoji: '💡',
    guidance:
      'Bungkus lampu dengan kardus bekas agar tidak pecah (lampu neon mengandung merkuri). Kumpulkan kabel/charger rusak untuk disalurkan ke titik E-Waste.',
    keywords: [
      'lamp',
      'bulb',
      'lightbulb',
      'laptop',
      'mouse',
      'keyboard',
      'phone',
      'cellular telephone',
      'monitor',
      'television',
      'radio',
      'plug',
      'wire',
      'cable',
      'headphone',
      'camera',
    ],
  },
  {
    id: 'minyak-jelantah',
    name: 'Minyak Jelantah (Wadah Tertutup)',
    category: 'b3',
    unitWeightGrams: 300,
    emoji: '🫗',
    guidance:
      'Jangan buang ke saluran air/wastafel karena menyumbat pipa dan mencemari air. Dinginkan, saring remah makanan, simpan di jeriken/botol tertutup untuk disetor ke pengepul biodiesel.',
    keywords: ['oil', 'olive oil', 'bottle', 'lotion'],
  },
  {
    id: 'obat-kadaluarsa',
    name: 'Obat Kadaluarsa & Kemasan Medis',
    category: 'b3',
    unitWeightGrams: 25,
    emoji: '💊',
    guidance:
      'Keluarkan dari kemasan asli tanpa membuang langsung ke saluran air. Kembalikan ke apotek/puskesmas penerima limbah farmasi atau musnahkan sesuai panduan BPOM.',
    keywords: ['pill', 'medicine', 'syringe', 'vial', 'ointment'],
  },
  {
    id: 'styrofoam-mika',
    name: 'Styrofoam & Mika Makanan Berminyak',
    category: 'residu',
    unitWeightGrams: 22,
    emoji: '🥡',
    guidance:
      'Styrofoam dan kemasan berminyak sulit didaur ulang. Kurangi penggunaannya dengan membawa wadah makan sendiri; jika terpaksa, bersihkan sisa makanan sebelum masuk tong residu.',
    keywords: ['tray', 'styrofoam', 'foam', 'takeout', 'food box'],
  },
  {
    id: 'sachet-multilayer',
    name: 'Kemasan Sachet Multilayer',
    category: 'residu',
    unitWeightGrams: 6,
    emoji: '🧂',
    guidance:
      'Kemasan sachet kopi/deterjen berlapis aluminium foil sulit didaur ulang konvensional. Bersihkan & keringkan jika ingin dibuat ecobrick, atau buang ke tong residu.',
    keywords: ['packet', 'pouch', 'wrapper', 'snack', 'chips'],
  },
  {
    id: 'tisu-popok-residu',
    name: 'Tisu Kotor, Masker & Residu Lain',
    category: 'residu',
    unitWeightGrams: 30,
    emoji: '🧻',
    guidance:
      'Tisu bekas pakai, masker medis, dan pembalut tidak bisa didaur ulang. Untuk masker sekali pakai, gunting talinya dan lipat rapi dalam kantong residu tertutup.',
    keywords: ['mask', 'tissue', 'toilet tissue', 'paper towel', 'diaper', 'sponge', 'shoe', 'sock'],
  },
];

export const DAILY_HABITS: HabitDefinition[] = [
  {
    id: 'tumbler',
    title: 'Gunakan botol minum & tumbler isi ulang',
    subtitle: 'Menghindari 1–2 botol plastik atau cup sekali pakai hari ini',
    points: 7,
  },
  {
    id: 'tas-kain',
    title: 'Bawa tas belanja kain sendiri',
    subtitle: 'Menolak kantong kresek saat berbelanja kebutuhan harian',
    points: 7,
  },
  {
    id: 'pilah-organik',
    title: 'Pisahkan sampah organik dapur',
    subtitle: 'Memisahkan sisa sayur/buah dari plastik agar tidak tercampur di TPA',
    points: 7,
  },
  {
    id: 'habiskan-makanan',
    title: 'Habiskan makanan tanpa food waste',
    subtitle: 'Mengambil porsi secukupnya dan menyimpan sisa layak makan dengan benar',
    points: 6,
  },
  {
    id: 'bilas-kemasan',
    title: 'Bilas & keringkan kemasan daur ulang',
    subtitle: 'Menjaga plastik, kaleng, dan karton bebas sisa cairan & bau',
    points: 7,
  },
  {
    id: 'tolak-alat-makan',
    title: 'Tolak sedotan & alat makan plastik',
    subtitle: 'Memilih opsi tanpa alat makan sekali pakai saat pesan makanan',
    points: 6,
  },
];

export const CALCULATOR_ITEMS: CalculatorItemDef[] = [
  {
    id: 'calc-botol',
    name: 'Botol Air Mineral Plastik',
    unitLabel: 'botol',
    gramsPerUnit: 25,
    co2PerUnitKg: 0.082,
    maxWeekly: 35,
    alternativeTip: 'Beralih ke tumbler isi ulang / galon isi ulang',
  },
  {
    id: 'calc-kresek',
    name: 'Kantong Plastik / Kresek',
    unitLabel: 'lembar',
    gramsPerUnit: 8,
    co2PerUnitKg: 0.033,
    maxWeekly: 40,
    alternativeTip: 'Siapkan tote bag lipat di tas atau jok motor',
  },
  {
    id: 'calc-cup',
    name: 'Gelas Kopi / Cup Minuman',
    unitLabel: 'cup',
    gramsPerUnit: 18,
    co2PerUnitKg: 0.065,
    maxWeekly: 25,
    alternativeTip: 'Gunakan tumbler kafe (sering dapat diskon juga)',
  },
  {
    id: 'calc-sedotan',
    name: 'Sedotan & Sendok Plastik',
    unitLabel: 'set',
    gramsPerUnit: 10,
    co2PerUnitKg: 0.03,
    maxWeekly: 30,
    alternativeTip: 'Pakai alat makan pribadi dari rumah',
  },
  {
    id: 'calc-kotak',
    name: 'Kotak Styrofoam / Mika',
    unitLabel: 'kotak',
    gramsPerUnit: 22,
    co2PerUnitKg: 0.075,
    maxWeekly: 20,
    alternativeTip: 'Bawa kotak makan kaca/stainless saat beli lauk',
  },
  {
    id: 'calc-sachet',
    name: 'Kemasan Sachet Sekali Pakai',
    unitLabel: 'sachet',
    gramsPerUnit: 5,
    co2PerUnitKg: 0.02,
    maxWeekly: 50,
    alternativeTip: 'Beli kemasan besar atau toko curah/isi ulang',
  },
];

export const CALCULATOR_PRESETS: Array<{
  id: string;
  label: string;
  counts: CalculatorCounts;
}> = [
  {
    id: 'pemula',
    label: 'Pemula Hemat Plastik',
    counts: {
      'calc-botol': 4,
      'calc-kresek': 6,
      'calc-cup': 2,
      'calc-sedotan': 4,
      'calc-kotak': 2,
      'calc-sachet': 5,
    },
  },
  {
    id: 'aktif',
    label: 'Rumah Tangga Aktif',
    counts: {
      'calc-botol': 10,
      'calc-kresek': 14,
      'calc-cup': 5,
      'calc-sedotan': 8,
      'calc-kotak': 4,
      'calc-sachet': 10,
    },
  },
  {
    id: 'zerowaste',
    label: 'Gaya Hidup Zero Waste',
    counts: {
      'calc-botol': 18,
      'calc-kresek': 22,
      'calc-cup': 9,
      'calc-sedotan': 14,
      'calc-kotak': 8,
      'calc-sachet': 20,
    },
  },
];

export const POSTER_THEMES: PosterThemeConfig[] = [
  {
    id: 'midnight_eco',
    name: 'Midnight Eco',
    subtitle: 'Gelap kontras ala Spotify Wrapped',
    bgPrimary: '#0B1912',
    bgSecondary: '#142E21',
    cardBg: 'rgba(255, 255, 255, 0.08)',
    cardBorder: 'rgba(255, 255, 255, 0.14)',
    accent: '#22C55E',
    accentSecondary: '#FBBF24',
    textPrimary: '#F8FAFC',
    textMuted: '#A7C4B5',
    swatchColors: ['#0B1912', '#22C55E', '#FBBF24'],
  },
  {
    id: 'sage_forest',
    name: 'Sage Forest',
    subtitle: 'Botani lembut & bersih',
    bgPrimary: '#1D3526',
    bgSecondary: '#2C4E39',
    cardBg: 'rgba(244, 247, 244, 0.10)',
    cardBorder: 'rgba(205, 221, 207, 0.25)',
    accent: '#A7F3D0',
    accentSecondary: '#FDE68A',
    textPrimary: '#F7FAF7',
    textMuted: '#CBE0D0',
    swatchColors: ['#1D3526', '#A7F3D0', '#FDE68A'],
  },
  {
    id: 'warm_terracotta',
    name: 'Warm Terracotta',
    subtitle: 'Hangat & editorial bumi',
    bgPrimary: '#291A16',
    bgSecondary: '#442A22',
    cardBg: 'rgba(255, 248, 240, 0.09)',
    cardBorder: 'rgba(244, 211, 185, 0.22)',
    accent: '#F28B66',
    accentSecondary: '#FCD34D',
    textPrimary: '#FFF9F5',
    textMuted: '#E4C7BC',
    swatchColors: ['#291A16', '#F28B66', '#FCD34D'],
  },
];

export function formatLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getRecentDateKeys(days = 7): string[] {
  const result: string[] = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    result.push(formatLocalDateKey(d));
  }
  return result;
}

export function createSamplePersistedState(): WasteWisePersistedState {
  const dates = getRecentDateKeys(7);
  const sampleLogs: WasteLogEntry[] = [
    {
      id: 'seed-1',
      date: dates[0],
      timestamp: '08:15',
      itemId: 'sisa-buah-sayur',
      itemName: 'Kulit Buah & Sisa Sayuran',
      category: 'organik',
      quantity: 2,
      unitWeightGrams: 140,
      totalGrams: 280,
      sorted: true,
      source: 'quick',
    },
    {
      id: 'seed-2',
      date: dates[0],
      timestamp: '19:20',
      itemId: 'botol-pet',
      itemName: 'Botol Plastik PET',
      category: 'plastik',
      quantity: 3,
      unitWeightGrams: 25,
      totalGrams: 75,
      sorted: true,
      source: 'quick',
    },
    {
      id: 'seed-3',
      date: dates[1],
      timestamp: '11:40',
      itemId: 'kardus-paket',
      itemName: 'Kardus & Kotak Paket',
      category: 'kertas',
      quantity: 1,
      unitWeightGrams: 220,
      totalGrams: 220,
      sorted: true,
      source: 'quick',
    },
    {
      id: 'seed-4',
      date: dates[1],
      timestamp: '20:05',
      itemId: 'sachet-multilayer',
      itemName: 'Kemasan Sachet Multilayer',
      category: 'residu',
      quantity: 3,
      unitWeightGrams: 6,
      totalGrams: 18,
      sorted: false,
      source: 'quick',
    },
    {
      id: 'seed-5',
      date: dates[2],
      timestamp: '09:10',
      itemId: 'ampas-kopi-teh',
      itemName: 'Ampas Kopi & Daun Teh',
      category: 'organik',
      quantity: 2,
      unitWeightGrams: 35,
      totalGrams: 70,
      sorted: true,
      source: 'quick',
    },
    {
      id: 'seed-6',
      date: dates[2],
      timestamp: '16:45',
      itemId: 'kaleng-minuman',
      itemName: 'Kaleng Aluminium & Logam',
      category: 'logam_kaca',
      quantity: 4,
      unitWeightGrams: 16,
      totalGrams: 64,
      sorted: true,
      source: 'quick',
    },
    {
      id: 'seed-7',
      date: dates[3],
      timestamp: '13:30',
      itemId: 'sisa-buah-sayur',
      itemName: 'Kulit Buah & Sisa Sayuran',
      category: 'organik',
      quantity: 3,
      unitWeightGrams: 140,
      totalGrams: 420,
      sorted: true,
      source: 'quick',
    },
    {
      id: 'seed-8',
      date: dates[3],
      timestamp: '18:10',
      itemId: 'botol-kaca',
      itemName: 'Botol & Stoples Kaca',
      category: 'logam_kaca',
      quantity: 1,
      unitWeightGrams: 260,
      totalGrams: 260,
      sorted: true,
      source: 'quick',
    },
    {
      id: 'seed-9',
      date: dates[4],
      timestamp: '10:05',
      itemId: 'karton-minuman',
      itemName: 'Karton Susu / Tetra Pak',
      category: 'kertas',
      quantity: 3,
      unitWeightGrams: 32,
      totalGrams: 96,
      sorted: true,
      source: 'quick',
    },
    {
      id: 'seed-10',
      date: dates[4],
      timestamp: '17:50',
      itemId: 'styrofoam-mika',
      itemName: 'Styrofoam & Mika Makanan Berminyak',
      category: 'residu',
      quantity: 2,
      unitWeightGrams: 22,
      totalGrams: 44,
      sorted: false,
      source: 'quick',
    },
    {
      id: 'seed-11',
      date: dates[5],
      timestamp: '08:40',
      itemId: 'sisa-makanan',
      itemName: 'Sisa Makanan Masak',
      category: 'organik',
      quantity: 2,
      unitWeightGrams: 180,
      totalGrams: 360,
      sorted: true,
      source: 'quick',
    },
    {
      id: 'seed-12',
      date: dates[5],
      timestamp: '15:20',
      itemId: 'botol-pet',
      itemName: 'Botol Plastik PET',
      category: 'plastik',
      quantity: 4,
      unitWeightGrams: 25,
      totalGrams: 100,
      sorted: true,
      source: 'ai',
    },
    {
      id: 'seed-13',
      date: dates[6],
      timestamp: '09:15',
      itemId: 'sisa-buah-sayur',
      itemName: 'Kulit Buah & Sisa Sayuran',
      category: 'organik',
      quantity: 2,
      unitWeightGrams: 140,
      totalGrams: 280,
      sorted: true,
      source: 'quick',
    },
    {
      id: 'seed-14',
      date: dates[6],
      timestamp: '12:30',
      itemId: 'cup-plastik',
      itemName: 'Gelas & Cup Minuman Plastik',
      category: 'plastik',
      quantity: 2,
      unitWeightGrams: 18,
      totalGrams: 36,
      sorted: true,
      source: 'quick',
    },
  ];

  const habitsByDate: WasteWisePersistedState['habitsByDate'] = {
    [dates[0]]: { tumbler: true, 'tas-kain': true, 'pilah-organik': true, 'habiskan-makanan': true },
    [dates[1]]: { tumbler: true, 'pilah-organik': true, 'bilas-kemasan': true },
    [dates[2]]: { tumbler: true, 'tas-kain': true, 'pilah-organik': true, 'bilas-kemasan': true, 'tolak-alat-makan': true },
    [dates[3]]: {
      tumbler: true,
      'tas-kain': true,
      'pilah-organik': true,
      'habiskan-makanan': true,
      'bilas-kemasan': true,
      'tolak-alat-makan': true,
    },
    [dates[4]]: { tumbler: true, 'tas-kain': true, 'habiskan-makanan': true },
    [dates[5]]: {
      tumbler: true,
      'tas-kain': true,
      'pilah-organik': true,
      'habiskan-makanan': true,
      'bilas-kemasan': true,
    },
    [dates[6]]: {
      tumbler: true,
      'tas-kain': true,
      'pilah-organik': true,
      'bilas-kemasan': true,
    },
  };

  return {
    logs: sampleLogs,
    habitsByDate,
    calculatorWeeklyCounts: { ...CALCULATOR_PRESETS[1].counts },
    householdName: 'Rumah Hijauku',
  };
}

export function createEmptyPersistedState(): WasteWisePersistedState {
  return {
    logs: [],
    habitsByDate: {},
    calculatorWeeklyCounts: {
      'calc-botol': 5,
      'calc-kresek': 7,
      'calc-cup': 3,
      'calc-sedotan': 4,
      'calc-kotak': 2,
      'calc-sachet': 6,
    },
    householdName: 'Rumah Hijauku',
  };
}

export function mapAiPredictionToCatalogItem(className: string): WasteCatalogItem | null {
  const normalized = className.toLowerCase();
  for (const item of WASTE_CATALOG) {
    if (item.keywords.some((kw) => normalized.includes(kw))) {
      return item;
    }
  }
  return null;
}
