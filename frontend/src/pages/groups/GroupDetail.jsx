import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Icon from '../../components/Icon.jsx';
import Tabs from '../../components/Tabs.jsx';
import { Async, SkeletonCard } from '../../components/States.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { groupsApi } from '../../api/index.js';
import { ROLE_LABEL } from '../../utils/constants.js';
import { initials } from '../../utils/format.js';
import GroupGarden from '../../components/scenes/GroupGarden.jsx';
import OverviewTab from './tabs/OverviewTab.jsx';
import PrayersTab from './tabs/PrayersTab.jsx';
import ChallengesTab from './tabs/ChallengesTab.jsx';
import LeaderboardTab from './tabs/LeaderboardTab.jsx';
import MembersTab from './tabs/MembersTab.jsx';
import SettingsTab from './tabs/SettingsTab.jsx';

const TABS = [
  { key: 'overview', label: 'نظرة عامة' },
  { key: 'prayers', label: 'الصلوات' },
  { key: 'challenges', label: 'التحديات' },
  { key: 'leaderboard', label: 'الترتيب' },
  { key: 'members', label: 'الأعضاء' },
  { key: 'settings', label: 'الإعدادات' },
];

export default function GroupDetail() {
  const { groupId } = useParams();
  const [tab, setTab] = useState('overview');
  const state = useAsync(() => groupsApi.details(groupId), [groupId]);

  return (
    <Async state={state} skeleton={<div className="stack"><SkeletonCard h={160} /><SkeletonCard /></div>}>
      {(g) => {
        const isAdmin = g.role === 'owner' || g.role === 'admin';
        const ctx = { group: g, groupId, isAdmin, isOwner: g.role === 'owner', reloadGroup: state.reload };
        return (
          <div className="stack">
            <Link to="/groups" className="small row" style={{ gap: 4 }}><Icon name="chevR" size={16} /> مجموعاتي</Link>
            <div className="group-hero appear">
              <div className="group-hero-img" style={g.image_url ? { backgroundImage: `url(${g.image_url})` } : undefined}>
                {!g.image_url && <span className="cover-initials">{initials(g.name)}</span>}
              </div>
              <div className="grow">
                <h1>{g.name}</h1>
                {g.description && <p className="muted">{g.description}</p>}
                <div className="row wrap" style={{ gap: 8, marginTop: 8 }}>
                  <span className="badge badge-gold">{ROLE_LABEL[g.role]}</span>
                  {g.member_count != null && <span className="badge"><Icon name="users" size={13} /> <span className="num">{g.member_count}</span> عضو</span>}
                </div>
              </div>
            </div>
            <GroupGarden groupId={groupId} />
            <Tabs tabs={TABS} value={tab} onChange={setTab} />
            {tab === 'overview' && <OverviewTab {...ctx} goTab={setTab} />}
            {tab === 'prayers' && <PrayersTab {...ctx} />}
            {tab === 'challenges' && <ChallengesTab {...ctx} />}
            {tab === 'leaderboard' && <LeaderboardTab {...ctx} />}
            {tab === 'members' && <MembersTab {...ctx} />}
            {tab === 'settings' && <SettingsTab {...ctx} />}
          </div>
        );
      }}
    </Async>
  );
}
