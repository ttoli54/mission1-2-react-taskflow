import { STATUS, PRIORITY } from '../lib/tasks.js';
export default function StatusBadge({ value, kind = 'status' }) {
  return <span className={'badge ' + kind + '-' + value}>{(kind === 'priority' ? PRIORITY : STATUS)[value] || value}</span>;
}