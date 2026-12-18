import Icon from '../../../components/Icon.jsx';
import Avatar from '../../../components/Avatar.jsx';
import Podium from '../../../components/Podium.jsx';
import ProgressRing from '../../../components/ProgressRing.jsx';
import { Async, EmptyState, SkeletonCard } from '../../../components/States.jsx';
import { useAsync } from '../../../hooks/useAsync.js';
import { useAuth } from '../../../context/AuthContext.jsx';
import { useToast } from '../../../context/ToastContext.jsx';
import { cheerApi, duasApi, leaderboardApi, prayersApi } from '../../../api/index.js';
import { PRAYERS } from '../../../utils/constants.js';
import { isRecorded } from '../../home/GroupCards.jsx';

export default function OverviewTab({ group, groupId, isAdmin, goTab }) {
  const { user } = useAuth();
  const toast = useToast();
  const prayers = useAsync(() => prayersApi.group(groupId), [groupId]);
  const board = useAsync(() => leaderboardApi.members(groupId), [groupId]);
  const duas = useAsync(() => duasApi.list(groupId), [groupId]);
  const cheers = useAsync(() => cheerApi.mine(groupId), [groupId]);

  const copy = async () => {
    try { await navigator.clipboard.writeText(group.invite_code); toast.success('تم نسخ كود الدعوة'); } catch { toast.error('تعذر النسخ'); }
  };

  return (
    <div className="stack">
      <Async state={prayers} skeleton={<SkeletonCard lines={2} h={140} />}>
        {(d) => {
          const total = d.members.length;
          const count = PRAYERS.reduce((s, p) => s + d.members.filter((m) => isRecorded(m.prayers[p.key])).length, 0);
          const active = d.members.filter((m) => PRAYERS.some((p) => isRecorded(m.prayers[p.key])));
          const pct = total ? count / (total * 5) : 0;
          return (
            <div className="card summary-card appear">
              <ProgressRing size={104} stroke={10} value={pct} color="var(--gold)"><strong className="num">{Math.round(pct * 100)}%</strong></ProgressRing>
              <div className="grow stack-sm">
                <h3>تقدّم الجروب اليوم</h3>
                <p className="muted small"><strong className="num">{count}</strong> صلاة مسجلة من <span className="num">{total * 5}</span></p>
                <div className="avatar-stack">
                  {active.slice(0, 6).map((m) => <Avatar key={m.id} name={m.name} size="sm" />)}
                  {active.length > 6 && <span className="avatar avatar-sm avatar-more num">+{active.length - 6}</span>}
                </div>
              </div>
            </div>
          );
        }}
      </Async>

      {isAdmin && group.invite_code && (
        <div className="card card-soft row-between wrap appear">
          <div><div className="muted small">كود الدعوة</div><div className="invite-code num" style={{ padding: 0, background: 'none', fontSize: '1.4rem' }}>{group.invite_code}</div></div>
          <button className="btn btn-soft btn-sm" onClick={copy}><Icon name="copy" size={16} /> نسخ</button>
        </div>
      )}

      <div className="grid-2">
        <Async state={board} skeleton={<SkeletonCard lines={3} h={160} />}>
          {(rows) => (
            <div className="card appear">
              <div className="card-title"><h3><Icon name="trophy" size={20} /> المتصدرون</h3><button className="btn btn-sm btn-ghost" onClick={() => goTab('leaderboard')}>الكل</button></div>
              {rows.length ? <Podium entries={rows.slice(0, 3)} meId={user?.id} /> : <EmptyState icon="trophy" title="لسه مفيش نقاط" />}
            </div>
          )}
        </Async>

        <div className="stack">
          <Async state={duas} skeleton={<SkeletonCard lines={2} />}>
            {(list) => (
              <div className="card appear">
                <div className="card-title"><h3><Icon name="hands" size={20} /> آخر الأدعية</h3></div>
                {list.length ? (
                  <ul className="stack-sm">
                    {list.slice(0, 3).map((d) => (
                      <li key={d.id} className="dua-mini"><strong className="small">{d.name}</strong><p>{d.text}</p><span className="small muted">آمين × <span className="num">{d.amens}</span></span></li>
                    ))}
                  </ul>
                ) : <p className="muted small">لسه مفيش أدعية.</p>}
              </div>
            )}
          </Async>
          <Async state={cheers} skeleton={<SkeletonCard lines={1} />}>
            {(list) => (
              <div className="card appear">
                <div className="card-title"><h3><Icon name="heart" size={20} /> تشجيع وصلك</h3></div>
                {list.length ? (
                  <div className="row wrap" style={{ gap: 10 }}>
                    {list.slice(0, 6).map((c, i) => <span key={i} className="badge" title={c.from}>{c.emoji} {c.from}</span>)}
                  </div>
                ) : <p className="muted small">مفيش تشجيع لسه.</p>}
              </div>
            )}
          </Async>
        </div>
      </div>
    </div>
  );
}
