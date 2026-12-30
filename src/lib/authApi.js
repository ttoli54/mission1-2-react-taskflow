const env=import.meta.env;
export function createAuthApi({url,key,fetchImpl=globalThis.fetch}={}){
  const configured=Boolean(url&&key&&!url.includes('YOUR_PROJECT_REF')&&!key.startsWith('YOUR_'));
  async function request(route,{method='POST',body,token}={}){
    if(!configured)throw Error('Supabase 연결 정보를 설정해 주세요.');
    const headers={apikey:key,'Content-Type':'application/json'};
    if(token)headers.Authorization='Bearer '+token;
    let res;
    try{res=await fetchImpl(url.replace(/\/$/,'')+'/auth/v1/'+route,{method,headers,body:body?JSON.stringify(body):undefined});}
    catch{throw Error('인증 서버에 연결하지 못했습니다. 인터넷 연결을 확인해 주세요.');}
    if(res.status===204)return null;
    const data=await res.json().catch(()=>null);
    if(!res.ok){
      if(data?.error_code==='email_not_confirmed')throw Error('가입 확인 이메일을 먼저 확인해 주세요.');
      if(data?.error_code==='invalid_credentials'||(res.status===400&&route.includes('grant_type=password')))throw Error('이메일 또는 비밀번호가 올바르지 않습니다.');
      if(res.status===429)throw Error('요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.');
      throw Error('인증 요청에 실패했습니다. 입력 정보를 확인하고 다시 시도해 주세요.');
    }
    return data;
  }
  return {configured,signIn:(email,password)=>request('token?grant_type=password',{body:{email,password}}),signUp:(email,password,redirectTo)=>request('signup?redirect_to='+encodeURIComponent(redirectTo),{body:{email,password}}),refresh:refresh_token=>request('token?grant_type=refresh_token',{body:{refresh_token}}),getUser:token=>request('user',{method:'GET',token}),signOut:token=>request('logout?scope=local',{token})};
}
export const authApi=createAuthApi({url:env?.VITE_SUPABASE_URL,key:env?.VITE_SUPABASE_ANON_KEY});
