import Icon from '../Icon.jsx';
import ProgressRing from '../ProgressRing.jsx';
import { useNow } from '../../hooks/useNow.js';
import { buildPrayerList, pickFocus } from './prayerState.js';
import { clock, countdown, remainingText } from '../../utils/format.js';
import { STATUSES } from '../../utils/constants.js';

export default function PrayerHero({ today, times, skew = 0, onRecord }) {
  const now = useNow(1000) + skew;
  const list = buildPrayerList(today, times, now);
  const focus = pickFocus(list);
  const done = list.filter((p) => p.status).length;

  let ring = 0;
  let title = '';
  let big = '--:--';
  let sub = '';
  let canRecord = false;
  if (focus && times) {
    const { p, kind } = focus;
    if (kind === 'now') {
      ring = (now - p.start) / (p.end - p.start);
      title = `الآن: ${p.name}`;
      big = countdown(p.end - now);
      sub = `متبقي على خروج الوقت · ينتهي ${clock(p.end)}`;
      canRecord = !p.status;
    } else {
      const idx = list.indexOf(p);
      const prev = idx > 0 ? list[idx - 1] : null;
      const from = prev ? prev.start : p.start - 6 * 3600_000;
      ring = (now - from) / (p.start - from);
      title = `الصلاة القادمة: ${p.name}`;
      big = countdown(p.start - now);
      sub = `تبدأ ${clock(p.start)} · بعد ${remainingText(p.start - now)}`;
    }
  } else if (focus) {
    title = focus.kind === 'now' ? `الآن: ${focus.p.name}` : `القادمة: ${focus.p.name}`;
    sub = 'مواقيت الصلاة غير متاحة حاليًا';
  }

  return (
    <section className="prayer-hero appear" aria-label="الصلوات">
      <div className="scene" aria-hidden="true">
        <Icon name="mosque" size={140} stroke={1} className="scene-mosque" />
      </div>
      <div className="hero-ring">
        <ProgressRing size={236} stroke={11} value={ring} track="var(--hero-ring-bg)" color="var(--hero-ring)">
          <div className="hero-inner">
            <Icon name="mosque" size={30} />
            <div className="hero-title">{title}</div>
            <div className="hero-time num">{big}</div>
            <div className="hero-sub">{sub}</div>
          </div>
        </ProgressRing>
      </div>

      {canRecord && (
        <button className="btn btn-gold hero-cta" onClick={() => onRecord(focus.p)}>
          <Icon name="check" size={18} /> سجّل صلاة {focus.p.name}
        </button>
      )}

      <div className="prayer-row" role="list">
        {list.map((p) => {
          const state = p.status ? 'done' : p.phase === 'now' ? 'now' : p.phase === 'ended' ? 'missed' : 'upcoming';
          return (
            <button key={p.key} role="listitem" className={`p-node ${state}`} onClick={() => onRecord(p)}
              aria-label={`${p.name} — ${p.status ? STATUSES[p.status]?.label : state === 'upcoming' ? 'لسه' : 'غير مسجلة'}`}>
              <span className="p-circle">
                <Icon name={state === 'done' ? 'check' : p.icon} size={22} />
              </span>
              <span className="p-name">{p.name}</span>
              {p.start && <span className="p-time num">{clock(p.start)}</span>}
            </button>
          );
        })}
      </div>

      <div className="hero-banner">
        <Icon name="leaf" size={18} />
        <span>معاً نحافظ على صلاتنا</span>
        <span className="badge badge-gold num">{done}/5 اليوم</span>
      </div>
    </section>
  );
}
