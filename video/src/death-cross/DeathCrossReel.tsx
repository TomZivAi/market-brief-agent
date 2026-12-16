import React from 'react';
import {AbsoluteFill, Audio, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, ease, rise} from '../lib/anim';
import {findAudio} from '../lib/assets';
import {C, FONT, MONO} from '../theme';
import {Sfx} from '../components/Sfx';
import {BLUE, Chart, GRAY} from './Chart';
import {CAPTIONS, CROSS_DATE, ILLUSTRATIVE, INDEX_NAME, INDEX_TICKER, RW, SCENES as S, SHOW_PRECEDENT} from './data';

const win = (f: number, from: number, len: number, fade = 12) =>
  interpolate(f, [from, from + fade, from + len - fade, from + len], [0, 1, 1, 0], clamp);

// ---------- layers ----------

const Backdrop: React.FC<{f: number}> = ({f}) => {
  const red = interpolate(f, [S.cross.from, S.cross.from + 8, S.cross.from + 40], [0, 0.35, 0.08], clamp) * (f < S.longterm.from ? 1 : 0);
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 35%, #172443 0%, ${C.bg} 55%, ${C.bgDeep} 100%)`}}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${C.line} 1px, transparent 1px), linear-gradient(90deg, ${C.line} 1px, transparent 1px)`,
          backgroundSize: '90px 90px',
          backgroundPosition: `0px ${(f * 0.6) % 90}px`,
          opacity: 0.45,
          maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 80%)',
        }}
      />
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, ${C.red} 0%, transparent 70%)`, opacity: red}} />
      <AbsoluteFill style={{backgroundImage: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 1px, transparent 1px, transparent 4px)'}} />
    </AbsoluteFill>
  );
};

const Header: React.FC<{f: number}> = ({f}) => {
  const o = ease(f, S.lines.from - 10, S.lines.from + 10) * interpolate(f, [S.outro.from, S.outro.from + 10], [1, 0], clamp);
  const blink = Math.floor(f / 15) % 2 === 0 ? 1 : 0.3;
  return (
    <div style={{position: 'absolute', top: 90, left: 60, right: 60, display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: o}}>
      <div style={{fontSize: 60, fontWeight: 900, color: C.text}}>
        ☠️ צלב המוות <span style={{color: C.red}}>ב{INDEX_NAME}</span>
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: 14, fontFamily: MONO, fontSize: 26, color: C.muted, direction: 'ltr'}}>
        <span style={{width: 16, height: 16, borderRadius: 8, background: C.red, opacity: blink, boxShadow: `0 0 14px ${C.red}`}} />
        {CROSS_DATE}
      </div>
    </div>
  );
};

const Card: React.FC<{o: number; children: React.ReactNode; border?: string}> = ({o, children, border = C.line}) => (
  <div
    style={{
      position: 'absolute',
      top: 1190,
      left: 60,
      right: 60,
      height: 250,
      opacity: o,
      transform: `translateY(${(1 - o) * 30}px)`,
      borderRadius: 32,
      background: C.panel,
      border: `2px solid ${border}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 40,
      color: C.text,
      boxShadow: '0 20px 60px rgba(0,0,0,0.45)',
    }}
  >
    {children}
  </div>
);

const Chip: React.FC<{color: string; label: string; o: number}> = ({color, label, o}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 18, opacity: o, fontSize: 52, fontWeight: 800}}>
    <span style={{width: 80, height: 12, borderRadius: 6, background: color, boxShadow: `0 0 16px ${color}`}} />
    {label}
  </div>
);

const Hook: React.FC<{f: number; fps: number}> = ({f, fps}) => {
  const o = win(f, S.hook.from, S.hook.len, 10);
  const pop = rise(f, fps, 4, 10);
  const shake = f < 20 ? Math.sin(f * 2.3) * (20 - f) * 0.8 : 0;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: o, top: -180}}>
      <div style={{fontSize: 260, transform: `scale(${pop}) translateX(${shake}px)`}}>☠️</div>
      <div style={{fontSize: 170, fontWeight: 900, color: C.red, lineHeight: 1, textShadow: `0 0 50px ${C.red}88`, transform: `scale(${0.7 + 0.3 * pop}) translateX(${-shake}px)`}}>
        צלב המוות
      </div>
      <div style={{marginTop: 40, fontSize: 64, fontWeight: 700, color: C.text, opacity: ease(f, 18, 32)}}>
        הופיע היום ב{INDEX_NAME}
      </div>
      <div style={{marginTop: 26, fontFamily: MONO, fontSize: 30, color: C.muted, letterSpacing: 4, direction: 'ltr', opacity: ease(f, 28, 42)}}>
        {INDEX_TICKER} · 50D ↓ 200D
      </div>
    </AbsoluteFill>
  );
};

const ChartLayer: React.FC<{f: number}> = ({f}) => {
  const o = interpolate(f, [S.lines.from, S.lines.from + 15, S.longterm.from - 10, S.longterm.from + 5], [0, 1, 1, 0], clamp);
  const zoom = 1 + 0.05 * ease(f, S.cross.from, S.cross.from + 40) - 0.05 * ease(f, S.plain.from, S.plain.from + 30);
  return (
    <div style={{position: 'absolute', top: 220, left: 40, opacity: o, transform: `scale(${zoom})`, transformOrigin: '85% 60%'}}>
      <Chart
        w={RW - 80}
        h={940}
        frame={f}
        price={ease(f, S.lines.from + 5, S.lines.from + 60)}
        ma50={ease(f, 160, 225)}
        ma200={ease(f, 230, 295)}
        labels={ease(f, 290, 310)}
        mark={ease(f, S.cross.from + 15, S.cross.from + 45)}
        lag={ease(f, 760, 790)}
      />
      {ILLUSTRATIVE ? (
        <div style={{position: 'absolute', top: 10, left: 20, fontSize: 24, color: C.muted, border: `1px solid ${C.dim}`, borderRadius: 10, padding: '4px 14px'}}>גרף להמחשה</div>
      ) : null}
    </div>
  );
};

const Cards: React.FC<{f: number}> = ({f}) => {
  const lines = win(f, S.lines.from + 50, S.lines.len - 50);
  const cross = win(f, S.cross.from + 20, S.cross.len - 20);
  const plain = win(f, S.plain.from, S.plain.len);
  const lagA = win(f, S.lag.from, 150);
  const lagB = win(f, S.lag.from + 150, S.lag.len - 150);
  return (
    <>
      <Card o={lines}>
        <Chip color={BLUE} label="50 יום" o={ease(f, 160, 175)} />
        <Chip color={GRAY} label="200 יום" o={ease(f, 230, 245)} />
      </Card>
      <Card o={cross} border={C.red}>
        <div style={{textAlign: 'center'}}>
          <div style={{fontSize: 76, fontWeight: 900, color: C.red}}>הקצר חצה מתחת לארוך</div>
          <div style={{fontFamily: MONO, fontSize: 34, color: C.muted, direction: 'ltr', marginTop: 8}}>50D &lt; 200D · {CROSS_DATE}</div>
        </div>
      </Card>
      <Card o={plain}>
        <div style={{display: 'flex', alignItems: 'center', gap: 34, fontSize: 64, fontWeight: 900}}>
          <span style={{color: BLUE}}>מגמה קצרה</span>
          <span style={{color: C.red, fontFamily: MONO, direction: 'ltr', transform: `scale(${1 + 0.15 * Math.sin(f / 6)})`}}>&lt;</span>
          <span style={{color: GRAY}}>מגמה ארוכה</span>
        </div>
      </Card>
      <Card o={lagA} border={C.gold}>
        <div style={{textAlign: 'center'}}>
          <div style={{fontSize: 72, fontWeight: 900, color: C.gold}}>🪞 מראה אחורית</div>
          <div style={{fontSize: 42, color: C.muted, marginTop: 6}}>מספר מה כבר קרה – לא מה שיקרה</div>
        </div>
      </Card>
      <Card o={lagB} border={C.mint}>
        <div style={{textAlign: 'center'}}>
          {SHOW_PRECEDENT ? (
            <>
              <div style={{fontSize: 64, fontWeight: 900, color: C.mint}}>אפריל 2025 ← התהפך</div>
              <div style={{fontSize: 40, color: C.muted, marginTop: 6}}>תוך כמה חודשים</div>
            </>
          ) : (
            <div style={{fontSize: 60, fontWeight: 900, color: C.mint}}>זה כבר קרה בעבר</div>
          )}
        </div>
      </Card>
    </>
  );
};

/** 30 years of saving as a ruler; the "two months" the cross measures is a sliver at the end. */
const LongTerm: React.FC<{f: number}> = ({f}) => {
  const o = win(f, S.longterm.from, S.longterm.len);
  const fill = ease(f, S.longterm.from + 10, S.longterm.from + 70);
  const sliver = ease(f, S.longterm.from + 70, S.longterm.from + 95);
  const years = 30;
  const barW = RW - 160;
  const sliverW = Math.max(6, (barW * (2 / 12)) / years);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: o, top: -260}}>
      <div style={{fontSize: 56, fontWeight: 800, color: C.muted, marginBottom: 40}}>30 שנות חיסכון</div>
      <div style={{position: 'relative', width: barW, height: 90, direction: 'ltr'}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 20, background: C.panelSolid, border: `2px solid ${C.line}`}} />
        <div style={{position: 'absolute', top: 0, bottom: 0, left: 0, width: barW * fill, borderRadius: 20, background: `linear-gradient(90deg, ${C.mint}55, ${C.mint})`}} />
        {new Array(years + 1).fill(0).map((_, i) => (
          <div key={i} style={{position: 'absolute', left: (i / years) * barW, top: i % 5 === 0 ? -18 : -8, width: 2, height: i % 5 === 0 ? 18 : 8, background: C.dim}} />
        ))}
        <div style={{position: 'absolute', right: 0, top: -14, bottom: -14, width: sliverW, background: C.red, opacity: sliver, boxShadow: `0 0 24px ${C.red}`, borderRadius: 3}} />
        <div style={{position: 'absolute', right: -10, top: 120, opacity: sliver, direction: 'rtl', fontSize: 46, fontWeight: 800, color: C.red}}>↑ חודשיים</div>
      </div>
      <div style={{marginTop: 220, fontSize: 82, fontWeight: 900, color: C.text, textAlign: 'center', lineHeight: 1.2, opacity: ease(f, S.longterm.from + 95, S.longterm.from + 115)}}>
        טווח ארוך
        <span style={{color: C.gold, fontFamily: MONO, margin: '0 24px'}}>≠</span>
        <br />
        גרף של חודשיים
      </div>
    </AbsoluteFill>
  );
};

const Outro: React.FC<{f: number; fps: number}> = ({f, fps}) => {
  const lf = f - S.outro.from;
  if (lf < 0) return null;
  const logo = rise(lf, fps, 2, 12);
  const ring = ease(lf, 0, 30);
  const r = 140;
  const circ = 2 * Math.PI * r;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', top: -260, opacity: ease(lf, 0, 10)}}>
      <svg width={380} height={380} viewBox="0 0 380 380" style={{transform: `scale(${0.6 + logo * 0.4})`}}>
        <circle cx={190} cy={190} r={r} fill={C.bg} stroke={C.gold} strokeWidth={6} strokeDasharray={`${circ * ring} ${circ}`} transform="rotate(-90 190 190)" />
        <text x={190} y={228} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={112} fill={C.gold} opacity={logo}>
          TZ
        </text>
      </svg>
      <div style={{fontSize: 100, fontWeight: 900, color: C.text, direction: 'ltr', opacity: ease(lf, 12, 28)}}>Tom Ziv</div>
      <div style={{fontSize: 50, color: C.mint, fontWeight: 600, opacity: ease(lf, 20, 36)}}>תכנון פיננסי והשקעות</div>
      <div style={{fontFamily: MONO, fontSize: 34, color: C.gold, direction: 'ltr', marginTop: 26, opacity: ease(lf, 30, 46)}}>ziv-finance.co.il</div>
    </AbsoluteFill>
  );
};

const Captions: React.FC<{f: number}> = ({f}) => {
  const cap = CAPTIONS.find((c) => f >= c.from && f < c.to);
  if (!cap) return null;
  const lf = f - cap.from;
  const o = interpolate(lf, [0, 5], [0, 1], clamp) * interpolate(f, [cap.to - 5, cap.to], [1, 0], clamp);
  return (
    <div style={{position: 'absolute', top: 1500, left: 50, right: 50, display: 'flex', justifyContent: 'center', opacity: o}}>
      <div
        style={{
          whiteSpace: 'pre-line',
          textAlign: 'center',
          fontSize: 54,
          fontWeight: 800,
          lineHeight: 1.35,
          color: '#fff',
          background: 'rgba(5, 10, 22, 0.78)',
          borderRadius: 24,
          padding: '20px 36px',
          transform: `scale(${0.94 + 0.06 * Math.min(1, lf / 6)})`,
        }}
      >
        {cap.text}
      </div>
    </div>
  );
};

const Disclaimer: React.FC = () => (
  <div style={{position: 'absolute', bottom: 70, left: 0, right: 0, textAlign: 'center', fontSize: 24, color: C.dim}}>
    אין באמור ייעוץ השקעות או המלצה{ILLUSTRATIVE ? ' · הגרף להמחשה בלבד' : ''}
  </div>
);

// ---------- composition ----------

export const DeathCrossReel: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const voice = findAudio('voice/death-cross');
  const music = findAudio('music/bed');
  return (
    <AbsoluteFill style={{direction: 'rtl', fontFamily: FONT, backgroundColor: C.bg}}>
      <Backdrop f={f} />
      <Header f={f} />
      <Hook f={f} fps={fps} />
      <ChartLayer f={f} />
      <Cards f={f} />
      <LongTerm f={f} />
      <Outro f={f} fps={fps} />
      <Captions f={f} />
      <Disclaimer />

      <Sfx name="riser" at={0} volume={0.4} />
      <Sfx name="impact" at={6} volume={0.8} />
      <Sfx name="whoosh" at={S.lines.from} volume={0.5} />
      <Sfx name="impact" at={S.cross.from + 15} volume={0.9} />
      <Sfx name="whoosh" at={S.plain.from} volume={0.4} />
      <Sfx name="beep" at={S.lag.from} volume={0.4} />
      <Sfx name="whoosh" at={S.longterm.from} volume={0.4} />
      <Sfx name="ping" at={S.outro.from + 20} volume={0.5} />
      {voice ? <Audio src={voice} /> : null}
      {music ? <Audio src={music} volume={0.15} loop /> : null}
    </AbsoluteFill>
  );
};
