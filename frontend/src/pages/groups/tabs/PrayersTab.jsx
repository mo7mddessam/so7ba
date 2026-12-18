import Icon from '../../../components/Icon.jsx';
import Avatar from '../../../components/Avatar.jsx';
import ProgressRing from '../../../components/ProgressRing.jsx';
import { Async, SkeletonCard } from '../../../components/States.jsx';
import { useAsync } from '../../../hooks/useAsync.js';
import { useAuth } from '../../../context/AuthContext.jsx';
import { prayersApi } from '../../../api/index.js';
import { PRAYERS } from '../../../utils/constants.js';
import { isRecorded } from '../../home/GroupCards.jsx';
import { dateAr } from '../../../utils/format.js';

// PRIVACY: this table only says "recorded" or "not recorded". It never shows jamaa/alone/qadaa/missed/excused.
export default function PrayersTab({ groupId }) {
  const { user } = useAuth();
  const state = useAsync(() => prayersApi.group(groupId), [groupId]);
  return (
    <Async state={state} skeleton={<SkeletonCard lines={5} h={240} />}>
      {(d) => {
        const total = d.members.length;
        return (
          <div className="stack">
            <div className="card appear">
              <div className="card-title"><h3><Icon name="mosque" size={20} /> صلوات اليوم</h3><span className="muted small">{dateAr(d.date)}</span></div>
              <div className="prayer-summary">
                {PRAYERS.map((p) => {
                  const c = d.members.filter((m) => isRecorded(m.prayers[p.key])).length;
                  return (
                    <div key={p.key} className="ps-item">
                      <ProgressRing size={58} stroke={6} value={total ? c / total : 0} color="var(--primary-2)"><span className="num small" style={{ fontWeight: 800 }}>{c}</span></ProgressRing>
                      <span className="small">{p.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="card appear">
              <div className="card-title"><h3><Icon name="users" size={20} /> الأعضاء</h3></div>
              <div className="member-prayers">
                <div className="mp-head">
                  <span />
                  {PRAYERS.map((p) => <span key={p.key} className="small muted">{p.name}</span>)}
                </div>
                {d.members.map((m) => (
                  <div key={m.id} className="mp-row">
                    <span className="row" style={{ gap: 8, minWidth: 0 }}><Avatar name={m.name} size="sm" /><span className="truncate" style={{ fontWeight: 600 }}>{m.name}{m.id === user?.id ? ' (أنت)' : ''}</span></span>
                    {PRAYERS.map((p) => (
                      <span key={p.key} className={`mp-dot ${isRecorded(m.prayers[p.key]) ? 'on' : ''}`} aria-label={isRecorded(m.prayers[p.key]) ? 'سجّل' : 'لم يسجّل'}>
                        {isRecorded(m.prayers[p.key]) && <Icon name="check" size={14} stroke={3} />}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      }}
    </Async>
  );
}
