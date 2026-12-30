import { useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTaskDetail } from '../hooks/useTasks.js';
import { taskApi } from '../lib/taskApi.js';
import { useNotice } from '../components/NoticeProvider.jsx';
import PageHeading from '../components/PageHeading.jsx';
import Button from '../components/Button.jsx';
import StatePanel from '../components/StatePanel.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
export default function TaskDetailPage() {
  const { id } = useParams();
  const { data: task, loading, error, retry } = useTaskDetail(id);
  const [deleting, setDeleting] = useState(false);
  const [failure, setFailure] = useState(null);
  const inFlight = useRef(false);
  const navigate = useNavigate();
  const notify = useNotice();
  async function remove() {
    if (inFlight.current || !window.confirm('이 할 일을 삭제하시겠습니까? 삭제 후 복구할 수 없습니다.')) return;
    inFlight.current = true;
    setDeleting(true); setFailure(null);
    try { await taskApi.remove(id); notify({ message: '할 일을 삭제했습니다.' }); navigate('/tasks', { replace: true }); }
    catch (error) { setFailure(error.message); }
    finally { inFlight.current = false; setDeleting(false); }
  }
  return <><PageHeading title="할 일 상세" back={{ to: '/tasks', label: '목록으로' }}/>
    {loading ? <StatePanel kind="loading" title="불러오는 중입니다."/> : error ? <StatePanel kind="error" title="상세 정보를 불러오지 못했습니다." detail={error} actionLabel="다시 시도" onAction={retry}/> : !task ? <StatePanel title="할 일을 찾을 수 없습니다." detail="삭제되었거나 존재하지 않는 할 일입니다." actionLabel="목록으로" to="/tasks"/> :
      <article className="detail-card"><div className="task-meta"><StatusBadge value={task.status}/><StatusBadge kind="priority" value={task.priority}/></div><h2>{task.title}</h2><p className="detail-description">{task.description}</p><dl><div><dt>마감일</dt><dd>{task.due_date || '미설정'}</dd></div><div><dt>등록일</dt><dd>{new Date(task.created_at).toLocaleDateString('ko-KR')}</dd></div></dl>
      {failure && <p className="request-error" role="alert">{failure}</p>}
      <div className="form-actions"><Button variant="danger" onClick={remove} disabled={deleting}>{deleting ? '삭제 중…' : '삭제'}</Button>{!deleting && <Button to={'/tasks/' + id + '/edit'}>수정하기</Button>}</div></article>}
  </>;
}