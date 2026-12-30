import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTasks } from '../hooks/useTasks.js';
import { filterTasks, STATUS } from '../lib/tasks.js';
import Button from '../components/Button.jsx';
import PageHeading from '../components/PageHeading.jsx';
import StatePanel from '../components/StatePanel.jsx';
import TaskCard from '../components/TaskCard.jsx';
export default function TaskListPage() {
  const [params, setParams] = useSearchParams();
  const { data, loading, error, retry } = useTasks();
  const query = params.get('q') || '';
  const rawStatus = params.get('status');
  const status = rawStatus && Object.hasOwn(STATUS, rawStatus) ? rawStatus : 'all';
  function update(name, value) {
    const next = new URLSearchParams(params);
    if (!value || value === 'all') next.delete(name); else next.set(name, value);
    setParams(next, { replace: name === 'q' });
  }
  const items = useMemo(() => data ? filterTasks(data, status, query) : [], [data, status, query]);
  return <><PageHeading title="할 일 목록" subtitle="검색과 상태 필터로 할 일을 찾으세요." action={<Button to="/tasks/new">＋ 새 할 일</Button>}/>
    <section className="toolbar"><div className="tabs" aria-label="상태 필터">{[['all','전체'], ...Object.entries(STATUS)].map(([value,label]) => <button key={value} type="button" className={status === value ? 'active' : ''} aria-pressed={status === value} onClick={() => update('status', value)}>{label}</button>)}</div><div className="search"><label className="sr-only" htmlFor="search">할 일 검색</label><input id="search" type="search" value={query} placeholder="제목, 내용 검색" onChange={e => update('q', e.target.value)}/></div></section>
    {loading ? <StatePanel kind="loading" title="불러오는 중입니다."/> : error ? <StatePanel kind="error" title="할 일 목록을 불러오지 못했습니다." detail={error} actionLabel="다시 시도" onAction={retry}/> :
      !data.length ? <StatePanel title="아직 할 일이 없습니다." detail="첫 번째 할 일을 등록하세요." actionLabel="할 일 등록" to="/tasks/new"/> :
      !items.length ? <StatePanel title="검색 결과가 없습니다." detail="검색어와 필터를 변경하거나 초기화하세요." actionLabel="필터 초기화" onAction={() => setParams({})}/> :
      <><p className="results-count">{items.length}개 할 일</p><div className="task-grid">{items.map(task => <TaskCard key={task.id} task={task}/>)}</div></>}
  </>;
}