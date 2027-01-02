# TaskFlow — React SPA 할 일 관리

TaskFlow는 일상적인 할 일을 등록하고 진행 상태, 우선순위, 마감일에 따라 관리하는 미션 1-2의 React SPA입니다. 컴포넌트 구조, 상태 관리, 이벤트 처리와 실제 서버의 비동기 데이터 흐름에 중점을 두었습니다.

## 프로젝트 링크

- [실행 웹사이트](https://ttoli54.github.io/mission1-2-react-taskflow/)
- [GitHub 소스 코드](https://github.com/ttoli54/mission1-2-react-taskflow)

챌린지 평가용 계정으로 로그인하면 할 일 관리 기능을 체험할 수 있습니다. 계정 비밀번호는 공개 저장소에 기록하지 않습니다.

## 주요 기능

- 할 일 목록·상세 조회, 등록, 수정, 삭제
- 검색 및 진행 상태 필터, 대시보드의 진행 현황 요약
- 입력값 검증, 제출 중 상태 표시, 요청 실패 안내
- 공통 로딩·오류·빈 데이터 화면 및 재시도
- 이메일 인증, 로그인 상태 유지, 로그아웃 및 보호 라우트
- 로그인 사용자별 할 일 데이터 분리

## 기술 스택

| 구분 | 사용 기술 |
| --- | --- |
| 프론트엔드 | React 18, JavaScript, CSS |
| 라우팅 | React Router DOM 6 |
| 빌드 | Vite 6 |
| 백엔드 | Supabase PostgreSQL, REST API, Auth |
| 배포·검증 | GitHub Pages, GitHub Actions, Node.js 테스트 |

## 백엔드 선택 이유: Supabase와 Firebase 비교

이번 서비스에는 제목, 내용, 상태, 우선순위, 마감일처럼 형태가 일정한 할 일이 필요합니다. 로그인 사용자와 할 일의 소유 관계도 명확해야 하므로, PostgreSQL 테이블에 기반한 Supabase를 선택했습니다. Firebase의 Cloud Firestore도 이 기능들을 구현할 수 있지만, 데이터 구조와 접근 제어 방식을 비교했을 때 이번 프로젝트에는 다음과 같은 차이가 있었습니다.

| 비교 기준 | Supabase | Firebase (Cloud Firestore 기준) |
| --- | --- | --- |
| 데이터 모델 | PostgreSQL 테이블·행, 자료형 및 SQL 제약조건으로 데이터 구조를 정의 | NoSQL 컬렉션·문서에 필드와 값으로 데이터를 저장 |
| CRUD | 테이블에서 생성되는 REST API로 조회·등록·수정·삭제 | Firestore 문서에 대해 SDK 또는 API로 조회·등록·수정·삭제 |
| 사용자별 접근 | Supabase Auth와 PostgreSQL RLS(Row Level Security) 결합 | Firebase Authentication과 Firestore Security Rules 결합 |
| TaskFlow에 적용할 경우 | `tasks` 테이블의 `user_id`, 제목 길이, 상태 값 등을 스키마와 정책으로 표현 | `tasks` 컬렉션의 문서에 동일한 필드를 정하고 Security Rules로 소유자와 데이터 유효성을 검증 |

**선택 기준은 백엔드 자체의 기능 수보다 React 학습에 적합한 데이터 흐름이었습니다.** `supabase/schema.sql`에서 데이터 구조를 한눈에 파악하고, `taskApi.js`에서 GET·POST·PATCH·DELETE 요청을 직접 구분할 수 있습니다. 별도 서버를 만들지 않아도 되기 때문에 페이지, 훅, 폼 상태, 비동기 렌더링을 중심으로 설계하기에 적합했습니다. 이 프로젝트에 Supabase가 적합하다는 의미이지, Firebase가 CRUD나 인증을 지원하지 않는다는 뜻은 아닙니다.

참고: [Supabase REST API](https://supabase.com/features/auto-generated-rest-api) · [Supabase Auth](https://supabase.com/docs/guides/auth) · [Firestore 데이터 모델](https://firebase.google.com/docs/firestore/data-model) · [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)

### 실제 연동 과정에서 해결한 어려움

| 연동 포인트 | 해결 방법 |
| --- | --- |
| 개발·배포 환경에서 API 설정 유지 | `VITE_SUPABASE_URL`과 `VITE_SUPABASE_ANON_KEY`를 환경변수로 분리했습니다. 로컬은 `.env`, GitHub Actions는 암호화된 저장소 Secret에서 공개 연결 정보를 받아 빌드합니다. 설정이 없으면 의미 있는 오류를 표시하고, 관리자 키와 비밀번호는 소스에 포함하지 않습니다. |
| 공개 API 키와 로그인 권한 구분 | 공개 키는 프로젝트 연결에 사용하고, 로그인 후 받은 사용자 액세스 토큰을 `Authorization: Bearer …` 헤더로 전송합니다. `schema.sql`에 RLS를 적용해 `auth.uid() = user_id`인 경우에만 해당 할 일의 CRUD를 허용합니다. 사용자 소유권은 화면에서 필터링하는 것에만 의존하지 않습니다. |
| 새로고침 후 로그인 유지와 인증 만료 | `AuthProvider`에서 사용자·세션을 전역으로 관리합니다. `authSession.js`는 비밀번호가 아닌 액세스·갱신 토큰을 저장하고, 새로고침 시 사용자 정보를 확인합니다. 만료가 가까워지면 토큰을 갱신하고 실패한 세션은 비로그인 상태로 전환합니다. |
| 로컬과 GitHub Pages의 주소 차이 | 로컬은 BrowserRouter, GitHub Pages는 프로젝트 하위 경로의 HashRouter를 사용합니다. Vite의 base 경로를 맞추고, Supabase의 Site URL 및 Redirect URLs에 배포 루트와 로컬 로그인 주소를 등록했습니다. 이메일 인증 콜백에서 주소의 해시와 인증 토큰도 구분하도록 처리합니다. |
| 실제 서버 요청을 확인하기 어려운 개발 환경 | 모의 요청 테스트만으로는 실제 인증 및 데이터 접근을 판단할 수 없었습니다. 별도의 GitHub Actions 통합 테스트에서 실제 Supabase 로그인과 CRUD를 확인하고, 이후 배포된 웹사이트에서도 같은 흐름을 확인했습니다. |
| 요청 오류와 데이터 없음 구분 | `taskApi.js`에서 네트워크 실패, 401/403 권한 오류, 404 테이블 오류 등을 구분합니다. 응답은 성공했지만 결과가 비어 있는 경우에는 오류가 아니라 빈 목록·없는 상세 화면을 표시합니다. |

연동 검증에서는 실제 로그인, 목록·상세 조회, 등록·수정·삭제, 사용자별 접근 제한을 확인했습니다. 검증용 데이터는 삭제하거나 롤백하여 남기지 않았습니다.

## 페이지 구성 및 CRUD 흐름

| 경로 | 화면과 동작 |
| --- | --- |
| `/` | 대시보드: 전체 할 일과 진행 상태별 개수, 최근 할 일 |
| `/login` | 이메일 로그인 및 회원가입 |
| `/tasks` | 목록 조회: GET 요청, 제목·내용 검색 및 상태 필터 |
| `/tasks/new` | 등록: TaskForm 입력 → POST 요청 → 생성된 상세 페이지 이동 |
| `/tasks/:id` | 상세 조회: 라우트 파라미터로 GET 요청 → 정보 표시. 삭제 확인 후 DELETE 요청 → 목록 이동 |
| `/tasks/:id/edit` | 수정: 기존 데이터 조회 → TaskForm에 초기값 전달 → PATCH 요청 → 상세 페이지 이동 |
| `/about` | 서비스 및 구현 기술 소개 |
| `*` | Not Found: 일치하는 라우트가 없으면 안내 및 홈 이동 버튼 표시 |

대시보드와 할 일 관련 페이지는 ProtectedRoute로 보호합니다. 비로그인 상태에서 접근하면 로그인 화면으로 이동하고 로그인 성공 후 요청했던 경로로 돌아갑니다. 공통 Layout에서 헤더와 주요 네비게이션을 제공합니다.

잘못된 경로 처리는 [배포 사이트의 존재하지 않는 경로](https://ttoli54.github.io/mission1-2-react-taskflow/#/unknown-path)에서 확인할 수 있습니다. 라우터의 `*`가 NotFound 페이지를 렌더링하여 “페이지를 찾을 수 없습니다.”와 “홈으로” 버튼을 표시합니다. 잘못된 페이지 경로와 존재하지 않는 할 일은 별도로 처리합니다. 로그인 상태로 `/tasks/not-a-real-id`에 접근하면 상세 화면의 “할 일을 찾을 수 없습니다.”가 표시됩니다. GitHub Pages에서는 해시 뒤의 경로를 React Router가 처리하므로 서버의 HTTP 404와는 다른 SPA 내부 안내 화면입니다.

## 프로젝트 구조

```text
src/
├── pages/        # 라우트별 화면과 기능의 흐름
├── components/   # 재사용 UI, 폼, 인증 및 알림
├── hooks/        # 비동기 조회·로딩·오류·재시도
├── lib/          # API 요청, 인증 세션, 데이터 검증
├── App.jsx       # 라우트 정의
├── main.jsx      # React 렌더링 및 라우터 설정
└── styles.css
supabase/
└── schema.sql    # 테이블 및 접근 정책
tests/            # 자동 테스트
scripts/          # 실제 서버 연동 검증
```

- `pages/TaskListPage.jsx`: 목록 화면의 검색·필터와 조회 결과를 조합합니다. 등록·수정 페이지는 요청 성공 후 이동을 담당합니다.
- `components/TaskForm.jsx`, `StatePanel.jsx`: 페이지에 종속되지 않는 입력과 상태 표시 규칙을 담당합니다.
- `hooks/useTasks.js`, `useQuery.js`: 목록·상세의 비동기 요청 실행과 상태 관리를 담당합니다.
- `lib/taskApi.js`, `authApi.js`, `tasks.js`: 실제 서버 요청, 인증 및 입력 검증·필터 같은 데이터 로직을 담당합니다.

### 재사용 컴포넌트

| 역할 | 컴포넌트와 전달하는 props 예시 |
| --- | --- |
| 공통 화면 | Layout(`children`), PageHeading(`title`, `action`, `back`) |
| 입력·동작 | Button(`to`, `variant`, `onClick`), FormField(`id`, `label`, `error`, `children`) |
| 할 일 표시 | TaskCard(`task`), StatusBadge(`value`, `kind`), StatCard(`label`, `value`, `status`) |
| 통합 폼·상태 | TaskForm(`task`, `onSave`, `cancelTo`), StatePanel(`kind`, `title`, `detail`, `onAction`) |

여러 화면에서 반복되는 레이아웃, 버튼, 상태 표시와 폼은 props로 내용을 바꿀 수 있도록 공통화했습니다. 반면 경로에 따라 달라지는 조회 대상이나 저장 후 이동 같은 화면별 업무 흐름은 페이지에 남겨 공통 UI가 특정 라우트의 기능에 의존하지 않도록 했습니다.

## React 상태와 데이터 흐름

### 상태와 props의 역할

상태가 필요한 위치와 변경 책임을 다음과 같이 분리했습니다.

- **페이지 상태:** 목록의 검색어와 상태 필터는 URL 검색 파라미터로 관리합니다. 삭제 중 상태는 상세 페이지에서 관리합니다.
- **폼 상태:** TaskForm이 `values`, `errors`, `saving`, `failure` 상태를 관리합니다. 수정 페이지는 조회한 `task`와 저장 함수 `onSave`를 props로 넘기고, TaskForm은 초기값을 state로 만든 뒤 입력값을 관리합니다. TaskForm의 `control(name)`은 각 입력에 value·onChange·disabled를 전달하고 FormField에는 label·error를 전달합니다. 입력 이벤트는 TaskForm의 state에 반영되며 제출 시 부모 페이지의 onSave가 호출됩니다. 즉 값은 부모에서 자식으로 전달하고, 이벤트와 콜백을 통해 변경 결과를 올립니다.
- **조회 상태:** 커스텀 훅이 `data`, `loading`, `error`, 재시도 버전을 관리하고 페이지는 결과를 사용해 UI를 선택합니다.
- **전역 상태:** AuthProvider로 연결된 사용자와 로그인 상태, NoticeProvider로 여러 페이지의 성공·실패 알림을 공유합니다.

### 왜 조회를 훅으로 분리했는가

대시보드와 목록은 같은 목록 조회가 필요하고 상세·수정 페이지도 같은 상세 조회가 필요합니다. 각 페이지마다 fetch, 로딩, 오류, 재시도 코드를 반복하면 상태 처리 방식이 달라지기 쉽습니다. `useTasks()`와 `useTaskDetail(id)`는 조회 종류를 정의하고 공통 `useQuery(load)`가 요청 수명주기를 담당합니다.

`useEffect`의 의존성은 `[load, version]`입니다. 첫 렌더링 이후 요청을 실행하고, 상세 ID가 변경되어 load가 달라지거나 재시도 버튼으로 version이 증가하면 다시 요청합니다. `useCallback`으로 조회 함수의 참조를 안정적으로 유지하며, 화면을 벗어나거나 새 요청이 시작되면 AbortController로 이전 요청을 취소합니다. 이미 취소된 응답이 뒤늦게 state를 변경하는 문제도 방지합니다.

### 비동기 화면과 공통 상태 규칙

StatePanel은 동일한 카드 형태·제목·설명·보조 버튼 스타일로 상태 UI를 표시합니다. 화면별로 알맞은 문구와 행동을 props로 전달합니다.

| 상태 | 전환 시점과 표시 기준 | 문구 및 동작 예시 |
| --- | --- | --- |
| 로딩 | 처음 조회하거나 재시도한 직후, 회전 스피너와 상태 문구 표시 | “불러오는 중입니다.” |
| 성공 | 서버 요청 성공 후 데이터가 있을 때 해당 화면 렌더링 | 목록 카드, 상세 정보 |
| 오류 | 네트워크·서버 요청 실패 시 느낌표 아이콘, 오류 설명과 재시도 버튼 표시. `role="alert"` 적용 | “할 일 목록을 불러오지 못했습니다.” → 다시 시도 |
| 빈 데이터 | 성공 응답에 할 일이 없을 때 원형 아이콘 및 필요한 다음 행동 표시 | “아직 할 일이 없습니다.” → 할 일 등록 |
| 검색 결과 없음 | 데이터는 있지만 검색 조건에 맞는 결과가 없을 때 | “검색 결과가 없습니다.” → 필터 초기화 |

조회 상태에서 실패하면 재시도로 version을 증가시켜 로딩으로 돌아갑니다. 성공했지만 목록이 비어 있다면 빈 화면을 표시하며 오류로 취급하지 않습니다.

### 등록·수정 폼의 UX

| 구분 | 규칙 및 처리 |
| --- | --- |
| 입력 검증 | `validateTask`로 공백 제목·내용을 금지하고 각각 100자·1,000자 이내로 제한합니다. 상태, 우선순위, 마감일 형식도 확인하며 필드 아래 오류를 표시합니다. 예: “제목을 입력해 주세요.” |
| 제출 중 | 유효성을 통과한 경우에만 서버 요청. 입력과 저장 버튼을 비활성화하고 “저장 중…” 표시. useRef로 중복 제출을 차단합니다. |
| 요청 실패 | 네트워크 실패나 권한 오류 등 서버 요청 결과를 폼 하단의 오류 영역에 표시합니다. 입력값을 유지하고 버튼을 다시 활성화해 재시도할 수 있습니다. |
| 저장 성공 | 공통 알림으로 완료를 안내하고 상세 화면으로 이동해 저장된 데이터를 조회합니다. 삭제 실패는 상세 화면에 오류를 표시하고 성공 시 목록으로 이동합니다. |

### 이벤트에서 렌더링까지

| 사용자 이벤트 | 변경되는 상태와 화면 |
| --- | --- |
| `/tasks`에서 검색어 또는 상태 필터 변경 | URL 파라미터 변경 → useMemo가 필터 결과 재계산 → 목록 카드 및 개수 갱신 |
| `/tasks/new` 또는 수정 폼에 입력 | values와 해당 필드 오류 state 변경 → controlled input·검증 메시지 갱신 |
| 등록·수정 버튼 클릭 | 입력 검증 → saving 상태와 버튼 변경 → 서버 요청 → 성공 알림 및 상세 경로 이동 → 상세 데이터 렌더링 |
| 상세 화면에서 삭제 | 삭제 확인 → deleting 상태와 버튼 변경 → DELETE 성공 → 목록 경로 이동 → 최신 목록 또는 빈 화면 표시 |
| 로그인·로그아웃 | AuthProvider의 사용자 상태 변경 → ProtectedRoute 및 Layout이 다시 렌더링되어 접근 화면과 메뉴가 변경 |

보너스 항목으로 AuthProvider·NoticeProvider의 Context 전역 상태를 구현했습니다. 목록 필터와 대시보드 통계 계산에 useMemo, TaskCard에 React.memo, 조회 및 인증 함수에 useCallback을 적용했습니다.

## 로컬 실행 방법

Node.js 22 이상과 npm이 필요합니다.

```bash
git clone https://github.com/ttoli54/mission1-2-react-taskflow.git
cd mission1-2-react-taskflow
npm install
```

1. Supabase 프로젝트의 SQL Editor에서 `supabase/schema.sql`을 실행합니다.
2. Authentication에서 이메일/비밀번호 인증을 활성화합니다. 이메일 확인을 사용하는 경우 로컬 개발 주소의 `/login`과 배포 루트 주소를 Redirect URLs에 등록합니다.
3. `.env.example`을 `.env`로 복사하고 공개 연결 정보를 설정합니다.

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_OR_PUBLISHABLE_KEY
```

4. 실행 후 터미널에서 안내하는 로컬 주소에 접속하여 로그인합니다.

```bash
npm run dev
```

```bash
npm test
npm run build
npm run preview
```

실제 `.env`는 Git 추적 대상에서 제외되어 있습니다. 프론트엔드에는 공개용 키만 사용하고 관리자 키를 저장하지 않습니다. 배포 환경에서는 동일한 공개 연결 정보를 별도로 전달해야 합니다.

## 배포 및 검증 결과

[GitHub Pages 실행 주소](https://ttoli54.github.io/mission1-2-react-taskflow/)에서 로그인해 실제 기능을 확인할 수 있습니다. GitHub Actions로 테스트·빌드 후 배포합니다.

| 검증 항목 | 결과 |
| --- | --- |
| 자동 테스트 | 12개 통과 |
| 프로덕션 빌드 | 성공 |
| 실제 Supabase HTTP 로그인·로그아웃 및 CRUD | 통과 |
| 사용자별 데이터 접근 제한 | 통과 |
| 외부 배포 및 페이지 이동 | 성공 |
| 배포 화면 직접 로그인 및 등록·목록·상세·수정·삭제 | 통과 |
| 배포 화면 필수값 검증·로딩·빈 화면·새로고침 로그인 유지 | 통과 |

배포 웹사이트에서 새 할 일을 등록하고 목록과 상세에서 확인한 다음 제목을 수정해 반영 여부를 확인했습니다. 마지막으로 검증용 할 일을 삭제하여 빈 목록으로 돌아오는 것까지 확인했습니다. 새로고침 후 로그인 상태가 유지되는 것도 확인했습니다. 로그인한 사용자만 자신의 할 일에 접근할 수 있도록 서버에 접근 정책을 적용했습니다.

- [자동 테스트 및 빌드 결과](https://github.com/ttoli54/mission1-2-react-taskflow/actions/runs/53265893094)
- [실제 서버 HTTP 연동 검증](https://github.com/ttoli54/mission1-2-react-taskflow/actions/runs/52696667181)
- [배포 실행 결과](https://github.com/ttoli54/mission1-2-react-taskflow/actions/runs/53265893091)

자동 테스트는 모의 HTTP 요청 기반이며 실제 Supabase 인증·CRUD는 별도의 통합 테스트와 배포 화면에서 확인했습니다. 공개 저장소에는 테스트 계정 비밀번호나 실제 `.env` 파일을 저장하지 않습니다.
