import { useRef, useState } from 'react';
import { initialTask, validateTask, taskPayload, STATUS, PRIORITY } from '../lib/tasks.js';
import Button from './Button.jsx';
import FormField from './FormField.jsx';

export default function TaskForm({ task, onSave, cancelTo, submitLabel = '저장하기' }) {
  const [values, setValues] = useState(() => initialTask(task));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState(null);
  const inFlight = useRef(false);
  function change(e) {
    const { name, value } = e.target;
    setValues(old => ({ ...old, [name]: value }));
    setErrors(old => ({ ...old, [name]: undefined }));
  }
  async function submit(e) {
    e.preventDefault();
    if (inFlight.current) return;
    setFailure(null);
    const next = validateTask(values);
    setErrors(next);
    if (Object.keys(next).length) return;
    inFlight.current = true;
    setSaving(true);
    try { await onSave(taskPayload(values)); }
    catch (error) { setFailure(error.message || '저장하지 못했습니다.'); }
    finally { inFlight.current = false; setSaving(false); }
  }
  const control = name => ({ id: name, name, value: values[name], onChange: change,
    disabled: saving, 'aria-invalid': !!errors[name], 'aria-describedby': errors[name] ? name + '-error' : undefined });
  return <form className="form-card" onSubmit={submit} noValidate>
    <FormField id="title" label="제목" error={errors.title} required><input {...control('title')} maxLength={100} placeholder="할 일을 입력하세요" required /></FormField>
    <FormField id="description" label="내용" error={errors.description} required><textarea {...control('description')} rows={5} maxLength={1000} placeholder="필요한 내용을 기록하세요" required /></FormField>
    <div className="form-grid">
      <FormField id="status" label="상태" error={errors.status}><select {...control('status')}>{Object.entries(STATUS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></FormField>
      <FormField id="priority" label="우선순위" error={errors.priority}><select {...control('priority')}>{Object.entries(PRIORITY).map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></FormField>
      <FormField id="due_date" label="마감일" error={errors.due_date}><input type="date" {...control('due_date')} /></FormField>
    </div>
    {failure && <p className="request-error" role="alert">{failure}</p>}
    <div className="form-actions"><Button to={cancelTo} variant="secondary">취소</Button><Button type="submit" disabled={saving}>{saving ? '저장 중…' : submitLabel}</Button></div>
  </form>;
}