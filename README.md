# 미션1-2 React TaskFlow — 보너스 과제

기존 필수 과제와 별도 복사본입니다. 기존 할 일 CRUD, 검색, 상태 필터, 비동기 화면 및 라우팅을 유지했습니다.

## 실행 방법

1. Node.js 및 npm을 설치합니다.
2. 프로젝트 폴더에서 npm install을 실행합니다.
3. .env.example을 .env로 복사하고 Supabase 연결 정보를 설정합니다.
4. npm run dev를 실행합니다.
5. npm test 및 npm run build로 확인합니다.

## Supabase 설정

1. 기존 필수 과제 DB의 정책을 보존하려면 별도의 학습 프로젝트를 만듭니다.
2. SQL Editor에서 supabase/schema.sql 전체를 실행합니다.
3. Authentication에서 이메일/비밀번호 공급자를 활성화합니다. 이메일 확인을 사용하면 URL Configuration에 개발/배포 주소의 /login 콜백 URL을 허용합니다.
4. 공개 Project URL 및 publishable 또는 anon key를 .env의 VITE_SUPABASE_URL과 VITE_SUPABASE_ANON_KEY에 입력합니다. service_role/secret key는 사용하지 않습니다.
5. 개발 서버를 재시작하고 회원가입 또는 시험 계정으로 로그인합니다.

.env는 GitHub에 올리지 않으며 Vercel/Netlify 배포 시 환경변수를 별도로 등록합니다.

## 보너스 기능

- 전역 상태: AuthProvider와 useAuth Context로 로그인 사용자를 공유하며 기존 전역 알림도 유지.
- 성능 최적화: TaskListPage 검색·필터 및 Home 통계의 useMemo, TaskCard의 React.memo, 로그인 Context의 useMemo/useCallback 적용.
- 인증: Supabase Auth REST API 이메일 로그인·회원가입·세션 갱신·로그아웃, 인증 사용자 토큰을 CRUD에 전달. ProtectedRoute로 /, /tasks, /tasks/new, /tasks/:id, /tasks/:id/edit 보호. 로그인 성공 후 최초 접근 경로 복귀. /login과 /about 공개.

## 실제 실행 시 확인

- GitHub의 main 브랜치에 업로드하면 GitHub Actions에서 의존성 설치, 자동 테스트 및 빌드를 실행합니다. 이 검증은 실제 Supabase 로그인 검증과는 별개입니다.
- 실제 Supabase 연결을 검증하려면 .env에 기존 두 공개 환경변수와 시험 계정용 TASKFLOW_TEST_EMAIL, TASKFLOW_TEST_PASSWORD를 설정한 뒤 Node.js 22 이상에서 npm run test:integration을 실행합니다. 시험용 할 일을 잠시 등록·조회·수정·삭제하고 로그아웃합니다. 시험 계정 비밀번호는 VITE_ 접두사를 붙이지 않으며 GitHub에 올리지 않습니다.

- 잘못된 로그인 오류 표시, 로그인 성공, 새로고침 로그인 유지 및 로그아웃.
- 비로그인 상태에서 보호된 주소로 직접 이동하면 /login으로 변경.
- 로그인 후 기존 목록·상세·등록·수정·삭제, 로딩·빈 상태·오류 재시도.
- GitHub에 .env가 포함되지 않음.

## GitHub에서 실제 연동 검증 실행(선택)

수동 워크플로 `TaskFlow 실제 Supabase 연동 검증`은 저장소 Actions Secrets에 `TASKFLOW_TEST_SUPABASE_URL`, `TASKFLOW_TEST_SUPABASE_PUBLIC_KEY`, `TASKFLOW_TEST_EMAIL`, `TASKFLOW_TEST_PASSWORD`를 임시 등록한 뒤 실행할 수 있습니다. 실제 공개 키와 시험 계정 정보는 코드나 공개 로그에 작성하지 않습니다. 검증 후 시험용 Secret을 제거할 수 있습니다.

**실제 연동 검증 결과:** [GitHub Actions #1](https://github.com/ttoli54/mission1-2-react-taskflow/actions/runs/52696667181)에서 실제 Supabase 로그인·사용자 확인·목록·등록·조회·수정·삭제·로그아웃을 모두 검증했습니다. 서버의 실제 로그인 기록과 시험 데이터 0건도 확인했습니다.

## 주의

실제 Supabase 프로젝트에 tasks 테이블과 사용자별 소유권 분리(RLS)를 적용했습니다. 로그인한 사용자는 자신의 할 일만 접근할 수 있습니다. 민감한 개인정보는 저장하지 마세요. 자동 테스트는 모의 HTTP 요청으로 수행하며 실제 서버 인증 및 CRUD는 위의 별도 통합 테스트로 확인했습니다. 배포된 주소에서의 접속 시험은 진행하지 않았습니다.
