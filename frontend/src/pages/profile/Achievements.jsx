import Icon from '../../components/Icon.jsx';

// The backend has no badge endpoint. These milestones are computed on the client ONLY from real values
// returned by /trees/me (level, total_points) and /streak/me (current streak) — nothing is stored or invented.
const MILESTONES = [
  { id: 's3', icon: 'flame', label: '3 أيام متواصلة', test: (d) => d.streak >= 3 },
  { id: 's7', icon: 'flame', label: 'أسبوع كامل', test: (d) => d.streak >= 7 },
  { id: 's30', icon: 'flame', label: 'شهر من الالتزام', test: (d) => d.streak >= 30 },
  { id: 'l5', icon: 'leaf', label: 'شتلة (مستوى 5)', test: (d) => d.level >= 5 },
  { id: 'l15', icon: 'tree', label: 'شجرة صغيرة (مستوى 15)', test: (d) => d.level >= 15 },
  { id: 'l30', icon: 'tree', label: 'شجرة مزهرة (مستوى 30)', test: (d) => d.level >= 30 },
  { id: 'p100', icon: 'star', label: '100 نقطة', test: (d) => d.points >= 100 },
  { id: 'p500', icon: 'star', label: '500 نقطة', test: (d) => d.points >= 500 },
  { id: 'p1000', icon: 'crown', label: '1000 نقطة', test: (d) => d.points >= 1000 },
];

export default function Achievements({ streak, tree }) {
  const d = { streak: streak?.streak ?? 0, level: tree?.level ?? 1, points: tree?.total_points ?? 0 };
  const done = MILESTONES.filter((m) => m.test(d)).length;
  return (
    <div className="card appear">
      <div className="card-title"><h3><Icon name="crown" size={20} /> الإنجازات</h3><span className="badge badge-gold num">{done}/{MILESTONES.length}</span></div>
      <div className="badges-grid">
        {MILESTONES.map((m, i) => {
          const on = m.test(d);
          return (
            <div key={m.id} className={`ach ${on ? 'on' : ''}`} style={on ? { animation: `pop 0.5s var(--ease) ${i * 70}ms both` } : undefined}>
              <span className="ach-icon"><Icon name={on ? m.icon : 'lock'} size={22} /></span>
              <span className="small">{m.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
