import React from 'react';
import {C, FONT, MONO} from '../theme';
import {SERIES} from './data';

export const BLUE = '#60a5fa';
export const GRAY = '#cbd5e1';

type Props = {
  w: number;
  h: number;
  /** 0..1 how much of the price line is drawn */
  price: number;
  /** 0..1 how much of each moving average is drawn */
  ma50: number;
  ma200: number;
  /** 0..1 cross marker */
  mark: number;
  /** 0..1 labels next to the line ends */
  labels: number;
  /** 0..1 "rear-view" shading over the lag window */
  lag?: number;
  frame: number;
};

const path = (ys: number[], x: (i: number) => number, y: (v: number) => number) => {
  let d = '';
  ys.forEach((v, i) => {
    if (Number.isNaN(v)) return;
    d += `${d ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`;
  });
  return d;
};

export const Chart: React.FC<Props> = ({w, h, price, ma50, ma200, mark, labels, lag = 0, frame}) => {
  const {price: p, s50, s200, crossIdx} = SERIES;
  const n = p.length;
  const all = [...p, ...s50, ...s200].filter((v) => !Number.isNaN(v));
  const lo = Math.min(...all);
  const hi = Math.max(...all);
  const pad = 70;
  const x = (i: number) => pad + (i / (n - 1)) * (w - pad * 2);
  const y = (v: number) => pad + (1 - (v - lo) / (hi - lo)) * (h - pad * 2);
  const cx = x(crossIdx);
  const cy = y(s50[crossIdx]);
  const pulse = 1 + 0.12 * Math.sin(frame / 5);
  const r = 46 * mark * pulse;
  const dash = (len: number) => ({strokeDasharray: 4000, strokeDashoffset: 4000 * (1 - len)});

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{direction: 'ltr', overflow: 'visible'}}>
      <defs>
        <linearGradient id="dc-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.mint} stopOpacity={0.18} />
          <stop offset="100%" stopColor={C.mint} stopOpacity={0} />
        </linearGradient>
        <filter id="dc-glow">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {/* grid */}
      {[0, 1, 2, 3, 4].map((g) => (
        <line key={g} x1={pad} x2={w - pad} y1={pad + (g * (h - pad * 2)) / 4} y2={pad + (g * (h - pad * 2)) / 4} stroke={C.line} strokeWidth={1.5} />
      ))}
      {/* lag window: the last 50 days the short average is still "catching up" on */}
      {lag > 0 ? (
        <g opacity={lag}>
          <rect x={x(n - 50)} y={pad - 20} width={x(n - 1) - x(n - 50)} height={h - pad * 2 + 40} fill={C.gold} fillOpacity={0.08} stroke={C.gold} strokeOpacity={0.5} strokeDasharray="10 10" rx={12} />
          <text x={(x(n - 50) + x(n - 1)) / 2} y={pad - 34} textAnchor="middle" fontFamily={MONO} fontSize={28} fill={C.gold}>
            ← 50 DAYS
          </text>
        </g>
      ) : null}
      {/* price */}
      <path d={`${path(p, x, y)}L${x(n - 1)},${h - pad}L${x(0)},${h - pad}Z`} fill="url(#dc-fill)" opacity={price * 0.9} />
      <path d={path(p, x, y)} fill="none" stroke={C.mint} strokeOpacity={0.55} strokeWidth={4} strokeLinejoin="round" style={dash(price)} />
      {/* moving averages */}
      <path d={path(s200, x, y)} fill="none" stroke={GRAY} strokeWidth={9} strokeLinecap="round" style={dash(ma200)} />
      <path d={path(s50, x, y)} fill="none" stroke={BLUE} strokeWidth={9} strokeLinecap="round" filter="url(#dc-glow)" style={dash(ma50)} />
      {/* labels */}
      <g opacity={labels} fontFamily={FONT} fontWeight={800} fontSize={40}>
        <text x={x(Math.floor(n * 0.45))} y={y(s50[Math.floor(n * 0.45)]) - 30} fill={BLUE} textAnchor="middle">
          ממוצע 50
        </text>
        <text x={x(Math.floor(n * 0.42))} y={y(s200[Math.floor(n * 0.42)]) + 80} fill={GRAY} textAnchor="middle">
          ממוצע 200
        </text>
      </g>
      {/* cross marker */}
      {mark > 0 ? (
        <g>
          <circle cx={cx} cy={cy} r={r * 1.9} fill={C.red} fillOpacity={0.12 * mark} />
          <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.red} strokeWidth={6} />
          <g stroke={C.red} strokeWidth={10} strokeLinecap="round" opacity={mark}>
            <line x1={cx - 22} y1={cy - 22} x2={cx + 22} y2={cy + 22} />
            <line x1={cx + 22} y1={cy - 22} x2={cx - 22} y2={cy + 22} />
          </g>
        </g>
      ) : null}
    </svg>
  );
};
