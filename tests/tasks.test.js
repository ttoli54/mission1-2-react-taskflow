import test from 'node:test';
import assert from 'node:assert/strict';
import { initialTask, validateTask, taskPayload, filterTasks, taskCounts } from '../src/lib/tasks.js';
import { createTaskApi } from '../src/lib/taskApi.js';
const id = '12345678-1234-1234-1234-123456789abc';
const row = { id, title:'React', description:'SPA practice', status:'todo', priority:'normal', due_date:null };
const api = fetchImpl => createTaskApi({url:'https://example.supabase.co',key:'sb_publishable_test',fetchImpl});
const json = (body, status=200) => new Response(JSON.stringify(body), { status, headers:{'Content-Type':'application/json'} });

test('폼: 공백 제목과 내용은 검증 오류', () => {
  assert.deepEqual(Object.keys(validateTask({...initialTask(),title:'  ',description:'  '})).sort(), ['description','title']);
});
test('폼: 유효한 값은 공백 제거 및 빈 날짜를 null로 저장', () => {
  const values={...initialTask(),title:' React ',description:'  practice  '};
  assert.deepEqual(validateTask(values), {});
  assert.deepEqual(taskPayload(values),{title:'React',description:'practice',status:'todo',priority:'normal',due_date:null});
});
test('검색과 상태 조건이 함께 적용됨', () => {
  const rows=[row,{...row,id:'b',title:'Other',description:'SPA practice',status:'done'}];
  assert.equal(filterTasks(rows,'todo','spa').length,1);
  assert.equal(filterTasks(rows,'all','MISSING').length,0);
  assert.deepEqual(taskCounts(rows),{todo:1,doing:0,done:1});
});
test('목록 조회 요청에는 GET, 선택 필드, 정렬, 공개 키가 포함됨',async()=>{
  const instance=api(async(url,opts)=>{
    assert.equal(opts.method,'GET'); assert.equal(opts.headers.apikey,'sb_publishable_test');
    assert.equal(new URL(url).searchParams.get('order'),'created_at.desc');
    return json([row]);
  });
  assert.deepEqual(await instance.list(),[row]);
});
test('등록·수정·삭제 요청이 실제 REST 메서드와 ID를 사용함', async()=>{
  const calls=[];
  const instance=api(async(url,opts)=>{calls.push({url:new URL(url),opts});return json([row]);});
  await instance.create(row);
  await instance.update(id,{title:'Updated'});
  await instance.remove(id);
  assert.deepEqual(calls.map(x=>x.opts.method),['POST','PATCH','DELETE']);
  assert.equal(calls[1].url.searchParams.get('id'),'eq.'+id);
  assert.equal(calls[2].url.searchParams.get('id'),'eq.'+id);
  assert.equal(JSON.parse(calls[1].opts.body).title,'Updated');
});
test('잘못된 ID는 외부 요청을 하지 않고 상세는 null 반환', async()=>{
  const instance=api(()=>{throw new Error('network should not run');});
  assert.equal(await instance.get('invalid'),null);
  await assert.rejects(instance.update('invalid',{}));
});
test('존재하지 않는 데이터 및 권한 오류를 처리함', async()=>{
  assert.equal(await api(async()=>json([])).get(id),null);
  await assert.rejects(api(async()=>json([],403)).list());
  await assert.rejects(api(async()=>json([])).remove(id));
});
test('미설정 환경 및 네트워크 실패는 성공으로 처리하지 않음', async()=>{
  await assert.rejects(createTaskApi().list());
  await assert.rejects(api(async()=>{throw new TypeError('offline');}).list());
});