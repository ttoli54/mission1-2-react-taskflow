const key='taskflow-bonus-session';
let memory=null;
export function normalizeSession(data,now=Date.now()){
  if(!data?.access_token||!data?.refresh_token||!data?.user?.id)return null;
  const expires_at=Number(data.expires_at)||Math.floor(now/1000)+Number(data.expires_in||3600);
  if(!Number.isFinite(expires_at))return null;
  return {access_token:data.access_token,refresh_token:data.refresh_token,expires_at,user:data.user};
}
export function readSession(){try{return normalizeSession(JSON.parse(globalThis.localStorage?.getItem(key)||'null'))||memory;}catch{return memory;}}
export function saveSession(session){memory=session;try{if(session)globalThis.localStorage?.setItem(key,JSON.stringify(session));else globalThis.localStorage?.removeItem(key);}catch{}}
export const getAccessToken=()=>memory?.access_token||null;
export const needsRefresh=(session,now=Date.now())=>session.expires_at*1000<=now+60000;
export const returnPath=value=>typeof value==='string'&&value.startsWith('/')&&!value.startsWith('//')&&!value.startsWith('/login')?value:'/';
export function callbackSession(hash){const p=new URLSearchParams(hash.replace(/^#/,''));const access_token=p.get('access_token'),refresh_token=p.get('refresh_token');return access_token&&refresh_token?{access_token,refresh_token,expires_in:Number(p.get('expires_in'))||3600,expires_at:Number(p.get('expires_at'))||undefined}:null;}
