import { useNavigate } from 'react-router-dom';
import { taskApi } from '../lib/taskApi.js';
import { useNotice } from '../components/NoticeProvider.jsx';
import PageHeading from '../components/PageHeading.jsx';
import TaskForm from '../components/TaskForm.jsx';
export default function NewTaskPage() {
  const navigate = useNavigate();
  const notify = useNotice();
  async function save(data) {
    const task = await taskApi.create(data);
    notify({ message: '새 할 일을 등록했습니다.' }); navigate('/tasks/' + task.id, { replace: true });
  }
  return <><PageHeading title="할 일 등록" subtitle="새로운 할 일의 정보를 입력하세요." back={{ to: '/tasks', label: '목록으로' }}/><TaskForm onSave={save} cancelTo="/tasks" submitLabel="등록하기"/></>;
}