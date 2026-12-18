import { Link } from 'react-router-dom';
import Icon from '../../components/Icon.jsx';
import Avatar from '../../components/Avatar.jsx';
import Podium from '../../components/Podium.jsx';
import { Async, EmptyState, SkeletonCard } from '../../components/States.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { buddyApi, cheerApi, leaderboardApi, prayersApi } from '../../api/index.js';
import { PRAYERS } from '../../utils/constants.js';
import { useAuth } from '../../context/AuthContext.jsx';

// Privacy: only "recorded or not" — any non-null status other than 'missed' counts as recorded,
// the actual status is never displayed to other members.
export const isRecorded = (v) => Boolean(v) && v !== 'missed';

export function GroupActivityCard({ group, refreshKey }) {
  const state = useAsync(() => prayersApi.group(group.id), [group.id, refreshKey]);
  return (
    <Async state={state} skeleton={<SkeletonCard lines={2} />}>
      {(d) => {
        const total = d.members.length;
        const recordedBy = d.members.filter((m) => PRAYERS.some((p) => isRecorded(m.prayers[p.key])));
        const count = PRAYERS.reduce((s, p) => s + d.members.filter((m) => isRecorded(m.prayers[p.key])).length, 0);
        return (
          <Link to={`/groups/${group.id}`} className="card group-activity appear" style={{ color: 'inherit', display: 'block' }}>
            <div className="card-title">
              <h3><Icon name="users" size={20} /> نشاط صحبتك اليوم</h3>
              <Icon name="chevL" size={18} />
            </div>
            <div className="row">
              <div className="avatar-stack">
                {recordedBy.slice(0, 4).map((m) => <Avatar key={m.id} name={m.name} size="sm" />)}
                {recordedBy.length > 4 && <span className="avatar avatar-sm avatar-more num">+{recordedBy.length - 4}</span>}
              </div>
              <div className="grow muted small">
                {recordedBy.length ? <><strong className="num">{recordedBy.length}</strong> من <strong className="num">{total}</strong> سجّلوا صلاتهم في «{group.name}»</> : `لسه محدش سجّل في «${group.name}» — كن أول واحد!`}
              </div>
            </div>
            <div className="progress" style={{ marginTop: 12 }}><span style={{ width: `${total ? (count / (total * 5)) * 100 : 0}%` }} /></div>
          </Link>
        );
      }}
    </Async>
  );
}

export function FriendsActivityCard({ group, refreshKey }) {
  const state = useAsync(async () => {
    const [buddy, cheers] = await Promise.all([buddyApi.get(group.id), cheerApi.mine(group.id)]);
    return { buddy, cheers };
  }, [group.id, refreshKey]);
  return (
    <Async state={state} skeleton={<SkeletonCard lines={2} />}>
      {({ buddy, cheers }) => (
        <div className="card appear">
          <div className="card-title">
            <h3><Icon name="heart" size={20} /> نشاط أصحابك</h3>
            <Link to="/social" className="small">المزيد</Link>
          </div>
          {buddy.buddy ? (
            <div className="row" style={{ marginBottom: 10 }}>
              <Avatar name={buddy.buddy.name} />
              <div className="grow">
                <strong>{buddy.buddy.name}</strong>
                <div className="row" style={{ gap: 4, marginTop: 4 }}>
                  {PRAYERS.map((p) => (
                    <span key={p.key} className={`mini-dot ${buddy.buddy.today[p.key] ? 'on' : ''}`} title={p.name} />
                  ))}
                  <span className="muted small" style={{ marginInlineStart: 6 }}>صلوات صاحبك اليوم</span>
                </div>
              </div>
            </div>
          ) : null}
          {cheers.length ? (
            <ul className="stack-sm">
              {cheers.slice(0, 3).map((c, i) => (
                <li key={i} className="row"><span style={{ fontSize: '1.4rem' }}>{c.emoji}</span><span className="small"><strong>{c.from}</strong> شجّعك</span></li>
              ))}
            </ul>
          ) : !buddy.buddy ? (
            <EmptyState icon="heart" title="لسه مفيش تشجيع" />
          ) : null}
        </div>
      )}
    </Async>
  );
}

export function LeaderboardPreview({ group, refreshKey }) {
  const { user } = useAuth();
  const state = useAsync(() => leaderboardApi.members(group.id), [group.id, refreshKey]);
  return (
    <Async state={state} skeleton={<SkeletonCard lines={3} h={160} />}>
      {(rows) => (
        <div className="card appear">
          <div className="card-title">
            <h3><Icon name="trophy" size={20} /> ترتيب «{group.name}»</h3>
            <Link to="/competition" className="small">الترتيب الكامل</Link>
          </div>
          {rows.length ? <Podium entries={rows.slice(0, 3)} meId={user?.id} /> : <EmptyState icon="trophy" title="لسه مفيش نقاط" />}
        </div>
      )}
    </Async>
  );
}
