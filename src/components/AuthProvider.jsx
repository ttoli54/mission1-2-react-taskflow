import {createContext,useContext,useEffect,useMemo,useCallback,useState,useRef} from 'react';
import {authApi} from '../lib/authApi.js';
import {readSession,saveSession,normalizeSession,needsRefresh,callbackSession} from '../lib/authSession.js';
const Context=createContext(null);
export const useAuth=()=>useContext(Context);
let restorePromise;
function restore(){
  if(!restorePromise)restorePromise=(async()=>{
    if(!authApi.configured)return null;
    const callback=callbackSession(window.location.hash);
    if(callback){
      const base = import.meta.env.BASE_URL;
      window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search + (base === '/' ? '' : '#/login'));
      if(base !== '/') window.dispatchEvent(new PopStateEvent('popstate'));
      return normalizeSession({...callback,user:await authApi.getUser(callback.access_token)});
    }
    const saved=readSession();
    if(!saved)return null;
    if(needsRefresh(saved))return normalizeSession(await authApi.refresh(saved.refresh_token));
    return {...saved,user:await authApi.getUser(saved.access_token)};
  })().finally(()=>{restorePromise=null;});
  return restorePromise;
}
export function AuthProvider({children}){
  const [session,setSession]=useState(null),[loading,setLoading]=useState(true);
  const version=useRef(0);
  const commit=useCallback(next=>{saveSession(next);setSession(next);},[]);
  useEffect(()=>{let active=true;restore().then(s=>{if(active)commit(s);}).catch(()=>{if(active)commit(null);}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[commit]);
  useEffect(()=>{if(!session)return;let active=true;const v=version.current;const timer=setTimeout(async()=>{try{const next=normalizeSession(await authApi.refresh(session.refresh_token));if(active&&v===version.current)commit(next);}catch{if(active&&v===version.current)commit(null);}},Math.max(1000,session.expires_at*1000-Date.now()-60000));return()=>{active=false;clearTimeout(timer);};},[session,commit]);
  const signIn=useCallback(async(email,password)=>{const next=normalizeSession(await authApi.signIn(email,password));if(!next)throw Error('로그인 세션을 확인할 수 없습니다.');version.current++;commit(next);},[commit]);
  const signUp=useCallback(async(email,password)=>{const next=normalizeSession(await authApi.signUp(email,password,window.location.origin + (import.meta.env.BASE_URL === '/' ? '/login' : import.meta.env.BASE_URL)));if(next){version.current++;commit(next);}return Boolean(next);},[commit]);
  const signOut=useCallback(async()=>{const token=session?.access_token;version.current++;commit(null);if(token)await authApi.signOut(token);},[session,commit]);
  const value=useMemo(()=>({user:session?.user||null,loading,configured:authApi.configured,signIn,signUp,signOut}),[session,loading,signIn,signUp,signOut]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
