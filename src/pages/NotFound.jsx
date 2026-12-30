import StatePanel from '../components/StatePanel.jsx';
export default function NotFound() { return <StatePanel title="페이지를 찾을 수 없습니다." detail="주소를 다시 확인하거나 홈으로 이동하세요." actionLabel="홈으로" to="/"/>; }