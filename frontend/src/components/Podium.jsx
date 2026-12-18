import Avatar from './Avatar.jsx';
import Icon from './Icon.jsx';
import { useCountUp } from '../hooks/useCountUp.js';

function Step({ entry, rank, meId }) {
  const score = useCountUp(entry.score);
  return (
    <div className={`podium-step rank-${rank} appear`} style={{ animationDelay: `${rank === 1 ? 0 : rank === 2 ? 120 : 220}ms` }}>
      {rank === 1 && <Icon name="crown" size={26} className="podium-crown" fill="var(--gold)" />}
      <Avatar name={entry.name} size={rank === 1 ? 'lg' : ''} className={`podium-avatar ${rank === 1 ? 'first' : ''}`} />
      <strong className="podium-name">{entry.name}{entry.id === meId ? ' (أنت)' : ''}</strong>
      <span className="badge badge-gold num">{score} نقطة</span>
      <div className="podium-block"><span>{rank}</span></div>
    </div>
  );
}

/** entries must already be sorted by score (desc) */
export default function Podium({ entries, meId }) {
  const [a, b, c] = entries;
  if (!a) return null;
  return (
    <div className="podium">
      {b ? <Step entry={b} rank={2} meId={meId} /> : <div />}
      <Step entry={a} rank={1} meId={meId} />
      {c ? <Step entry={c} rank={3} meId={meId} /> : <div />}
    </div>
  );
}

export function RankedList({ entries, meId, startRank = 4 }) {
  return (
    <ul className="stack-sm">
      {entries.map((e, i) => (
        <li key={e.id} className={`rank-card appear ${e.id === meId ? 'me' : ''}`} style={{ animationDelay: `${i * 40}ms` }}>
          <span className="rank-n num">{startRank + i}</span>
          <Avatar name={e.name} size="sm" />
          <span className="grow" style={{ fontWeight: 700 }}>{e.name}{e.id === meId ? ' (أنت)' : ''}</span>
          <span className="num" style={{ fontWeight: 800 }}>{e.score}</span>
        </li>
      ))}
    </ul>
  );
}
