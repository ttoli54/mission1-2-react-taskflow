import assert from 'node:assert/strict';
import { createAuthApi } from '../src/lib/authApi.js';
import { createTaskApi } from '../src/lib/taskApi.js';

const url = process.env.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_ANON_KEY;
const email = process.env.TASKFLOW_TEST_EMAIL;
const password = process.env.TASKFLOW_TEST_PASSWORD;

if (!url || !key || !email || !password || url.includes('YOUR_PROJECT_REF') || key.startsWith('YOUR_')) {
  console.error('실제 Supabase 검증에 필요한 프로젝트 URL, 공개 키 및 시험 계정이 설정되지 않았습니다.');
  process.exitCode = 1;
} else if (key.startsWith('sb_secret_')) {
  console.error('비밀 키 대신 브라우저에서 사용하는 공개 키를 설정해야 합니다.');
  process.exitCode = 1;
} else {
  const auth = createAuthApi({ url, key });
  let token;
  let task;
  const tasks = createTaskApi({ url, key, getToken: () => token });
  try {
    const session = await auth.signIn(email, password);
    assert.ok(session?.access_token && session.user?.id, '로그인 세션이 반환되지 않았습니다.');
    token = session.access_token;
    const user = await auth.getUser(token);
    assert.equal(user.id, session.user.id);
    console.log('실제 로그인 및 사용자 확인: 통과');

    await tasks.list();
    const uniqueTitle = `TaskFlow 연동검증 ${Date.now()}`;
    task = await tasks.create({ title: uniqueTitle, description: '실제 연동 자동 검증용 임시 데이터', status: 'todo', priority: 'normal', due_date: null });
    assert.ok(task?.id, '등록 결과에 ID가 없습니다.');
    const found = await tasks.get(task.id);
    assert.equal(found.title, uniqueTitle);
    const updated = await tasks.update(task.id, { status: 'done' });
    assert.equal(updated.status, 'done');
    await tasks.remove(task.id);
    assert.equal(await tasks.get(task.id), null);
    task = null;
    console.log('실제 데이터 목록·등록·조회·수정·삭제: 통과');
  } catch (error) {
    console.error('실제 연동 검증 실패:', error.message);
    process.exitCode = 1;
  } finally {
    if (task?.id) {
      try { await tasks.remove(task.id); }
      catch { console.error('시험용 데이터 자동 정리에 실패했습니다. 제목에 TaskFlow 연동검증이 포함된 임시 데이터를 확인해 주세요.'); process.exitCode = 1; }
    }
    if (token) {
      try { await auth.signOut(token); console.log('실제 로그아웃: 통과'); }
      catch { console.error('실제 로그아웃 요청 실패'); process.exitCode = 1; }
    }
  }
}
