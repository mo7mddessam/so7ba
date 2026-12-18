import { useState } from 'react';
import Icon from '../Icon.jsx';
import Podium, { RankedList } from '../Podium.jsx';
import Tabs from '../Tabs.jsx';
import { Async, EmptyState, SkeletonCard } from '../States.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { groupsApi, leaderboardApi } from '../../api/index.js';
import { currentMonth, monthAr, shiftMonth } from '../../utils/format.js';

const BREAKDOWN = [
  ['fard', 'الفرائض'], ['nafl', 'النوافل'], ['bonus', 'مكافأة الجماعة'],
  ['quran', 'القرآن'], ['adhkar', 'الأذكار'], ['fasting', 'الصيام'], ['sadaqa', 'الصدقة'],
];

function Board({ rows, meId }) {
  if (!rows.length) return <EmptyState icon="trophy" title="لسه مفيش نقاط" />;
  return (
    <div className="stack">
      <Podium entries={rows.slice(0, 3)} meId={meId} />
      {rows.length > 3 && <RankedList entries={rows.slice(3)} meId={meId} />}
    </div>
  );
}

function Weekly({ groupId, meId }) {
  const state = useAsync(() => leaderboardApi.members(groupId), [groupId]);
  return (
    <Async state={state} skeleton={<SkeletonCard lines={4} h={200} />}>
      {(rows) => {
        // The backend returns the points breakdown ONLY for the requesting user.
        const mine = rows.find((r) => r.id === meId && r.fard !== undefined);
        return (
          <div className="stack">
            <Board rows={rows} meId={meId} />
            {mine && (
              <div className="card appear">
                <div className="card-title"><h3><Icon name="star" size={20} /> تفاصيل نقاطك</h3><span className="badge badge-gold num">{mine.score}</span></div>
                <div className="breakdown">
                  {BREAKDOWN.map(([k, label]) => (
                    <div key={k} className="bd-item"><span className="muted small">{label}</span><strong className="num">{mine[k] ?? 0}</strong></div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      }}
    </Async>
  );
}

function Monthly({ groupId, meId }) {
  const [month, setMonth] = useState(currentMonth());
  const state = useAsync(() => groupsApi.results(groupId, month), [groupId, month]);
  const isCurrent = month === currentMonth();
  return (
    <div className="stack">
      <div className="row-between month-nav">
        <button className="btn btn-icon" onClick={() => setMonth(shiftMonth(month, -1))} aria-label="الشهر السابق"><Icon name="chevR" size={18} /></button>
        <strong>{monthAr(month)}</strong>
        <button className="btn btn-icon" disabled={isCurrent} onClick={() => setMonth(shiftMonth(month, 1))} aria-label="الشهر التالي"><Icon name="chevL" size={18} /></button>
      </div>
      <Async state={state} skeleton={<SkeletonCard lines={4} h={200} />}>
        {(r) => (
          <div className="stack">
            <div className="prize-card appear">
              <Icon name="gift" size={30} />
              <div className="grow">
                <div className="small" style={{ opacity: 0.85 }}>جائزة الشهر</div>
                <strong>{r.prize || 'لم يحدد المشرف جائزة بعد'}</strong>
              </div>
              <span className="badge badge-gold">{r.finished ? 'انتهى الشهر' : 'الشهر جارٍ'}</span>
            </div>
            {r.finished && r.winners.length > 0 && (
              <div className="card winners appear">
                <h3><Icon name="crown" size={20} fill="var(--gold)" /> {r.winners.length > 1 ? 'الفائزون' : 'الفائز'}</h3>
                <p>{r.winners.map((w) => w.name).join('، ')} — <span className="num">{r.winners[0].score}</span> نقطة 🎉</p>
              </div>
            )}
            <Board rows={r.ranking} meId={meId} />
          </div>
        )}
      </Async>
    </div>
  );
}

export default function GroupRanking({ groupId }) {
  const { user } = useAuth();
  const [mode, setMode] = useState('weekly');
  return (
    <div className="stack">
      <Tabs tabs={[{ key: 'weekly', label: 'الأسبوع' }, { key: 'monthly', label: 'الشهر والجوائز' }]} value={mode} onChange={setMode} />
      {mode === 'weekly' ? <Weekly groupId={groupId} meId={user?.id} /> : <Monthly groupId={groupId} meId={user?.id} />}
    </div>
  );
}
