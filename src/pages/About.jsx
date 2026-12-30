import PageHeading from '../components/PageHeading.jsx';
export default function About() {
  return <><PageHeading title="프로젝트 안내" subtitle="TaskFlow는 React 기반 할 일 관리 SPA입니다."/><section className="detail-card"><h2>할 일 관리</h2><p>할 일을 등록하고 상태 및 우선순위를 관리하며 검색할 수 있습니다.</p><h2>보너스 기능</h2><p>Supabase 이메일 인증, 로그인 사용자 전역 상태, 보호 라우트 및 메모이제이션을 적용했습니다.</p><h2>학습용 공유 데이터</h2><p>인증된 사용자가 같은 할 일 목록을 공유하므로 개인 정보나 민감한 정보는 입력하지 마세요.</p></section></>;
}