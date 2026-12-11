import { POSTER_THEMES } from '../data/wasteCatalog';
import { PosterThemeConfig, PosterThemeId, RecapData } from '../types/waste';
import { formatWeight } from './metrics';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let currentY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line + (line ? ' ' : '') + words[i];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && i > 0) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
  }
  return currentY;
}

export function getPosterTheme(themeId: PosterThemeId): PosterThemeConfig {
  return POSTER_THEMES.find((t) => t.id === themeId) ?? POSTER_THEMES[0];
}

export function renderRecapPosterCanvas(
  canvas: HTMLCanvasElement,
  recap: RecapData,
  themeId: PosterThemeId
) {
  const WIDTH = 1080;
  const HEIGHT = 1920;
  canvas.width = WIDTH;
  canvas.height = HEIGHT;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const theme = getPosterTheme(themeId);

  // 1. Background rich gradient
  const bgGrad = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
  bgGrad.addColorStop(0, theme.bgPrimary);
  bgGrad.addColorStop(0.55, theme.bgSecondary);
  bgGrad.addColorStop(1, theme.bgPrimary);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // 2. Botanical geometric background rings (subtle, crisp)
  ctx.save();
  ctx.globalAlpha = 0.08;
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(930, 260, 280, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(930, 260, 380, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = theme.accentSecondary;
  ctx.beginPath();
  ctx.arc(140, 1520, 320, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Subtle top radial glow
  const glow = ctx.createRadialGradient(880, 200, 20, 880, 200, 560);
  glow.addColorStop(0, `${theme.accent}33`);
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const PAD_X = 84;
  const CONTENT_W = WIDTH - PAD_X * 2;

  // 3. Header Brand Bar
  ctx.fillStyle = theme.accent;
  drawRoundedRect(ctx, PAD_X, 92, 64, 64, 18);
  ctx.fill();

  // Leaf icon inside brand square
  ctx.save();
  ctx.strokeStyle = theme.bgPrimary;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(PAD_X + 20, 138);
  ctx.quadraticCurveTo(PAD_X + 22, 108, PAD_X + 46, 108);
  ctx.quadraticCurveTo(PAD_X + 46, 136, PAD_X + 20, 138);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = theme.textPrimary;
  ctx.font = '800 40px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('WasteWise', PAD_X + 86, 130);

  ctx.fillStyle = theme.textMuted;
  ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('RECAP MINGGUAN', PAD_X + 86, 162);

  // Period right-aligned
  ctx.textAlign = 'right';
  ctx.fillStyle = theme.textMuted;
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.fillText(recap.periodLabel.replace('7 Hari Terakhir · ', ''), WIDTH - PAD_X, 136);
  ctx.textAlign = 'left';

  // 4. Household Name & Eco Persona Hero
  ctx.fillStyle = theme.accentSecondary;
  ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(recap.householdName.toUpperCase(), PAD_X, 275);

  ctx.fillStyle = theme.textPrimary;
  ctx.font = '800 76px "Plus Jakarta Sans", system-ui, sans-serif';
  const personaEndY = wrapText(ctx, recap.ecoPersona.title, PAD_X, 368, CONTENT_W, 88);

  ctx.fillStyle = theme.textMuted;
  ctx.font = '500 32px "Plus Jakarta Sans", system-ui, sans-serif';
  const descEndY = wrapText(
    ctx,
    recap.ecoPersona.description,
    PAD_X,
    personaEndY + 58,
    CONTENT_W,
    46
  );

  // 5. Big Highlight Card: Average Green Metric + Sorted Ratio
  const heroCardY = Math.max(570, descEndY + 56);
  const heroCardH = 340;
  ctx.fillStyle = theme.cardBg;
  drawRoundedRect(ctx, PAD_X, heroCardY, CONTENT_W, heroCardH, 36);
  ctx.fill();
  ctx.strokeStyle = theme.cardBorder;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Left half of Hero Card: Green Metric
  ctx.fillStyle = theme.textMuted;
  ctx.font = '600 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('RATA-RATA GREEN METRIC', PAD_X + 48, heroCardY + 68);

  ctx.fillStyle = theme.accent;
  ctx.font = '800 132px "JetBrains Mono", monospace';
  ctx.fillText(`${recap.averageGreenScore}`, PAD_X + 48, heroCardY + 218);

  ctx.fillStyle = theme.textMuted;
  ctx.font = '700 40px "JetBrains Mono", monospace';
  const scoreWidth = ctx.measureText(`${recap.averageGreenScore}`).width;
  ctx.fillText('/100', PAD_X + 54 + scoreWidth, heroCardY + 218);

  ctx.fillStyle = theme.textPrimary;
  ctx.font = '600 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `Hari terbaik: ${recap.bestDay.dayShort} (${recap.bestDay.score}/100)`,
    PAD_X + 48,
    heroCardY + 286
  );

  // Vertical divider inside hero card
  ctx.strokeStyle = theme.cardBorder;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(PAD_X + CONTENT_W * 0.56, heroCardY + 48);
  ctx.lineTo(PAD_X + CONTENT_W * 0.56, heroCardY + heroCardH - 48);
  ctx.stroke();

  // Right half: Sorted Ratio
  const rightX = PAD_X + CONTENT_W * 0.61;
  ctx.fillStyle = theme.textMuted;
  ctx.font = '600 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('SAMPAH TERPILAH', rightX, heroCardY + 68);

  ctx.fillStyle = theme.accentSecondary;
  ctx.font = '800 108px "JetBrains Mono", monospace';
  ctx.fillText(`${recap.sortedPercentage}%`, rightX, heroCardY + 206);

  ctx.fillStyle = theme.textPrimary;
  ctx.font = '600 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `${formatWeight(recap.sortedGrams7Days)} terkelola`,
    rightX,
    heroCardY + 286
  );

  // 6. Two-Column Bento Cards (Jejak Sampah & Top Kategori)
  const gridY = heroCardY + heroCardH + 36;
  const colGap = 32;
  const colW = (CONTENT_W - colGap) / 2;
  const colH = 310;

  // Card Left: Total Logged
  ctx.fillStyle = theme.cardBg;
  drawRoundedRect(ctx, PAD_X, gridY, colW, colH, 32);
  ctx.fill();
  ctx.strokeStyle = theme.cardBorder;
  ctx.stroke();

  ctx.fillStyle = theme.textMuted;
  ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('TOTAL TERCATAT (7 HARI)', PAD_X + 40, gridY + 62);

  ctx.fillStyle = theme.textPrimary;
  ctx.font = '800 68px "JetBrains Mono", monospace';
  ctx.fillText(formatWeight(recap.totalGrams7Days), PAD_X + 40, gridY + 162);

  ctx.fillStyle = theme.accent;
  ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`${recap.totalItems7Days} item dipilah`, PAD_X + 40, gridY + 225);

  ctx.fillStyle = theme.textMuted;
  ctx.font = '500 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`${recap.activeDaysCount} hari aktif mencatat`, PAD_X + 40, gridY + 266);

  // Card Right: Top Category
  const col2X = PAD_X + colW + colGap;
  ctx.fillStyle = theme.cardBg;
  drawRoundedRect(ctx, col2X, gridY, colW, colH, 32);
  ctx.fill();
  ctx.strokeStyle = theme.cardBorder;
  ctx.stroke();

  ctx.fillStyle = theme.textMuted;
  ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('TOP KATEGORI #1', col2X + 40, gridY + 62);

  const topCatName = recap.topCategory?.meta.shortLabel ?? 'Belum Ada';
  const topCatWeight = recap.topCategory
    ? formatWeight(recap.topCategory.grams)
    : '0 g';
  const topCatPct = recap.topCategory ? `${recap.topCategory.percentage}% porsi` : 'Mulai catat';

  ctx.fillStyle = theme.textPrimary;
  ctx.font = '800 50px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(topCatName, col2X + 40, gridY + 150);

  ctx.fillStyle = theme.accentSecondary;
  ctx.font = '800 48px "JetBrains Mono", monospace';
  ctx.fillText(topCatWeight, col2X + 40, gridY + 220);

  ctx.fillStyle = theme.textMuted;
  ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(topCatPct, col2X + 40, gridY + 266);

  // 7. Full-width Card: Waste Summary Single-Use Reduction Impact
  const impactY = gridY + colH + 36;
  const impactH = 300;
  ctx.fillStyle = theme.cardBg;
  drawRoundedRect(ctx, PAD_X, impactY, CONTENT_W, impactH, 36);
  ctx.fill();
  ctx.strokeStyle = theme.cardBorder;
  ctx.stroke();

  ctx.fillStyle = theme.textMuted;
  ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('DAMPAK NYATA PENGURANGAN SEKALI PAKAI / MINGGU', PAD_X + 48, impactY + 64);

  const statCols = [
    {
      value: `${recap.weeklyImpact.totalPcs}`,
      label: 'pcs barang dihindari',
      color: theme.textPrimary,
    },
    {
      value: `${recap.weeklyImpact.totalKg.toLocaleString('id-ID', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })} kg`,
      label: 'plastik dicegah ke TPA',
      color: theme.accent,
    },
    {
      value: `${recap.weeklyImpact.totalCo2Kg.toLocaleString('id-ID', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })} kg`,
      label: 'CO₂e emisi dihemat',
      color: theme.accentSecondary,
    },
  ];

  const thirdW = (CONTENT_W - 96) / 3;
  statCols.forEach((sc, idx) => {
    const sx = PAD_X + 48 + idx * thirdW;
    ctx.fillStyle = sc.color;
    ctx.font = '800 56px "JetBrains Mono", monospace';
    ctx.fillText(sc.value, sx, impactY + 165);

    ctx.fillStyle = theme.textMuted;
    ctx.font = '500 23px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(sc.label, sx, impactY + 216);
  });

  // 8. Footer Callout
  const footerY = 1790;
  ctx.strokeStyle = theme.cardBorder;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(PAD_X, footerY - 56);
  ctx.lineTo(WIDTH - PAD_X, footerY - 56);
  ctx.stroke();

  ctx.fillStyle = theme.textPrimary;
  ctx.font = '700 30px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Pilah dari rumah, jaga bumi tetap lestari.', PAD_X, footerY);

  ctx.fillStyle = theme.accent;
  ctx.font = '700 26px "JetBrains Mono", monospace';
  ctx.fillText('#WasteWiseRecap  #PilahSampah  #GreenMetric', PAD_X, footerY + 48);
}

export function buildRecapCaption(recap: RecapData): string {
  const topCat = recap.topCategory
    ? `${recap.topCategory.meta.shortLabel} (${formatWeight(recap.topCategory.grams)})`
    : 'Belum ada';

  return [
    `WasteWise Recap Minggu Ini (${recap.householdName})`,
    `Eco Persona: ${recap.ecoPersona.title}`,
    `Rata-rata Green Metric: ${recap.averageGreenScore}/100 (Hari terbaik: ${recap.bestDay.dayShort} ${recap.bestDay.score}/100)`,
    `Total sampah terkelola: ${formatWeight(recap.sortedGrams7Days)} (${recap.sortedPercentage}% terpilah)`,
    `Kategori #1: ${topCat}`,
    `Pengurangan sekali pakai: ${recap.weeklyImpact.totalPcs} pcs (${recap.weeklyImpact.totalKg.toFixed(2)} kg · ${recap.weeklyImpact.totalCo2Kg.toFixed(2)} kg CO2e dihemat)`,
    '',
    '#WasteWiseRecap #PilahSampah #GreenMetric #ZeroWasteIndonesia',
  ].join('\n');
}
