import {random} from 'remotion';

/**
 * Death-cross news reel — everything editable lives here.
 *
 * VERIFY BEFORE PUBLISHING:
 *  1. That the 50-day MA of INDEX_NAME really closed below its 200-day MA on CROSS_DATE (check a chart).
 *  2. PRECEDENT: the "April 2025 reversed within a few months" line came from a single tracker.
 *     Set SHOW_PRECEDENT = false to fall back to the generic wording.
 *  3. The chart is an ILLUSTRATION (synthetic prices) while ILLUSTRATIVE = true, and the reel says so on screen.
 *     To use real data, paste daily closes into REAL_CLOSES (oldest -> newest, at least 260 values) and
 *     set ILLUSTRATIVE = false.
 */
export const INDEX_NAME = 'נאסד"ק';
export const INDEX_TICKER = 'NASDAQ COMPOSITE';
export const CROSS_DATE = '15.12.2026';
export const SHOW_PRECEDENT = true;
export const PRECEDENT_TEXT = 'בפעם הקודמת, באפריל 2025,\nהמגמה התהפכה תוך כמה חודשים.';
export const PRECEDENT_FALLBACK = 'וכבר היו פעמים בעבר\nשהמגמה התהפכה זמן קצר אחרי.';
export const ILLUSTRATIVE = true;
export const REAL_CLOSES: number[] = [];

// ---------- timeline (30fps, 40s) ----------
export const FPS = 30;
export const RW = 1080;
export const RH = 1920;

export const SCENES = {
  hook: {from: 0, len: 100},
  lines: {from: 100, len: 210},
  cross: {from: 310, len: 150},
  plain: {from: 460, len: 230},
  lag: {from: 690, len: 240},
  longterm: {from: 930, len: 180},
  outro: {from: 1110, len: 90},
} as const;
export const TOTAL = 1200;

/** Burned-in captions (sound-off first). Same text as NARRATION-death-cross.md. Frames are absolute. */
export const CAPTIONS: {from: number; to: number; text: string}[] = [
  {from: 8, to: 55, text: `"צלב המוות" הופיע היום ב${INDEX_NAME}.`},
  {from: 55, to: 100, text: 'נשמע מפחיד? בואו נבין מה זה באמת.'},
  {from: 105, to: 160, text: 'יש שני קווים בגרף.'},
  {from: 160, to: 230, text: 'אחד – הממוצע של 50 הימים האחרונים.'},
  {from: 230, to: 305, text: 'השני – של 200 הימים.'},
  {from: 315, to: 455, text: 'כשהקו הקצר חוצה מתחת לארוך –\nקוראים לזה "צלב מוות".'},
  {from: 465, to: 560, text: 'בשפה פשוטה: המחירים בחודשיים האחרונים'},
  {from: 560, to: 640, text: 'נמוכים מהממוצע של השנה האחרונה.'},
  {from: 640, to: 688, text: 'זה הכול.'},
  {from: 695, to: 760, text: 'הבעיה? הוא מאחר.'},
  {from: 760, to: 840, text: 'ממוצע נע מספר על מה שכבר קרה,\nלא על מה שיקרה.'},
  {from: 840, to: 928, text: SHOW_PRECEDENT ? PRECEDENT_TEXT : PRECEDENT_FALLBACK},
  {from: 935, to: 1010, text: 'אם אתם חוסכים לטווח ארוך – פנסיה, השתלמות –'},
  {from: 1010, to: 1105, text: 'סימן טכני אחד הוא לא סיבה לשנות תוכנית.'},
  {from: 1115, to: 1195, text: 'רוצים לבדוק מה זה אומר על התיק שלכם?\nאני כמובן זמין לשיחה 🙏🏼'},
];

// ---------- chart series ----------
const sma = (xs: number[], n: number) =>
  xs.map((_, i) => (i + 1 < n ? NaN : xs.slice(i + 1 - n, i + 1).reduce((a, b) => a + b, 0) / n));

/** Synthetic path: long rally, then a two-month slide, so the 50-day crosses the 200-day at the very end. */
const synthetic = () => {
  const out: number[] = [];
  let p = 100;
  for (let i = 0; i < 420; i++) {
    const drift = i < 300 ? 0.0011 : -0.0042;
    const noise = (random(`dc-${i}`) - 0.5) * 0.022;
    p *= 1 + drift + noise;
    out.push(p);
  }
  return out;
};

const build = () => {
  const closes = !ILLUSTRATIVE && REAL_CLOSES.length >= 260 ? REAL_CLOSES : synthetic();
  const s50 = sma(closes, 50);
  const s200 = sma(closes, 200);
  // first day (after both exist) where the 50 closes below the 200 having been above it
  let cross = closes.length - 1;
  for (let i = 201; i < closes.length; i++) {
    if (s50[i - 1] >= s200[i - 1] && s50[i] < s200[i]) {
      cross = i;
    }
  }
  const end = Math.min(closes.length, cross + 3);
  const start = Math.max(199, end - 200);
  return {
    price: closes.slice(start, end),
    s50: s50.slice(start, end),
    s200: s200.slice(start, end),
    crossIdx: cross - start,
  };
};

export const SERIES = build();
