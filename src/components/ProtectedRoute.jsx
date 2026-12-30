import {Navigate,Outlet,useLocation} from 'react-router-dom';
import {useAuth} from './AuthProvider.jsx';
import StatePanel from './StatePanel.jsx';
export default function ProtectedRoute(){const {user,loading}=useAuth();const location=useLocation();if(loading)return <StatePanel kind="loading" title="로그인 상태를 확인하는 중입니다."/>;return user?<Outlet/>:<Navigate to="/login" replace state={{from:location.pathname+location.search}}/>;}
