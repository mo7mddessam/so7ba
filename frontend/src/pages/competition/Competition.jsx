import { useState } from 'react';
import GroupPicker from '../../components/GroupPicker.jsx';
import NoGroup from '../../components/NoGroup.jsx';
import Tabs from '../../components/Tabs.jsx';
import GroupRanking from '../../components/ranking/GroupRanking.jsx';
import Icon from '../../components/Icon.jsx';
import { Async, EmptyState, SkeletonCard } from '../../components/States.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useGroups } from '../../context/GroupsContext.jsx';
import { leaderboardApi } from '../../api/index.js';

function GroupsBoard() {
  const { groups } = useGroups();
  const mine = new Set(groups.map((g) => g.id));
  const state = useAsync(() => leaderboardApi.groups(), []);
  return (
    <Async state={state} skeleton={<SkeletonCard lines={5} h={220} />}>
      {(rows) => (
        <div className="stack">
          {rows.length ? (
            <ul className="stack-sm">
              {rows.map((g, i) => (
                <li key={g.id} className={`rank-card appear ${mine.has(g.id) ? 'me' : ''} ${i < 3 ? `top-${i + 1}` : ''}`} style={{ animationDelay: `${i * 35}ms` }}>
                  <span className="rank-n num">{i < 3 ? <Icon name="crown" size={18} fill="var(--gold)" /> : i + 1}</span>
                  <div className="grow">
                    <strong>{g.name}{mine.has(g.id) ? ' (جروبك)' : ''}</strong>
                    <div className="muted small"><span className="num">{g.members}</span> أعضاء</div>
                  </div>
                  <strong className="num">{g.score}</strong>
                </li>
              ))}
            </ul>
          ) : <EmptyState icon="trophy" title="لسه مفيش ترتيب" />}
        </div>
      )}
    </Async>
  );
}

export default function Competition() {
  const { active } = useGroups();
  const [tab, setTab] = useState('members');
  return (
    <div className="stack">
      <div className="page-head">
        <h1><Icon name="trophy" size={26} /> المنافسة</h1>
        <p>المنافسة وسيلة تشجعنا نكمل مع بعض، مش هدف في حد ذاتها.</p>
      </div>
      <Tabs tabs={[{ key: 'members', label: 'الأفراد' }, { key: 'groups', label: 'المجموعات' }]} value={tab} onChange={setTab} />
      {tab === 'members' ? (
        <>
          <GroupPicker />
          {active ? <GroupRanking groupId={active.id} key={active.id} /> : <NoGroup />}
        </>
      ) : <GroupsBoard />}
    </div>
  );
}
