import { useEffect, useMemo, useState } from 'react';
import Burst from '../Burst.jsx';
import { DUAS, PERIODS, periodOf } from '../../data/duas.js';
import { useNow } from '../../hooks/useNow.js';

// كل فترة من اليوم لها سماء وشمس/قمر وتلال وألوان مسجد خاصة بيها.
const SKY = {
  fajr: { sky: ['#0a1733', '#27396b', '#b8667f', '#f4b27a'], moon: { x: 135, y: 62 }, stars: 0.75, clouds: 0.25, hills: ['#1d2c50', '#15213d'], mosque: '#0b1326', lit: true, glow: ['#f6a56a', 0.55] },
  shuruq: { sky: ['#2f4a7a', '#c97d86', '#f6b26b', '#ffdf93'], sun: { x: 150, y: 176, r: 21, c: '#ffd37a' }, stars: 0.08, clouds: 0.75, hills: ['#4a5878', '#323c5b'], mosque: '#1c2542', lit: false, glow: ['#ffcf7a', 0.6], birds: true },
  duha: { sky: ['#3b97df', '#74c2f0', '#c4eafa'], sun: { x: 150, y: 80, r: 20, c: '#fff4b3' }, stars: 0, clouds: 0.95, hills: ['#7ab98a', '#559b70'], mosque: '#1f5a49', lit: false, glow: ['#fff3b0', 0.35], birds: true },
  dhuhr: { sky: ['#1f86e0', '#56b4f0', '#b5e3fb'], sun: { x: 200, y: 44, r: 19, c: '#fffbd0' }, stars: 0, clouds: 0.9, hills: ['#6fb583', '#4c9a68'], mosque: '#1b5242', lit: false, glow: ['#ffffff', 0.35], birds: true },
  asr: { sky: ['#3c8fd0', '#8ec0e0', '#f3d9a2', '#fbc37a'], sun: { x: 255, y: 96, r: 20, c: '#ffd88a' }, stars: 0, clouds: 0.8, hills: ['#7ea36d', '#5d8a56'], mosque: '#2b4a3c', lit: false, glow: ['#ffcf80', 0.5], birds: true },
  maghrib: { sky: ['#2a2860', '#8e3f78', '#e2605a', '#fbab5a'], sun: { x: 262, y: 178, r: 23, c: '#ff9a4d' }, stars: 0.2, clouds: 0.6, hills: ['#4a2f58', '#2e2040'], mosque: '#160f2a', lit: true, glow: ['#ff8a4d', 0.65] },
  isha: { sky: ['#060d22', '#10204a', '#1c3366'], moon: { x: 262, y: 60, big: true }, stars: 1, clouds: 0.18, hills: ['#14224a', '#0c1634'], mosque: '#040915', lit: true, glow: ['#8fb2ff', 0.2] },
  night: { sky: ['#03060f', '#070f27', '#0f1d44'], moon: { x: 140, y: 64, big: true }, stars: 1, clouds: 0.1, hills: ['#0e1838', '#080f26'], mosque: '#02050d', lit: true, glow: ['#6f93ff', 0.16], shooting: true },
};

const STARS = Array.from({ length: 46 }, (_, i) => ({
  x: (i * 83.7) % 400, y: (i * 47.3) % 120, r: 0.6 + ((i * 7) % 5) * 0.28, d: (i % 9) * 0.45, dur: 2.2 + (i % 5) * 0.7,
}));

function Mosque({ fill, lit }) {
  const win = lit ? '#ffd56a' : 'rgba(255,255,255,0.18)';
  return (
    <g className="sk-mosque">
      <rect x="196" y="112" width="12" height="94" fill={fill} />
      <path d="M194 112 L202 92 L210 112 Z" fill={fill} />
      <rect x="192" y="126" width="20" height="4" rx="1" fill={fill} />
      <circle cx="202" cy="88" r="2" fill={fill} />
      <rect x="312" y="112" width="12" height="94" fill={fill} />
      <path d="M310 112 L318 92 L326 112 Z" fill={fill} />
      <rect x="308" y="126" width="20" height="4" rx="1" fill={fill} />
      <circle cx="318" cy="88" r="2" fill={fill} />
      <path d="M222 170 C222 138 240 124 260 124 C280 124 298 138 298 170 Z" fill={fill} />
      <rect x="259" y="104" width="2" height="22" fill={fill} />
      <path d="M264 100 a6 6 0 1 1 -2 -9 a4.5 4.5 0 1 0 2 9z" fill={fill} />
      <path d="M208 176 C208 160 218 152 228 152 C238 152 248 160 248 176 Z" fill={fill} />
      <path d="M272 176 C272 160 282 152 292 152 C302 152 312 160 312 176 Z" fill={fill} />
      <rect x="208" y="168" width="104" height="40" fill={fill} />
      {[232, 252, 272, 292].map((x) => <path key={x} d={`M${x - 5} 196 v-12 a5 5 0 0 1 10 0 v12z`} fill={win} className={lit ? 'sk-win' : ''} />)}
      <path d="M255 208 v-16 a5 5 0 0 1 10 0 v16z" fill={win} className={lit ? 'sk-win' : ''} />
    </g>
  );
}

function Palm({ x, s = 1, fill, delay = 0 }) {
  return (
    <g transform={`translate(${x} 206) scale(${s})`}>
      <g className="sk-palm" style={{ animationDelay: `${delay}s` }}>
        <path d="M0 0 C2 -26 -2 -46 3 -66" stroke={fill} strokeWidth="3.4" fill="none" strokeLinecap="round" />
        {[-62, -30, 0, 30, 62].map((a) => (
          <path key={a} d="M3 -66 C14 -74 28 -72 36 -62 C24 -68 12 -66 3 -66z" fill={fill} transform={`rotate(${a - 90} 3 -66)`} />
        ))}
      </g>
    </g>
  );
}

function Bird({ y, d, s = 1 }) {
  return (
    <g transform={`translate(0 ${y}) scale(${s})`}>
      <g className="sk-bird" style={{ animationDelay: `${d}s` }}>
        <path className="sk-wing" d="M-7 0 Q-3.5 -5 0 0 Q3.5 -5 7 0" fill="none" stroke="rgba(20,40,60,.65)" strokeWidth="1.4" strokeLinecap="round" />
      </g>
    </g>
  );
}

function Cloud({ y, s, dur, delay, op }) {
  return (
    <g transform={`translate(0 ${y}) scale(${s})`}>
      <g className="sk-cloud" style={{ animationDuration: `${dur}s`, animationDelay: `${delay}s`, opacity: op }}>
        <path d="M0 22 q0 -12 14 -12 q4 -12 20 -9 q12 -8 24 3 q16 -1 16 12 q0 6 -6 6 H6 q-6 0 -6 -0z" fill="#fff" />
      </g>
    </g>
  );
}

export default function SkyScene({ times, skew = 0 }) {
  const now = useNow(30_000) + skew;
  const period = periodOf(times, now);
  const cfg = SKY[period];
  const list = DUAS[period];
  const [i, setI] = useState(0);
  const [amen, setAmen] = useState(0);

  useEffect(() => { setI(0); }, [period]);
  useEffect(() => {
    const id = window.setInterval(() => setI((n) => (n + 1) % list.length), 9000);
    return () => window.clearInterval(id);
  }, [list.length, i]);

  const marquee = useMemo(() => [...list, ...list], [list]);
  const gid = `sky-${period}`;
  const clock = new Date(now).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Cairo' });

  return (
    <section className={`sky sky-${period} appear`} aria-label="دعاء الوقت">
      <svg className="sky-svg" viewBox="0 0 400 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            {cfg.sky.map((c, k) => <stop key={k} offset={`${(k / (cfg.sky.length - 1)) * 100}%`} stopColor={c} />)}
          </linearGradient>
          <radialGradient id={`${gid}-glow`}>
            <stop offset="0%" stopColor={cfg.glow[0]} stopOpacity={cfg.glow[1]} />
            <stop offset="100%" stopColor={cfg.glow[0]} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="400" height="220" fill={`url(#${gid})`} />

        {cfg.stars > 0 && (
          <g opacity={cfg.stars}>
            {STARS.map((s, k) => <circle key={k} className="sk-star" cx={s.x} cy={s.y} r={s.r} fill="#fff" style={{ animationDelay: `${s.d}s`, animationDuration: `${s.dur}s` }} />)}
          </g>
        )}
        {cfg.shooting && <path className="sk-shoot" d="M0 0 L-34 12" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />}

        {cfg.sun && (
          <g className="sk-sun" style={{ transformOrigin: `${cfg.sun.x}px ${cfg.sun.y}px` }}>
            <circle cx={cfg.sun.x} cy={cfg.sun.y} r={cfg.sun.r * 4.2} fill={`url(#${gid}-glow)`} className="sk-pulse" />
            <g className="sk-rays" style={{ transformOrigin: `${cfg.sun.x}px ${cfg.sun.y}px` }} stroke={cfg.sun.c} strokeOpacity=".45" strokeWidth="2" strokeLinecap="round">
              {Array.from({ length: 14 }, (_, k) => {
                const a = (k / 14) * Math.PI * 2;
                const r1 = cfg.sun.r + 7, r2 = cfg.sun.r + (k % 2 ? 15 : 21);
                return <line key={k} x1={cfg.sun.x + Math.cos(a) * r1} y1={cfg.sun.y + Math.sin(a) * r1} x2={cfg.sun.x + Math.cos(a) * r2} y2={cfg.sun.y + Math.sin(a) * r2} />;
              })}
            </g>
            <circle cx={cfg.sun.x} cy={cfg.sun.y} r={cfg.sun.r} fill={cfg.sun.c} />
          </g>
        )}

        {cfg.moon && (
          <g className="sk-moon">
            <circle cx={cfg.moon.x} cy={cfg.moon.y} r={cfg.moon.big ? 64 : 40} fill={`url(#${gid}-glow)`} className="sk-pulse" />
            <path d={`M${cfg.moon.x + 4} ${cfg.moon.y - 19} a19 19 0 1 0 0 38 a15 15 0 1 1 0 -38z`} fill="#fdf6d8" />
          </g>
        )}

        <ellipse cx="200" cy="205" rx="230" ry="44" fill={`url(#${gid}-glow)`} />

        {cfg.clouds > 0.05 && [
          { y: 22, s: 1.1, dur: 70, delay: -12, op: cfg.clouds },
          { y: 62, s: 0.8, dur: 95, delay: -50, op: cfg.clouds * 0.8 },
          { y: 38, s: 1.4, dur: 120, delay: -90, op: cfg.clouds * 0.65 },
        ].map((c, k) => <Cloud key={k} {...c} />)}

        {cfg.birds && <><Bird y={48} d={0} /><Bird y={60} d={1.4} s={0.8} /><Bird y={36} d={3} s={0.9} /></>}

        <path d="M0 170 Q60 140 130 162 T260 158 T400 150 V220 H0z" fill={cfg.hills[0]} />
        <path d="M0 190 Q80 168 170 186 T330 178 T400 184 V220 H0z" fill={cfg.hills[1]} />
        <g transform="translate(-60 0)"><Mosque fill={cfg.mosque} lit={cfg.lit} /></g>
        <Palm x={40} s={1.05} fill={cfg.mosque} />
        <Palm x={74} s={0.78} fill={cfg.mosque} delay={-1.2} />
        <Palm x={118} s={0.7} fill={cfg.mosque} delay={-2} />
        <Palm x={292} s={0.85} fill={cfg.mosque} delay={-0.4} />
        <Palm x={362} s={0.95} fill={cfg.mosque} delay={-0.6} />
        <rect y="206" width="400" height="14" fill={cfg.mosque} />
      </svg>

      <div className="sky-top">
        <span className="sky-chip">{PERIODS[period].label}</span>
        <span className="sky-clock num">{clock}</span>
      </div>

      <div className="sky-dua" onClick={() => setI((n) => (n + 1) % list.length)} role="button" tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setI((n) => (n + 1) % list.length); }}>
        <p key={`${period}-${i}`} className="sky-dua-text">{list[i]}</p>
      </div>

      <div className="sky-actions">
        <div className="sky-dots" aria-hidden="true">
          {list.map((_, k) => <span key={k} className={k === i ? 'on' : ''} />)}
        </div>
        <button className="sky-amen" onClick={() => setAmen((n) => n + 1)} aria-label="آمين">
          <Burst trigger={amen} emoji="🤲" />
          🤲 آمين
        </button>
      </div>

      <div className="sky-marquee" aria-hidden="true">
        <div className="sky-track">
          {marquee.map((t, k) => <span key={k}>{t}<b>✦</b></span>)}
        </div>
      </div>
    </section>
  );
}
