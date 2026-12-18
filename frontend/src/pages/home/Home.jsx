import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PrayerHero from '../../components/prayer/PrayerHero.jsx';
import RecordPrayerModal from '../../components/prayer/RecordPrayerModal.jsx';
import ChallengesPanel from '../../components/challenges/ChallengesPanel.jsx';
import StreakCard from '../../components/progress/StreakCard.jsx';
import TreeCard from '../../components/progress/TreeCard.jsx';
import NaflCard from '../../components/progress/NaflCard.jsx';
import SkyScene from '../../components/scenes/SkyScene.jsx';
import GroupGarden from '../../components/scenes/GroupGarden.jsx';
import GroupPicker from '../../components/GroupPicker.jsx';
import NoGroup from '../../components/NoGroup.jsx';
import Icon from '../../components/Icon.jsx';
import { Async, SkeletonCard } from '../../components/States.jsx';
import { GroupActivityCard, FriendsActivityCard, LeaderboardPreview } from './GroupCards.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useGroups } from '../../context/GroupsContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { naflApi, prayersApi, streakApi, treeApi, usersApi } from '../../api/index.js';
import { buildPrayerList } from '../../components/prayer/prayerState.js';

function GenderPrompt() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  if (user?.gender) return null;
  const set = async (gender) => {
    try { setUser(await usersApi.update({ gender })); toast.success('تم حفظ النوع'); } catch (e) { toast.error(e.message); }
  };
  return (
    <div className="card card-soft appear">
      <h3>كمّل بياناتك</h3>
      <div className="seg">
        <button onClick={() => set('male')}>ذكر</button>
        <button onClick={() => set('female')}>أنثى</button>
      </div>
    </div>
  );
}

export default function Home() {
  const { user } = useAuth();
  const { active, loading: groupsLoading } = useGroups();
  const [selected, setSelected] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [skew, setSkew] = useState(0);

  const prayers = useAsync(async () => {
    const [today, times] = await Promise.all([prayersApi.today(), prayersApi.times().catch(() => null)]);
    if (times?.server_time) setSkew(Date.parse(times.server_time) - Date.now());
    return { today, times };
  }, [refreshKey]);
  const streak = useAsync(() => streakApi.me(), [refreshKey]);
  const tree = useAsync(() => treeApi.me(), [refreshKey]);
  const nafl = useAsync(() => naflApi.today(), [refreshKey]);

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  // keep statuses in sync when a prayer window flips (every minute is plenty)
  useEffect(() => {
    const id = window.setInterval(() => prayers.reload(), 5 * 60_000);
    return () => window.clearInterval(id);
  }, [prayers.reload]); // eslint-disable-line react-hooks/exhaustive-deps

  const openPrayer = (p) => {
    if (p.phase === 'upcoming') return setSelected({ toast: true, p });
    setSelected({ p });
  };

  const hour = new Date().getHours();
  const greet = hour < 12 ? 'صباح الخير' : hour < 18 ? 'نهارك سعيد' : 'مساء الخير';

  return (
    <div className="stack">
      <div className="welcome appear">
        <h1>{greet}، {user?.display_name?.split(' ')[0]} <span className="wave">👋</span></h1>
      </div>

      <GenderPrompt />

      <Async state={prayers} skeleton={<div className="stack"><div className="skeleton" style={{ height: 340, borderRadius: 26 }} /><div className="skeleton" style={{ height: 420, borderRadius: 26 }} /></div>}>
        {({ today, times }) => (
          <>
            <SkyScene times={times} skew={skew} />
            <PrayerHero today={today} times={times} skew={skew} onRecord={openPrayer} />
            {selected && !selected.toast && (
              <RecordPrayerModal
                prayer={{ ...buildPrayerList(today, times, Date.now() + skew).find((x) => x.key === selected.p.key) }}
                gender={user?.gender}
                onClose={() => setSelected(null)}
                onSaved={() => { setSelected(null); refresh(); }}
              />
            )}
            {selected?.toast && <UpcomingNotice p={selected.p} onClose={() => setSelected(null)} />}
          </>
        )}
      </Async>

      <div className="quick-links">
        <Link to="/competition" className="quick q-green"><Icon name="trophy" size={28} /><span><strong>المنافسة</strong><small>تحدي الأسبوع مستمر</small></span><Icon name="chevL" size={18} /></Link>
        <Link to="/groups" className="quick q-green"><Icon name="gift" size={28} /><span><strong>التحديات اليومية</strong><small>أكمل التحديات واربح النقاط</small></span><Icon name="chevL" size={18} /></Link>
      </div>

      <div className="grid-2">
        <Async state={streak} skeleton={<SkeletonCard lines={2} />}>{(s) => <StreakCard streak={s} onChanged={refresh} />}</Async>
        <Async state={tree} skeleton={<SkeletonCard lines={2} />}>{(t) => <TreeCard tree={t} />}</Async>
      </div>

      <GroupPicker />
      {groupsLoading && !active ? <SkeletonCard /> : !active ? <NoGroup /> : (
        <>
          <GroupGarden groupId={active.id} refreshKey={refreshKey} />
          <div className="grid-2">
            <GroupActivityCard group={active} refreshKey={refreshKey} />
            <FriendsActivityCard group={active} refreshKey={refreshKey} />
          </div>
          <div className="section-title"><h2>التحديات اليومية — {active.name}</h2></div>
          <ChallengesPanel groupId={active.id} />
          <LeaderboardPreview group={active} refreshKey={refreshKey} />
        </>
      )}

      <Async state={nafl} skeleton={<SkeletonCard lines={2} />}>
        {(d) => <NaflCard data={d} onChanged={nafl.reload} />}
      </Async>
    </div>
  );
}

function UpcomingNotice({ p, onClose }) {
  const toast = useToast();
  useEffect(() => { toast.error(`وقت صلاة ${p.name} لسه مجاش`); onClose(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
