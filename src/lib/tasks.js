export const STATUS = { todo: '할 일', doing: '진행 중', done: '완료' };
export const PRIORITY = { low: '낮음', normal: '보통', high: '높음' };

export function initialTask(task = {}) {
  return {
    title: task.title ?? '',
    description: task.description ?? '',
    status: task.status ?? 'todo',
    priority: task.priority ?? 'normal',
    due_date: task.due_date ?? '',
  };
}

export function validateTask(values) {
  const errors = {};
  if (!values.title.trim()) errors.title = '제목을 입력해 주세요.';
  else if (values.title.trim().length > 100) errors.title = '제목은 100자 이하로 입력해 주세요.';
  if (!values.description.trim()) errors.description = '내용을 입력해 주세요.';
  else if (values.description.trim().length > 1000) errors.description = '내용은 1,000자 이하로 입력해 주세요.';
  if (!Object.hasOwn(STATUS, values.status)) errors.status = '상태를 선택해 주세요.';
  if (!Object.hasOwn(PRIORITY, values.priority)) errors.priority = '우선순위를 선택해 주세요.';
  if (values.due_date && !/^\d{4}-\d{2}-\d{2}$/.test(values.due_date)) errors.due_date = '마감일 형식을 확인해 주세요.';
  return errors;
}

export function taskPayload(values) {
  return { ...values, title: values.title.trim(), description: values.description.trim(), due_date: values.due_date || null };
}

export function filterTasks(tasks, status, query) {
  const search = query.trim().toLowerCase();
  return tasks.filter(task => (status === 'all' || task.status === status)
    && (!search || `${task.title} ${task.description}`.toLowerCase().includes(search)));
}

export function taskCounts(tasks) {
  return tasks.reduce((counts, task) => {
    counts[task.status]++;
    return counts;
  }, { todo: 0, doing: 0, done: 0 });
}
