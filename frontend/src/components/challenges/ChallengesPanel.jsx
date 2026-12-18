import { useCallback, useEffect, useState } from 'react';
import Icon from '../Icon.jsx';
import ProgressRing from '../ProgressRing.jsx';
import { Async, SkeletonCard } from '../States.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useToast } from '../../context/ToastContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { challengesApi } from '../../api/index.js';
import { FAST_DAY } from '../../utils/constants.js';

async function loadAll(groupId) {
  const [ch, quran, adhkar] = await Promise.all([
    challengesApi.today(groupId),
    challengesApi.quran(groupId),
    challengesApi.adhkar(groupId),
  ]);
  return { ch, quran, adhkar };
}

function Card({ icon, title, done, progress, children, delay = 0 }) {
  return (
    <div className={`challenge ${done ? 'done' : ''} appear`} style={{ animationDelay: `${delay}ms` }}>
      <div className="row-between">
        <span className="ch-icon"><Icon name={icon} size={24} /></span>
        {done ? <span className="badge"><Icon name="check" size={14} /> تم</span> : <span className="badge badge-muted">لسه</span>}
      </div>
      <h3>{title}</h3>
      <div className="stack-sm">{children}</div>
      <div className="progress" aria-hidden="true"><span style={{ width: `${Math.round(progress * 100)}%` }} /></div>
    </div>
  );
}

/**
 * The 4 independent daily challenges of one group.
 * Privacy: only aggregates are shown for other members (no sadaqa amounts exist in the API, and fasting is
 * shown only as a count — never the kind of fasting).
 */
export default function ChallengesPanel({ groupId, compact = false }) {
  const toast = useToast();
  const { user } = useAuth();
  const state = useAsync(() => loadAll(groupId), [groupId], { enabled: Boolean(groupId) });
  const { reload } = state;
  const [busy, setBusy] = useState('');

  const act = useCallback(async (key, fn) => {
    setBusy(key);
    try { await fn(); await reload(); } catch (e) { toast.error(e.message); } finally { setBusy(''); }
  }, [reload, toast]);

  return (
    <Async state={state} skeleton={<SkeletonCard lines={4} h={200} />}>
      {({ ch, quran, adhkar }) => (
        <PanelBody {...{ groupId, ch, quran, adhkar, busy, act, reload, compact, meId: user?.id }} />
      )}
    </Async>
  );
}

function PanelBody({ groupId, ch, quran, adhkar, busy, act, reload, compact, meId }) {
  const n = ch.members.length || 1;
  const quranCount = quran.total;
  const myQuran = quran.members.find((m) => m.id === meId)?.done ?? false;
  const myAdhkar = adhkar.members.find((m) => m.id === meId) || { morning: false, evening: false };
  const fastedCount = ch.members.filter((m) => m.fasted).length;
  const sadaqaCount = ch.members.filter((m) => m.sadaqa).length;
  const adhkarDone = adhkar.members.reduce((s, m) => s + (m.morning ? 1 : 0) + (m.evening ? 1 : 0), 0);
  const total = n * 5; // quran 1 + adhkar 2 + fasting 1 + sadaqa 1 per member
  const got = quranCount + adhkarDone + fastedCount + sadaqaCount;
  const pct = total ? got / total : 0;

  const forbidden = ch.day === 'forbidden' || ch.day === 'ramadan';

  return (
    <div className="stack">
      <div className="card summary-card appear">
        <ProgressRing size={92} stroke={9} value={pct} color="var(--gold)">
          <strong className="num">{Math.round(pct * 100)}%</strong>
        </ProgressRing>
        <div className="grow">
          <h3>إنجاز الجروب اليوم</h3>
          
          <div className="row wrap" style={{ gap: 6, marginTop: 8 }}>
            <span className="badge">قرآن {quranCount}/{n}</span>
            <span className="badge">أذكار {adhkarDone}/{n * 2}</span>
            <span className="badge">صيام {fastedCount}</span>
            <span className="badge">صدقة {sadaqaCount}</span>
          </div>
        </div>
      </div>

      <div className={compact ? 'challenge-grid compact' : 'challenge-grid'}>
        <QuranCard {...{ groupId, quran, n, busy, act, mine: myQuran }} />
        <AdhkarCard {...{ groupId, adhkar, n, reload, me: myAdhkar }} />
        <FastingCard {...{ groupId, ch, fastedCount, n, forbidden, busy, act }} />
        <SadaqaCard {...{ groupId, ch, sadaqaCount, n, busy, act }} />
      </div>
    </div>
  );
}

function QuranCard({ groupId, quran, n, busy, act, mine }) {
  return (
    <Card icon="book" title="القرآن الكريم" done={mine} progress={quran.total / n} delay={60}>
      <p className="muted small"><span className="num">{quran.total}/{n}</span></p>
      <button className={`btn btn-sm ${mine ? 'btn-soft' : ''}`} disabled={busy === 'quran'} onClick={() => act('quran', () => challengesApi.setQuran(groupId, !mine))}>
        {mine ? 'تراجع' : 'قرأت وردي'}
      </button>
    </Card>
  );
}

function AdhkarCard({ groupId, adhkar, n, reload, me }) {
  const toast = useToast();
  // كل زرار له حالته وتحميله المستقل — الصباح والمساء مش بيأثروا على بعض.
  const [mine, setMine] = useState({ morning: me.morning, evening: me.evening });
  const [pending, setPending] = useState({ morning: false, evening: false });
  useEffect(() => { setMine({ morning: me.morning, evening: me.evening }); }, [me.morning, me.evening]);

  const base = adhkar.members.reduce((s, m) => s + (m.morning ? 1 : 0) + (m.evening ? 1 : 0), 0) - (me.morning ? 1 : 0) - (me.evening ? 1 : 0);
  const doneCount = base + (mine.morning ? 1 : 0) + (mine.evening ? 1 : 0);

  const toggle = async (k) => {
    if (pending[k]) return;
    const next = !mine[k];
    setMine((s) => ({ ...s, [k]: next }));
    setPending((p) => ({ ...p, [k]: true }));
    try {
      await challengesApi.setAdhkar(groupId, { [k]: next });
      reload();
    } catch (e) {
      setMine((s) => ({ ...s, [k]: !next }));
      toast.error(e.message);
    } finally {
      setPending((p) => ({ ...p, [k]: false }));
    }
  };

  const chip = (k, label) => (
    <button key={`${k}-${mine[k]}`} className={`chip ${mine[k] ? 'on' : ''}`} aria-pressed={mine[k]} disabled={pending[k]} onClick={() => toggle(k)}>
      {pending[k] ? <span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> : mine[k] && <Icon name="check" size={14} />} {label}
    </button>
  );

  return (
    <Card icon="sunrise" title="أذكار الصباح والمساء" done={mine.morning && mine.evening} progress={((mine.morning ? 1 : 0) + (mine.evening ? 1 : 0)) / 2} delay={120}>
      <p className="muted small"><span className="num">{doneCount}/{n * 2}</span></p>
      <div className="row" style={{ gap: 8 }}>
        {chip('morning', 'الصباح')}
        {chip('evening', 'المساء')}
      </div>
    </Card>
  );
}

function FastingCard({ groupId, ch, fastedCount, n, forbidden, busy, act }) {
  const mine = ch.mine?.fasting ?? null;
  const set = (v) => act('fast', () => challengesApi.save(groupId, { fasting: v }));
  return (
    <Card icon="fast" title="الصيام" done={Boolean(mine)} progress={mine ? 1 : 0} delay={180}>
      <p className="muted small">{FAST_DAY[ch.day] || ''} · <span className="num">{fastedCount}/{n}</span></p>
      {forbidden ? (
        <span className="badge badge-muted">غير متاح اليوم</span>
      ) : (
        <div className="row" style={{ gap: 8 }}>
          <button className={`chip ${mine === 'tatawu' ? 'on' : ''}`} disabled={busy === 'fast'} onClick={() => set(mine === 'tatawu' ? null : 'tatawu')}>تطوع</button>
          <button className={`chip ${mine === 'qadaa' ? 'on' : ''}`} disabled={busy === 'fast'} onClick={() => set(mine === 'qadaa' ? null : 'qadaa')}>قضاء</button>
        </div>
      )}
    </Card>
  );
}

function SadaqaCard({ groupId, ch, sadaqaCount, n, busy, act }) {
  const mine = ch.mine?.sadaqa ?? false;
  return (
    <Card icon="coin" title="الصدقة" done={mine} progress={mine ? 1 : 0} delay={240}>
      <p className="muted small"><span className="num">{sadaqaCount}/{n}</span></p>
      <button className={`btn btn-sm ${mine ? 'btn-soft' : ''}`} disabled={busy === 'sadaqa'} onClick={() => act('sadaqa', () => challengesApi.save(groupId, { sadaqa: !mine }))}>
        {mine ? 'تراجع' : 'تصدقت اليوم'}
      </button>
    </Card>
  );
}
