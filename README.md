# TaskFlow — React SPA 할 일 관리

미션 1-2의 React SPA 프로젝트입니다. 일상적인 할 일을 등록하고, 진행 상태와 우선순위에 따라 관리할 수 있는 서비스입니다. React의 컴포넌트 구조, 상태 관리, 이벤트 처리와 비동기 데이터 흐름을 중심으로 구현했습니다.

## 프로젝트 링크

- [소스 코드](https://github.com/ttoli54/mission1-2-react-taskflow)
- [실행 웹사이트](https://ttoli54.github.io/mission1-2-react-taskflow/)

## 주요 기능

- 할 일 목록·상세 조회, 등록, 수정, 삭제
- 검색 및 진행 상태 필터, 진행 현황 요약
- 입력값 검증, 제출 중 상태 표시, 요청 실패 안내
- 로딩·오류·빈 데이터 화면 및 재시도 기능
- 이메일 회원가입·로그인·로그아웃, 로그인 유지 및 보호 라우트
- 사용자별 할 일 데이터 분리

## 기술 스택

| 구분 | 사용 기술 |
| --- | --- |
| 프론트엔드 | React 18, JavaScript, CSS |
| 라우팅 | React Router DOM 6 |
| 빌드 | Vite 6 |
| 백엔드 | Supabase PostgreSQL, REST API, Auth |
| 검증 | Node.js 테스트, GitHub Actions |

## 페이지 구성

| 경로 | 역할 |
| --- | --- |
| / | 진행 현황 대시보드 |
| /login | 로그인 및 회원가입 |
| /tasks | 목록, 검색, 상태 필터 |
| /tasks/new | 할 일 등록 |
| /tasks/:id | 할 일 상세 조회 및 삭제 |
| /tasks/:id/edit | 할 일 수정 |
| /about | 서비스 소개 |
| 그 외 | Not Found 페이지 |

로그인하지 않은 사용자에게는 보호된 페이지 대신 로그인 화면이 표시됩니다.

## 프로젝트 구조

```text
src/
├── pages/        # 라우트별 화면
├── components/   # 공통 UI, 폼, 인증 및 알림
├── hooks/        # 비동기 데이터 조회와 재시도
├── lib/          # API 요청, 세션 및 데이터 검증
├── App.jsx       # 라우트 정의
└── styles.css
supabase/
└── schema.sql    # 테이블 및 접근 정책
tests/            # 자동 테스트
scripts/          # 실제 서버 연동 검증
```

## React 상태와 데이터 흐름

- **폼 입력:** TaskForm에서 입력값, 검증 오류, 제출 중 상태를 관리합니다. 입력값은 controlled input으로 연결하고 필수값과 길이를 검증합니다.
- **데이터 조회:** useTasks와 useTaskDetail에서 목록·상세 조회를 담당합니다. 공통 useQuery 훅의 useEffect는 조회 함수 또는 재시도 상태가 바뀌면 요청하고, 화면이 전환되면 이전 요청을 취소합니다.
- **공통 UI:** StatePanel로 로딩·오류·빈 화면을 통일하고, Button, FormField, Layout, PageHeading, StatCard, StatusBadge, TaskCard, TaskForm 등 재사용 컴포넌트에 props를 전달합니다.
- **이벤트와 렌더링:** 검색·필터 변경 시 목록이 달라지고, 폼 입력 시 입력 상태와 오류 표시가 갱신됩니다. 저장 성공 시 알림과 상세 화면이 표시되며 삭제 성공 시 목록으로 이동합니다.
- **전역 상태 및 성능:** AuthProvider와 NoticeProvider에서 로그인 사용자와 알림을 공유합니다. useMemo로 목록 필터 및 통계를 계산하고 React.memo로 TaskCard를 메모이제이션합니다. useCallback으로 조회 및 인증 함수의 참조를 관리합니다.

## 로컬 실행 방법

Node.js 22 이상과 npm이 필요합니다. 배포 사이트는 GitHub Pages의 정적 호스팅 환경에 맞춰 해시 라우팅을 사용하고, 로컬에서는 기존 주소 체계를 사용합니다.

```bash
git clone https://github.com/ttoli54/mission1-2-react-taskflow.git
cd mission1-2-react-taskflow
npm install
```

1. Supabase 프로젝트의 SQL Editor에서 `supabase/schema.sql`을 실행합니다.
2. Authentication에서 이메일/비밀번호 인증을 활성화합니다. 이메일 확인을 사용하는 경우 로컬 개발 주소의 `/login`과 GitHub Pages 배포 루트 주소를 Redirect URLs에 등록합니다.
3. `.env.example`을 `.env`로 복사하고 아래 환경변수를 설정합니다.

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_OR_PUBLISHABLE_KEY
```

4. 아래 명령으로 실행합니다.

```bash
npm run dev
```

터미널에서 안내하는 로컬 주소에 접속한 후 회원가입 또는 로그인합니다.

```bash
npm test
npm run build
npm run preview
```

실제 `.env`는 Git 추적 대상에서 제외합니다. 프론트엔드에는 공개용 키만 사용하며 관리자 키를 저장하지 않습니다. 배포 시 서비스 환경변수에 동일한 공개 연결 정보를 등록해야 합니다.

## 검증 결과

| 검증 항목 | 결과 |
| --- | --- |
| 자동 테스트 | 12개 통과 |
| 프로덕션 빌드 | 성공 |
| 실제 Supabase 로그인 및 로그아웃 | 통과 |
| 실제 서버 CRUD | 등록·목록·상세·수정·삭제 통과 |
| 사용자별 데이터 접근 제한 | 통과 |
| 외부 배포 및 접속·페이지 이동 | 성공 |
| 배포 화면에서 직접 로그인 후 CRUD | 등록·목록·상세·수정·삭제 통과 |
| 입력 검증·로딩·빈 화면·새로고침 로그인 유지 | 통과 |

[자동 테스트 및 빌드 결과](https://github.com/ttoli54/mission1-2-react-taskflow/actions/runs/52680806606) · [실제 서버 연동 검증](https://github.com/ttoli54/mission1-2-react-taskflow/actions/runs/52696667181)

자동 테스트는 모의 요청 기반이며 실제 인증과 CRUD는 별도의 통합 테스트로 확인했습니다. Supabase의 접근 정책을 통해 로그인한 사용자가 자신의 할 일만 조회하고 변경할 수 있습니다.

GitHub Pages에서 무료 배포했습니다. [배포 실행 결과](https://github.com/ttoli54/mission1-2-react-taskflow/actions/runs/53264683545). 배포 사이트에서 로그인, 페이지 전환, 필수 입력 검증, 임시 할 일 등록·목록·상세·수정·삭제 및 새로고침 후 로그인 상태 유지를 확인했습니다. 검증용 할 일은 삭제하여 빈 목록으로 복원했습니다. 로그인 정보는 공개 저장소에 기록하지 않습니다.
