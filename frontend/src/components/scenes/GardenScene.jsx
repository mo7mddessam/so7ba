import { useMemo, useRef, useState } from 'react';
import Tree, { stageOf } from '../Tree.jsx';
import Burst from '../Burst.jsx';
import { periodOf } from '../../data/duas.js';

const SIZE = [0, 62, 84, 108, 134, 160];
const MODE = { fajr: 'dusk', shuruq: 'day', duha: 'day', dhuhr: 'day', asr: 'day', maghrib: 'dusk', isha: 'night', night: 'night' };

function Dog({ body = '#c98f55', ear = '#8a5a30', patch = '#f1d2a8' }) {
  return (
    <svg className="g-dog-svg" viewBox="0 0 50 34" width="50" height="34" aria-hidden="true">
      <path className="dog-tail" d="M8 13 Q0 7 3 1" stroke={body} strokeWidth="3.4" fill="none" strokeLinecap="round" />
      <g className="dog-legs-b" stroke={ear} strokeWidth="3.2" strokeLinecap="round"><line x1="13" y1="19" x2="13" y2="30" /><line x1="18" y1="19" x2="18" y2="30" /></g>
      <ellipse cx="23" cy="15" rx="15" ry="7.5" fill={body} />
      <ellipse cx="22" cy="19" rx="9" ry="3.6" fill={patch} />
      <g className="dog-legs-f" stroke={body} strokeWidth="3.2" strokeLinecap="round"><line x1="28" y1="19" x2="28" y2="30" /><line x1="33" y1="19" x2="33" y2="30" /></g>
      <circle cx="39" cy="10" r="7" fill={body} />
      <ellipse cx="44.5" cy="12.5" rx="4.6" ry="3.4" fill={patch} />
      <circle cx="47.6" cy="11.6" r="1.4" fill="#2b1d16" />
      <circle cx="40.8" cy="8.6" r="1.1" fill="#2b1d16" />
      <path className="dog-ear" d="M34 4.5 Q30.5 12 35.5 14 Q37 8.5 36.5 4z" fill={ear} />
    </svg>
  );
}

function Cat() {
  return (
    <svg className="g-cat-svg" viewBox="0 0 40 40" width="38" height="38" aria-hidden="true">
      <path className="cat-tail" d="M9 34 Q-2 32 3 20" stroke="#6b6f7a" strokeWidth="4" fill="none" strokeLinecap="round" />
      <ellipse cx="18" cy="30" rx="11" ry="8" fill="#7b808c" />
      <circle cx="22" cy="16" r="8.2" fill="#7b808c" />
      <path d="M15.5 11 L16.5 3.5 L21 9z M23.5 9 L28 3.5 L29 11z" fill="#7b808c" />
      <ellipse className="cat-eye" cx="19.2" cy="16" rx="1.3" ry="1.7" fill="#ffe27a" />
      <ellipse className="cat-eye" cx="25" cy="16" rx="1.3" ry="1.7" fill="#ffe27a" />
      <path d="M21 19.2 l1.1 1.2 l1.1 -1.2z" fill="#f2a1a8" />
    </svg>
  );
}

function House({ kind = 0, night }) {
  const win = night ? '#ffd56a' : '#bfe3f5';
  const cls = night ? 'h-win lit' : 'h-win';
  const v = [
    { wall: '#f1e4c9', roof: '#b4533f', door: '#7a4b2f' },
    { wall: '#f8f6f0', roof: '#2f7d6b', door: '#5b3b25' },
    { wall: '#f3d58f', roof: '#8a4b3a', door: '#6a3f26' },
  ][kind % 3];
  return (
    <svg className="g-house-svg" viewBox="0 0 90 84" width="90" height="84" aria-hidden="true">
      {kind % 3 !== 1 && <rect x="62" y="6" width="9" height="22" fill="#8c6a55" />}
      {kind % 3 !== 1 && [0, 1, 2].map((k) => <circle key={k} className="smoke" cx="66.5" cy="4" r="4" fill="#fff" style={{ animationDelay: `${k * 1.1}s` }} />)}
      <rect x="10" y="34" width="70" height="46" rx="2" fill={v.wall} />
      {kind % 3 === 1 ? (
        <>
          <rect x="6" y="30" width="78" height="8" rx="2" fill={v.roof} />
          <path d="M33 30 a12 12 0 0 1 24 0z" fill={v.roof} />
          <rect x="44" y="12" width="2" height="8" fill={v.roof} />
        </>
      ) : <path d="M4 36 L45 6 L86 36z" fill={v.roof} />}
      <rect x="37" y="52" width="16" height="28" rx="8" fill={v.door} />
      <circle cx="49" cy="67" r="1.2" fill="#f4d98a" />
      <rect className={cls} x="16" y="46" width="14" height="14" rx="2" fill={win} />
      <rect className={cls} x="60" y="46" width="14" height="14" rx="2" fill={win} />
      <path d="M23 46v14M16 53h14M67 46v14M60 53h14" stroke="rgba(0,0,0,.18)" strokeWidth="1" />
    </svg>
  );
}

function Windmill() {
  return (
    <svg className="g-windmill" viewBox="0 0 80 110" width="64" height="88" aria-hidden="true">
      <path d="M28 108 L36 40 H44 L52 108z" fill="#e8dcc4" />
      <path d="M32 40 L40 24 L48 40z" fill="#9a5a45" />
      <g className="wm-blades" style={{ transformOrigin: '40px 36px' }} stroke="#8a6b52" strokeWidth="3" strokeLinecap="round">
        <path d="M40 36 L40 4M40 36 L40 68M40 36 L8 36M40 36 L72 36" />
        <path d="M40 4 h8 v14 h-8z M40 68 h-8 v-14 h8z M8 36 v-8 h14 v8z M72 36 v8 h-14 v-8z" fill="#fff" strokeWidth="1" />
      </g>
      <circle cx="40" cy="36" r="3.4" fill="#5b3b25" />
    </svg>
  );
}

function Duck() {
  return (
    <svg className="g-duck" viewBox="0 0 30 24" width="30" height="24" aria-hidden="true">
      <ellipse cx="13" cy="16" rx="10" ry="6" fill="#fff" />
      <circle cx="21" cy="9" r="5" fill="#fff" />
      <path d="M25 8.5 l5 1.5 l-5 1.8z" fill="#f4a43a" />
      <circle cx="22.5" cy="8" r="1" fill="#222" />
    </svg>
  );
}


export default function GardenScene({ members = [], meId }) {
  const mode = MODE[periodOf(null)];
  const night = mode === 'night';
  const [picked, setPicked] = useState(null);
  const [burst, setBurst] = useState({});
  const timer = useRef(null);

  const list = useMemo(() => [...members].sort((a, b) => b.level - a.level), [members]);
  const n = list.length;
  // ترتيب بصري: الأكبر في النص عشان البستان يبان متوازن
  const ordered = useMemo(() => {
    const out = [];
    list.forEach((m, k) => (k % 2 ? out.push(m) : out.unshift(m)));
    return out;
  }, [list]);

  const worldW = Math.max(n * 104 + 70, 340);
  const houses = Math.min(6, Math.max(2, Math.ceil(n / 3) + 1));
  const houseKinds = Array.from({ length: houses }, (_, k) => k);

  const poke = (m) => {
    setPicked(m.user_id);
    setBurst((b) => ({ ...b, [m.user_id]: (b[m.user_id] || 0) + 1 }));
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPicked(null), 2600);
  };

  return (
    <section className={`garden garden-${mode} appear`} aria-label="بستان الجروب">
      <div className="garden-scroll">
        <div className="garden-world" style={{ width: `max(100%, ${worldW}px)` }}>
          <div className="g-sky">
            {night ? <span className="g-moon" /> : <span className="g-sun" />}
            {night && Array.from({ length: 22 }, (_, k) => <i key={k} className="g-star" style={{ left: `${(k * 37) % 100}%`, top: `${(k * 17) % 46}%`, animationDelay: `${(k % 7) * 0.4}s` }} />)}
            {[0, 1, 2].map((k) => <span key={k} className="g-cloud" style={{ top: `${8 + k * 15}%`, animationDuration: `${80 + k * 38}s`, animationDelay: `${-k * 28}s`, transform: `scale(${1 - k * 0.18})` }} />)}
            {!night && [0, 1].map((k) => <span key={k} className="g-bird" style={{ top: `${18 + k * 11}%`, animationDelay: `${k * 5}s` }}>
              <svg viewBox="0 0 20 8" width="20" height="8"><path className="sk-wing" d="M1 5 Q5.5 -1 10 5 Q14.5 -1 19 5" fill="none" stroke="rgba(25,45,60,.7)" strokeWidth="1.6" strokeLinecap="round" /></svg>
            </span>)}
          </div>

          <div className="g-hills"><span className="g-hill h1" /><span className="g-hill h2" /></div>
          <div className="g-ground" />

          <div className="g-back">
            {houseKinds.map((k) => (
              <div key={k} className="g-house" style={{ left: `${((k + 0.5) / houses) * 100}%` }}>
                <House kind={k} night={night} />
                {k === 0 && <span className="g-cat"><Cat /></span>}
              </div>
            ))}
            <div className="g-windmill-wrap" style={{ left: '3%' }}><Windmill /></div>
          </div>

          <div className="g-pond" style={{ left: '66%' }}><span className="ripple" /><span className="ripple r2" /><Duck /></div>

          <div className="g-fence" />

          <div className="g-trees" style={{ width: `${Math.max(n * 104, 300)}px` }}>
            {ordered.map((m, k) => {
              const st = stageOf(m.level);
              const size = SIZE[st.stage];
              const sleepy = m.state === 'sleepy';
              const open = picked === m.user_id;
              return (
                <button key={m.user_id} type="button" className={`g-tree ${m.user_id === meId ? 'me' : ''} ${open ? 'open' : ''}`}
                  style={{ animationDelay: `${k * 70}ms` }} onClick={() => poke(m)} aria-label={`${m.name} — مستوى ${m.level}`}>
                  <span className="g-bubble"><b className="num">{m.level}</b> {st.name}</span>
                  <span className={`g-tree-art ${burst[m.user_id] ? `w${burst[m.user_id] % 2}` : ''}`}><Tree level={m.level} sleepy={sleepy} size={size} animate /></span>
                  <Burst trigger={burst[m.user_id]} emoji="🍃" />
                  <span className="g-name">{m.name.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>

          <div className="g-flowers">
            {Array.from({ length: Math.max(8, Math.round(worldW / 58)) }, (_, k) => (
              <span key={k} className="g-flower" style={{ left: `${(k * 53 + 7) % 100}%`, animationDelay: `${(k % 6) * 0.35}s`, bottom: `${(k % 3) * 5}px` }}>{['🌼', '🌷', '🌸', '🌱'][k % 4]}</span>
            ))}
          </div>

          {['🦋', '🦋', '🐝'].map((e, k) => <span key={k} className={`g-fly f${k}`} style={{ animationDelay: `${-k * 6}s` }}>{e}</span>)}

          <div className="g-dog d1" style={{ animationDuration: '26s' }}><span className="g-dog-flip" style={{ animationDuration: '26s' }}><Dog /></span></div>
          <div className="g-dog d2" style={{ animationDuration: '34s', animationDelay: '-11s' }}><span className="g-dog-flip" style={{ animationDuration: '34s', animationDelay: '-11s' }}><Dog body="#4b4b55" ear="#2d2d35" patch="#d9d9e0" /></span></div>
        </div>
      </div>
    </section>
  );
}
