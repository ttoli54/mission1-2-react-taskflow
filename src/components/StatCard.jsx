import { Link } from 'react-router-dom';
export default function StatCard({ label, value, status, tone }) {
  return <Link className={'stat-card tone-' + tone} to={'/tasks?status=' + status}><span>{label}</span><strong>{value}</strong><small>할 일 보기 →</small></Link>;
}