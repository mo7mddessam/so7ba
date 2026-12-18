import GardenScene from './GardenScene.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { groupsApi } from '../../api/index.js';

export default function GroupGarden({ groupId, refreshKey = 0 }) {
  const { user } = useAuth();
  const state = useAsync(() => groupsApi.garden(groupId), [groupId, refreshKey]);
  if (state.loading && !state.data) return <div className="skeleton" style={{ height: 300, borderRadius: 26 }} />;
  if (!state.data?.length) return null;
  return <GardenScene members={state.data} meId={user?.id} />;
}
