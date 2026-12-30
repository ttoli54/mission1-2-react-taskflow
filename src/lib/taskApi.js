import { getAccessToken } from './authSession.js';
const fields = 'id,title,description,status,priority,due_date,created_at';
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Supabase REST API. fetchImpl은 테스트에서만 대체할 수 있습니다.
export function createTaskApi({ url, key, getToken, fetchImpl = globalThis.fetch } = {}) {
  async function request({ method = 'GET', params = {}, body, signal } = {}) {
    if (!url || !key || url.includes('YOUR_PROJECT_REF') || key.startsWith('YOUR_')) {
      throw new Error('Supabase 설정이 없습니다. .env의 프로젝트 URL과 공개 키를 확인해 주세요.');
    }
    const endpoint = `${url.replace(/\/$/, '')}/rest/v1/tasks?${new URLSearchParams(params)}`;
    const headers = { apikey: key, 'Content-Type': 'application/json', Prefer: 'return=representation' };
    // 기존 anon JWT만 Bearer 헤더에 사용. 새로운 공개 sb_publishable_ 키는 apikey로 충분합니다.
    const token = getToken?.();
    if (getToken && !token) throw new Error('로그인이 필요합니다.');
    if (token) headers.Authorization = 'Bearer ' + token;
    else if (key.split('.').length === 3) headers.Authorization = 'Bearer ' + key;
    let response;
    try {
      response = await fetchImpl(endpoint, { method, headers, body: body ? JSON.stringify(body) : undefined, signal });
    } catch (error) {
      if (error.name === 'AbortError') throw error;
      throw new Error('네트워크 연결에 실패했습니다. 인터넷 연결을 확인해 주세요.');
    }
    if (!response.ok) {
      if (response.status === 401 || response.status === 403) throw new Error('데이터 접근 권한이 없습니다. 공개 키와 RLS 정책을 확인해 주세요.');
      if (response.status === 404) throw new Error('tasks 테이블을 찾지 못했습니다. Supabase에 schema.sql을 실행해 주세요.');
      throw new Error(`데이터 요청에 실패했습니다. 다시 시도해 주세요. (${response.status})`);
    }
    if (response.status === 204) return [];
    return response.json();
  }

  return {
    list: (signal) => request({ params: { select: fields, order: 'created_at.desc' }, signal }),
    async get(id, signal) {
      if (!uuid.test(id ?? '')) return null;
      const rows = await request({ params: { select: fields, id: `eq.${id}`, limit: '1' }, signal });
      return rows[0] ?? null;
    },
    async create(body) {
      const rows = await request({ method: 'POST', params: { select: fields }, body });
      if (!rows[0]) throw new Error('저장 결과를 확인할 수 없습니다. 목록을 확인해 주세요.');
      return rows[0];
    },
    async update(id, body) {
      if (!uuid.test(id ?? '')) throw new Error('수정할 할 일을 찾을 수 없습니다.');
      const rows = await request({ method: 'PATCH', params: { id: `eq.${id}`, select: fields }, body });
      if (!rows[0]) throw new Error('수정할 할 일을 찾을 수 없습니다.');
      return rows[0];
    },
    async remove(id) {
      if (!uuid.test(id ?? '')) throw new Error('삭제할 할 일을 찾을 수 없습니다.');
      const rows = await request({ method: 'DELETE', params: { id: `eq.${id}`, select: 'id' } });
      if (!rows[0]) throw new Error('삭제할 할 일을 찾을 수 없습니다.');
      return rows[0];
    },
  };
}

export const taskApi = createTaskApi({
  url: import.meta.env?.VITE_SUPABASE_URL,
  key: import.meta.env?.VITE_SUPABASE_ANON_KEY,
  getToken: getAccessToken,
});
