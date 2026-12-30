import { useNavigate, useParams } from 'react-router-dom';
import { useTaskDetail } from '../hooks/useTasks.js';
import { taskApi } from '../lib/taskApi.js';
import { useNotice } from '../components/NoticeProvider.jsx';
import PageHeading from '../components/PageHeading.jsx';
import StatePanel from '../components/StatePanel.jsx';
import TaskForm from '../components/TaskForm.jsx';
export default function EditTaskPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const notify = useNotice();
  const { data: task, loading, error, retry } = useTaskDetail(id);
  async function save(data) {
    await taskApi.update(id, data); notify({ message: '변경 내용을 저장했습니다.' }); navigate('/tasks/' + id, { replace: true });
  }
  return <><PageHeading title="할 일 수정" back={{ to: '/tasks/' + id, label: '상세로' }}/>
    {loading ? <StatePanel kind="loading" title="불러오는 중입니다."/> : error ? <StatePanel kind="error" title="할 일을 불러오지 못했습니다." detail={error} actionLabel="다시 시도" onAction={retry}/> : task ? <TaskForm task={task} onSave={save} cancelTo={'/tasks/' + id}/> : <StatePanel title="수정할 할 일이 없습니다." actionLabel="목록으로" to="/tasks"/>}
  </>;
}