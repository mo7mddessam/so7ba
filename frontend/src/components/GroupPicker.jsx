import { useGroups } from '../context/GroupsContext.jsx';

export default function GroupPicker() {
  const { groups, active, setActiveId } = useGroups();
  if (groups.length < 2) return null;
  return (
    <div className="row wrap" role="group" aria-label="اختيار الجروب" style={{ gap: 8 }}>
      {groups.map((g) => (
        <button key={g.id} className={`chip ${active?.id === g.id ? 'on' : ''}`} onClick={() => setActiveId(g.id)}>{g.name}</button>
      ))}
    </div>
  );
}
