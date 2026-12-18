import Tree, { stageOf } from '../Tree.jsx';
import { useCountUp } from '../../hooks/useCountUp.js';

export default function TreeCard({ tree }) {
  const pts = useCountUp(tree.total_points);
  const { name } = stageOf(tree.level);
  const sleepy = tree.state === 'sleepy';
  const pct = tree.next ? tree.progress / tree.next : 1;
  return (
    <div className="card tree-card appear">
      <Tree level={tree.level} sleepy={sleepy} size={150} />
      <div className="grow stack-sm">
        <div className="row-between">
          <h3>{name}</h3>
          <span className="badge badge-gold">المستوى <span className="num">{tree.level}</span></span>
        </div>
        <div className="progress"><span style={{ width: `${Math.round(pct * 100)}%` }} /></div>
        <div className="row-between small muted">
          <span>{tree.next ? <><span className="num">{tree.progress}</span> / <span className="num">{tree.next}</span> للمستوى الجاي</> : 'وصلت لأعلى مستوى'}</span>
          <span><strong className="num" style={{ color: 'var(--text)' }}>{pts}</strong> نقطة</span>
        </div>
      </div>
    </div>
  );
}
