import { Link } from 'react-router-dom';
import { EmptyState } from './States.jsx';

export default function NoGroup() {
  return (
    <div className="card">
      <EmptyState icon="users" title="لسه مفيش جروب"
        action={<Link to="/groups" className="btn">روح لمجموعاتي</Link>} />
    </div>
  );
}
