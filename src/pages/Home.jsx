import { useMemo } from 'react';
import { useTasks } from '../hooks/useTasks.js';
import { taskCounts } from '../lib/tasks.js';
import Button from '../components/Button.jsx';
import StatCard from '../components/StatCard.jsx';
import StatePanel from '../components/StatePanel.jsx';
import TaskCard from '../components/TaskCard.jsx';
export default function Home() {
  const { data, loading, error, retry } = useTasks();
  const counts = useMemo(() => taskCounts(data || []), [data]);
  return <>
    <section className="hero"><div><p className="eyebrow">오늘의 업무 공간</p><h1>해야 할 일을 정리하고,<br/>한 걸음씩 완료하세요.</h1><p>할 일의 마감일과 우선순위를 설정하고 진행 상황을 관리하세요.</p><div className="hero-actions"><Button to="/tasks/new">＋ 할 일 등록</Button><Button to="/tasks" variant="secondary">전체 할 일 보기</Button></div></div>
      <div className="hero-art" aria-hidden="true"><div className="mock-sheet"><div className="mock-top"><span>MY TASKS</span><b>✓</b></div><div className="mock-line"><i>✓</i><span/><em/></div><div className="mock-line"><i>✓</i><span/><em/></div><div className="mock-line"><i>○</i><span/><em/></div><div className="mock-progress"><span/></div></div></div>
    </section>
    {loading ? <StatePanel kind="loading" title="할 일을 불러오는 중입니다."/> : error ? <StatePanel kind="error" title="데이터를 불러오지 못했습니다." detail={error} actionLabel="다시 시도" onAction={retry}/> : <>
      <div className="section-title"><h2>진행 현황</h2><span>전체 {data.length}개</span></div>
      <div className="stats"><StatCard label="할 일" value={counts.todo} status="todo" tone="blue"/><StatCard label="진행 중" value={counts.doing} status="doing" tone="amber"/><StatCard label="완료" value={counts.done} status="done" tone="green"/></div>
      <div className="section-title"><h2>최근 등록한 할 일</h2><Button to="/tasks" variant="secondary">전체 보기</Button></div>
      {data.length ? <div className="task-grid">{data.slice(0,3).map(task => <TaskCard key={task.id} task={task}/>)}</div> : <StatePanel title="등록된 할 일이 없습니다." detail="첫 번째 할 일을 추가해 보세요." actionLabel="할 일 등록" to="/tasks/new"/>}
    </>}
  </>;
}