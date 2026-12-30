import {useState} from 'react';
import {Navigate,useLocation} from 'react-router-dom';
import {useAuth} from '../components/AuthProvider.jsx';
import {returnPath} from '../lib/authSession.js';
import Button from '../components/Button.jsx';
import StatePanel from '../components/StatePanel.jsx';
export default function LoginPage(){
  const {user,loading,configured,signIn,signUp}=useAuth();const location=useLocation();
  const [signup,setSignup]=useState(false),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[pending,setPending]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState('');
  if(loading)return <StatePanel kind="loading" title="로그인 상태 확인 중"/>;
  if(user)return <Navigate to={returnPath(location.state?.from)} replace/>;
  async function submit(e){e.preventDefault();setError('');setMessage('');if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())){setError('올바른 이메일을 입력해 주세요.');return;}if(!password||(signup&&password.length<6)){setError(signup?'비밀번호는 6자 이상으로 입력해 주세요.':'비밀번호를 입력해 주세요.');return;}setPending(true);try{if(signup){if(!await signUp(email.trim(),password)){setSignup(false);setPassword('');setMessage('가입 확인 이메일을 확인한 후 로그인해 주세요.');}}else await signIn(email.trim(),password);}catch(e){setError(e.message);}finally{setPending(false);}}
  return <section className="auth-wrap"><div className="form-card auth-card"><p className="eyebrow">TaskFlow 계정</p><h1>{signup?'회원가입':'로그인'}</h1><p>로그인 후 할 일을 관리할 수 있습니다.</p>{!configured&&<p role="alert" className="request-error">Supabase 연결이 설정되지 않았습니다. README를 확인해 주세요.</p>}{error&&<p role="alert" className="request-error">{error}</p>}{message&&<p role="status" className="auth-message">{message}</p>}<form noValidate onSubmit={submit}><div className="field"><label htmlFor="email">이메일</label><input type="email" id="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} disabled={pending} required/></div><div className="field"><label htmlFor="password">비밀번호</label><input id="password" type="password" autoComplete={signup?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)} disabled={pending} required/></div><Button type="submit" disabled={pending||!configured}>{pending?'처리 중...':signup?'회원가입':'로그인'}</Button></form><button className="auth-switch" type="button" disabled={pending} onClick={()=>{setSignup(!signup);setError('');setMessage('');}}>{signup?'계정이 있나요? 로그인':'계정이 없나요? 회원가입'}</button></div></section>;
}
