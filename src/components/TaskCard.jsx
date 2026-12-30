import { memo } from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge.jsx';
function TaskCard({ task }) {
  return <article className="task-card">
    <div className="task-meta"><StatusBadge value={task.status}/><StatusBadge kind="priority" value={task.priority}/></div>
    <h3><Link to={'/tasks/' + task.id}>{task.title}</Link></h3>
    <p>{task.description}</p>
    <div className="card-footer"><span>{task.due_date ? '마감 ' + task.due_date : '마감일 없음'}</span><Link to={'/tasks/' + task.id} aria-label={task.title + ' 상세 보기'}>상세 보기 →</Link></div>
  </article>;
}
export default memo(TaskCard);
