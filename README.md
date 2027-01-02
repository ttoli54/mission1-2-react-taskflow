# TaskFlow — React SPA 할 일 관리

TaskFlow는 일상적인 할 일을 등록하고 진행 상태, 우선순위, 마감일에 따라 관리하는 미션 1-2의 React SPA입니다. 컴포넌트 구조, 상태 관리, 이벤트 처리와 실제 서버의 비동기 데이터 흐름에 중점을 두었습니다.

## 프로젝트 링크

- [실행 웹사이트](https://ttoli54.github.io/mission1-2-react-taskflow/)
- [GitHub 소스 코드](https://github.com/ttoli54/mission1-2-react-taskflow)

평가용 계정으로 로그인하면 할 일 관리 기능을 체험할 수 있습니다. 계정 비밀번호는 공개 저장소에 기록하지 않습니다.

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

| 구분 | 비교 기준 | Supabase | Firebase (Cloud Firestore 기준) |
| --- | --- | --- | --- |
| 기능 | 데이터 구조 | PostgreSQL 테이블·행, 자료형과 SQL 제약조건 | NoSQL 컬렉션·문서와 필드 |
| 기능 | 데이터 CRUD | 테이블에서 자동 생성되는 REST API로 GET·POST·PATCH·DELETE | Firestore SDK 또는 API로 문서 조회·등록·수정·삭제 |
| 보안 | 인증과 사용자별 접근 | Supabase Auth + PostgreSQL RLS로 행 단위 접근 제어 | Firebase Authentication + Firestore Security Rules로 문서 접근 제어 |
| 보안 | 입력값·소유자 검증 | SQL의 CHECK·외래 키·RLS 정책으로 데이터 및 소유권 검증 | Security Rules로 데이터 형식 및 사용자 접근 조건 구현 |
| 운영 | 설정과 유지보수 | 테이블·제약조건·권한을 SQL 스키마 파일로 관리 | 컬렉션 구조와 Rules·필요한 인덱스를 관리 |
| 운영 | TaskFlow에 적합한 방식 | 하나의 tasks 테이블과 SQL/RLS, 자동 REST API를 이용해 별도 서버 없이 구현 | 같은 서비스를 충분히 구현할 수 있으나 문서 중심으로 구조와 규칙을 설계해야 함 |

**선택 기준은 백엔드 자체의 기능 수보다 React 학습에 적합한 데이터 흐름이었습니다.** [supabase/schema.sql](supabase/schema.sql#L2-L22)에서 데이터 구조를 한눈에 파악하고, [taskApi.js](src/lib/taskApi.js#L34-L58)에서 GET·POST·PATCH·DELETE 요청을 직접 구분할 수 있습니다. 별도 서버를 만들지 않아도 되기 때문에 페이지, 훅, 폼 상태, 비동기 렌더링을 중심으로 설계하기에 적합했습니다. 이 프로젝트에 Supabase가 적합하다는 의미이지, Firebase가 CRUD나 인증을 지원하지 않는다는 뜻은 아닙니다.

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

관련 코드: [공개 키와 사용자 토큰](src/lib/taskApi.js#L7-L28) · [RLS 정책](supabase/schema.sql#L13-L22) · [인증 상태 복원 및 갱신](src/components/AuthProvider.jsx#L7-L34) · [세션 저장](src/lib/authSession.js#L9-L14) · [배포 경로 설정](src/main.jsx#L1-L15) · [환경변수 및 빌드](.github/workflows/deploy.yml#L28-L50).

## 페이지 구성 및 CRUD 흐름

[라우트 정의 코드](src/App.jsx#L22-L33)에 **7개 정상 페이지와 1개 Not Found 라우트(총 8개)**가 있습니다. 라우트는 React Router의 경로 기준이며, 배포 주소에서는 앞에 `/#`가 붙습니다.

| 번호 | 경로 | 페이지·동작 | 접근 | API 메서드 | 구현 코드 |
| --- | --- | --- | --- | --- | --- |
| 1 | `/` | 진행 현황, 최근 할 일 | 로그인 | GET | [Home](src/pages/Home.jsx) |
| 2 | `/login` | 이메일 로그인·회원가입 | 공개 | POST(인증) | [LoginPage](src/pages/LoginPage.jsx) |
| 3 | `/tasks` | 목록 조회, 제목·내용 검색, 상태 필터 | 로그인 | GET | [TaskListPage](src/pages/TaskListPage.jsx) |
| 4 | `/tasks/new` | 입력 → 등록 → 생성된 상세로 이동 | 로그인 | POST | [NewTaskPage](src/pages/NewTaskPage.jsx#L9-L13) |
| 5 | `/tasks/:id` | 상세 조회, 삭제 확인 → 목록 이동 | 로그인 | GET·DELETE | [TaskDetailPage](src/pages/TaskDetailPage.jsx#L10-L30) |
| 6 | `/tasks/:id/edit` | 기존 데이터 조회 → 수정 → 상세 이동 | 로그인 | GET·PATCH | [EditTaskPage](src/pages/EditTaskPage.jsx#L8-L17) |
| 7 | `/about` | 서비스 및 기술 소개 | 공개 | 없음 | [About](src/pages/About.jsx) |
| 8 | `*` (Not Found) | 존재하지 않는 경로 → “페이지를 찾을 수 없습니다.”와 “홈으로” 버튼 | 공개 | 없음 | [NotFound](src/pages/NotFound.jsx) · [실행 예시](https://ttoli54.github.io/mission1-2-react-taskflow/#/unknown-path) |

실제 CRUD 메서드는 [taskApi.js](src/lib/taskApi.js#L34-L58)에서 확인할 수 있습니다. 대시보드와 할 일 관련 페이지는 [ProtectedRoute.jsx](src/components/ProtectedRoute.jsx)로 보호합니다. 비로그인 상태에서 접근하면 로그인 화면으로 이동하고, 로그인 성공 후 요청했던 경로로 돌아갑니다. [Layout](src/components/Layout.jsx)에서 헤더와 주요 네비게이션을 제공합니다.

잘못된 페이지 경로와 존재하지 않는 할 일은 별도로 처리합니다. 로그인 상태로 `/tasks/not-a-real-id`에 접근하면 [상세 조회 코드](src/lib/taskApi.js#L36-L40)가 null을 반환하여 [상세 페이지](src/pages/TaskDetailPage.jsx#L26-L30)에 “할 일을 찾을 수 없습니다.”가 표시됩니다. GitHub Pages에서는 해시 뒤의 경로를 React Router가 처리하므로 Not Found는 서버의 HTTP 404와 구분되는 SPA 내부 안내 화면입니다.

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

| 폴더 | 책임 | 대표 코드 |
| --- | --- | --- |
| pages | 라우트별 화면, 조회 결과 조합, 저장 성공 후 이동 | [TaskListPage](src/pages/TaskListPage.jsx), [NewTaskPage](src/pages/NewTaskPage.jsx) |
| components | 여러 페이지에 공통인 UI, 폼과 상태 표시 | [TaskForm](src/components/TaskForm.jsx), [StatePanel](src/components/StatePanel.jsx) |
| hooks | 조회 함수, 비동기 요청의 로딩·오류·재시도와 취소 | [useTasks](src/hooks/useTasks.js), [useQuery](src/hooks/useQuery.js) |
| lib | API 호출, 인증 세션, 입력 검증·필터 로직 | [taskApi](src/lib/taskApi.js), [authApi](src/lib/authApi.js), [tasks](src/lib/tasks.js) |
| supabase | 테이블 구조와 접근 정책 | [schema.sql](supabase/schema.sql) |
| tests / scripts | 모의 API 테스트와 실제 서버 접속 검증 | [CRUD·폼 테스트](tests/tasks.test.js), [인증 테스트](tests/auth.test.js), [실제 서버 검증](scripts/check-supabase.mjs) |

### 재사용 컴포넌트

**props를 받는 재사용 컴포넌트 9개**를 아래에 정리했습니다. 전역 상태 Provider 및 보호 라우트는 이 숫자에 포함하지 않았습니다.

| 번호 | 컴포넌트·구현 코드 | 주요 props | 재사용 역할 |
| --- | --- | --- | --- |
| 1 | [Layout](src/components/Layout.jsx) | children | 공통 헤더·네비게이션·푸터 |
| 2 | [PageHeading](src/components/PageHeading.jsx) | title, subtitle, action, back | 화면 제목과 이동 버튼 |
| 3 | [Button](src/components/Button.jsx) | to, variant, onClick, disabled | 링크 및 버튼 |
| 4 | [FormField](src/components/FormField.jsx) | id, label, error, children, required | 입력 라벨과 필드 오류 |
| 5 | [TaskCard](src/components/TaskCard.jsx) | task | 대시보드와 목록의 카드 |
| 6 | [StatusBadge](src/components/StatusBadge.jsx) | value, kind | 상태 및 우선순위 배지 |
| 7 | [StatCard](src/components/StatCard.jsx) | label, value, status, tone | 상태별 통계·필터 이동 |
| 8 | [TaskForm](src/components/TaskForm.jsx) | task, onSave, cancelTo, submitLabel | 등록·수정 공통 폼 |
| 9 | [StatePanel](src/components/StatePanel.jsx) | kind, title, detail, actionLabel, to, onAction | 공통 로딩·오류·빈 화면·Not Found |

반복되는 레이아웃, UI, 폼의 내용은 props로 변경할 수 있도록 공통화했습니다. 반면 조회 대상이나 저장 후 이동 같은 화면별 업무 흐름은 페이지에 남겨 공통 UI가 특정 기능에 의존하지 않도록 했습니다.

## React 상태와 데이터 흐름

### 상태와 props의 역할

| 상태 | 관리 위치와 책임 | 근거 코드 |
| --- | --- | --- |
| 페이지 상태 | 검색어·상태 필터는 URL 검색 파라미터, 삭제 중 상태는 상세 페이지에서 관리 | [TaskListPage](src/pages/TaskListPage.jsx#L9-L20), [TaskDetailPage](src/pages/TaskDetailPage.jsx#L10-L25) |
| 폼 상태 | values, errors, saving, failure를 TaskForm에서 관리 | [TaskForm](src/components/TaskForm.jsx#L6-L31) |
| 조회 상태 | data, loading, error, 재시도 버전은 useQuery에서 관리 | [useQuery](src/hooks/useQuery.js#L3-L21) |
| 전역 상태 | AuthProvider에서 로그인 사용자와 세션, NoticeProvider에서 여러 페이지의 성공·실패 알림 공유 | [AuthProvider](src/components/AuthProvider.jsx#L24-L34), [NoticeProvider](src/components/NoticeProvider.jsx) |

**TaskForm의 실제 props → state → 이벤트 흐름**

1. [EditTaskPage](src/pages/EditTaskPage.jsx#L12-L17)가 조회한 `task`와 저장 함수 `onSave`를 TaskForm의 props로 전달합니다.
2. [TaskForm](src/components/TaskForm.jsx#L6-L16)은 `initialTask(task)`로 초기 state를 만들고 입력 이벤트에서 `setValues`, `setErrors`를 실행합니다.
3. [TaskForm의 control()](src/components/TaskForm.jsx#L30-L41)은 state의 값과 onChange, disabled를 각 입력 요소에 내려주고 [FormField](src/components/FormField.jsx)에 label과 error를 전달합니다.
4. [submit()](src/components/TaskForm.jsx#L17-L29)이 검증을 통과하면 `onSave(taskPayload(values))`를 호출합니다. 수정 페이지는 서버 저장 후 상세 경로로 이동합니다.

이처럼 입력 값은 state에서 UI로 내려가며, 자식 컴포넌트의 이벤트와 콜백으로 부모 페이지가 처리할 데이터가 전달됩니다.

### 왜 조회를 훅으로 분리했는가

대시보드와 목록은 같은 목록 조회가 필요하고 상세·수정 페이지는 같은 상세 조회가 필요합니다. 각 페이지마다 fetch, 로딩, 오류, 재시도 코드를 반복하면 상태 처리 방식이 달라지기 쉽습니다. 조회 대상은 개별 훅에, 요청 수명주기는 공통 훅에 분리했습니다.

| 훅 | 책임 | 호출 화면 / 코드 |
| --- | --- | --- |
| useTasks() | 목록 API를 호출하는 함수를 생성 | [Home](src/pages/Home.jsx#L8-L10), [TaskListPage](src/pages/TaskListPage.jsx#L9-L11) → [useTasks](src/hooks/useTasks.js#L5-L8) |
| useTaskDetail(id) | 라우트 ID에 맞는 상세 API 호출 함수를 생성 | [TaskDetailPage](src/pages/TaskDetailPage.jsx#L10-L12), [EditTaskPage](src/pages/EditTaskPage.jsx#L8-L12) → [useTaskDetail](src/hooks/useTasks.js#L10-L13) |
| useQuery(load) | 요청 시작·성공·실패 상태, 재시도 및 이전 요청 취소 | useTasks / useTaskDetail → [useQuery](src/hooks/useQuery.js#L3-L21) |

```mermaid
flowchart TD
    A["페이지 진입 / ID 변경 / 다시 시도"] --> B["useTasks 또는 useTaskDetail"]
    B --> C["useQuery: loading=true"]
    C --> D["taskApi → Supabase REST API"]
    D --> E{"응답 결과"}
    E -->|"성공, 데이터 있음"| F["data 저장 → 목록 또는 상세 렌더링"]
    E -->|"성공, 데이터 없음"| G["빈 데이터 화면"]
    E -->|"실패"| H["error 저장 → 오류 화면"]
    H -->|"다시 시도: version 증가"| C
    C -->|"화면 이탈 또는 새 요청"| I["AbortController로 이전 요청 취소"]
```

[useEffect](src/hooks/useQuery.js#L5-L19)의 의존성은 `[load, version]`입니다. 첫 렌더링 이후 조회하며, 상세 ID가 바뀌면 useTaskDetail의 `useCallback([id])`으로 생성한 load가 바뀌어 요청을 다시 실행합니다. 네트워크 오류 후 “다시 시도”를 누르면 version이 증가하여 동일한 요청을 다시 실행합니다. useCallback으로 조회 함수 참조를 안정적으로 유지하며, 화면을 벗어나거나 새 요청이 시작되면 AbortController로 이전 요청을 취소하고 취소된 응답의 상태 반영도 막습니다.

### 비동기 화면과 공통 상태 규칙

[StatePanel.jsx](src/components/StatePanel.jsx#L2-L7)는 동일한 카드 형태·제목·설명·보조 버튼 스타일로 상태 화면을 표시합니다. 아래는 [TaskListPage.jsx](src/pages/TaskListPage.jsx#L23-L26)의 실제 분기와 문구입니다.

| 상태 | 전환 조건 | 화면에 표시되는 문구·동작 |
| --- | --- | --- |
| loading | 조회 시작 / 재시도 직후, loading=true | 회전 스피너, “불러오는 중입니다.” |
| success | loading=false, error 없음, 표시할 데이터 있음 | TaskCard 목록과 개수 표시 (상세에서는 상세 정보) |
| error | API 요청 실패, error 존재 | 느낌표 아이콘·오류 설명, “할 일 목록을 불러오지 못했습니다.” → 다시 시도 |
| empty | 요청 성공, 전체 데이터 0건 | 원형 아이콘, “아직 할 일이 없습니다.” → 할 일 등록 |
| 검색 결과 없음 | 조회 데이터는 있으나 필터 결과 0건 | “검색 결과가 없습니다.” → 필터 초기화 |

오류는 `role="alert"`, 로딩과 빈 화면은 `role="status"`로 전달합니다. 성공 시에는 상태 패널 대신 실제 목록 또는 상세 컴포넌트를 렌더링합니다. 실패 후 재시도하면 다시 로딩으로 전환하며, 성공 응답이 비어 있어도 오류로 처리하지 않습니다. 상세 화면의 상태별 분기는 [TaskDetailPage.jsx](src/pages/TaskDetailPage.jsx#L26-L30)에서 확인할 수 있습니다.

### 등록·수정 폼의 UX

[validateTask](src/lib/tasks.js#L14-L24)의 필드별 검증 규칙과 실제 오류 메시지는 다음과 같습니다. [TaskForm](src/components/TaskForm.jsx#L30-L41)에서 오류를 각 [FormField](src/components/FormField.jsx)에 전달합니다.

| 필드 | 검증 규칙 | 실제 오류 메시지 |
| --- | --- | --- |
| 제목 | 공백 제외 필수, 최대 100자 | 제목을 입력해 주세요. / 제목은 100자 이하로 입력해 주세요. |
| 내용 | 공백 제외 필수, 최대 1,000자 | 내용을 입력해 주세요. / 내용은 1,000자 이하로 입력해 주세요. |
| 상태 | todo·doing·done 중 하나 | 상태를 선택해 주세요. |
| 우선순위 | low·normal·high 중 하나 | 우선순위를 선택해 주세요. |
| 마감일 | 선택 입력, 값이 있으면 YYYY-MM-DD 형식 | 마감일 형식을 확인해 주세요. |

| 단계 | 요청 및 오류 처리 | 코드 |
| --- | --- | --- |
| 검증 실패 | 서버 요청 없이 입력 필드 근처에 오류 표시. 해당 입력을 수정하면 오류가 갱신됨 | [TaskForm](src/components/TaskForm.jsx#L12-L23) |
| 제출 중 | 입력과 저장 버튼 비활성화, “저장 중…” 표시. useRef로 중복 제출 차단 | [TaskForm](src/components/TaskForm.jsx#L19-L31) |
| 요청 실패 | 네트워크·권한 오류 등 서버에서 돌아온 실패 메시지를 폼 하단에 표시. 값 유지, 버튼 재활성화 | [taskApi](src/lib/taskApi.js#L18-L30), [TaskForm](src/components/TaskForm.jsx#L26-L41) |
| 저장 성공 | 공통 완료 알림 표시 후 상세 화면으로 이동, 저장된 데이터 재조회 | [NewTaskPage](src/pages/NewTaskPage.jsx#L9-L13), [EditTaskPage](src/pages/EditTaskPage.jsx#L13-L17) |

### 이벤트에서 렌더링까지

| 사용자 이벤트 | 변경 전(Before) | 상태 변경 및 변경 후(After) | 구현 코드 |
| --- | --- | --- | --- |
| 목록에서 검색어 또는 상태 필터 변경 | 전체 목록 또는 이전 검색 결과 | URL 파라미터 변경 → useMemo 결과 재계산 → 표시 카드와 개수 변경 | [TaskListPage](src/pages/TaskListPage.jsx#L10-L26) |
| 폼에 제목·내용 입력 | 빈 값 또는 기존 값, 검증 오류 표시 가능 | values 갱신·해당 오류 초기화 → 입력과 오류 표시가 즉시 변경 | [TaskForm](src/components/TaskForm.jsx#L6-L16) |
| 등록·수정 버튼 클릭 | 입력 폼과 활성화된 저장 버튼 | saving=true → 진행 중 표시 → 서버 저장 성공 알림 → 상세 정보로 이동 | [TaskForm](src/components/TaskForm.jsx#L17-L41), [EditTaskPage](src/pages/EditTaskPage.jsx#L13-L17) |
| 상세에서 삭제 확인 | 상세 정보와 삭제 버튼 | deleting=true → DELETE → 목록 이동. 마지막 항목이었다면 빈 상태 표시 | [TaskDetailPage](src/pages/TaskDetailPage.jsx#L18-L30) |
| 로그인·로그아웃 | 공개 메뉴 또는 로그인 화면 | AuthProvider 사용자 변경 → ProtectedRoute·Layout에 로그인 여부 반영 | [AuthProvider](src/components/AuthProvider.jsx#L30-L34), [ProtectedRoute](src/components/ProtectedRoute.jsx), [Layout](src/components/Layout.jsx) |

대표 사용자 시나리오: 평가용 계정으로 로그인 → `/tasks/new`에서 제목·내용 입력 후 등록 → 생성된 `/tasks/:id` 상세 조회 → 목록에서 해당 카드 확인 → 수정 화면에서 내용 변경 및 저장 → 상세에서 삭제 → 최신 목록이나 빈 데이터 화면 확인. 이 흐름은 라우트 이동, 사용자 이벤트, React 상태 변경, Supabase 요청, 결과에 따른 재렌더링이 연결되는 구조입니다.

보너스 항목으로 [AuthProvider](src/components/AuthProvider.jsx#L24-L34)·[NoticeProvider](src/components/NoticeProvider.jsx)의 Context 전역 상태를 구현했습니다. [목록 필터](src/pages/TaskListPage.jsx#L20)와 [대시보드 통계](src/pages/Home.jsx#L9-L10)에 useMemo, [TaskCard](src/components/TaskCard.jsx)에 React.memo, [조회 함수](src/hooks/useTasks.js#L5-L13) 및 인증 함수에 useCallback을 적용했습니다.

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

### 검증 증거 및 실행 로그

| 검증 내용 | 확인 가능한 기록 |
| --- | --- |
| 배포 화면 직접 확인 | [실행 웹사이트](https://ttoli54.github.io/mission1-2-react-taskflow/), [배포 Not Found 확인 경로](https://ttoli54.github.io/mission1-2-react-taskflow/#/unknown-path) |
| 자동 테스트 12개 및 빌드 | [자동 테스트·빌드 Job 로그](https://github.com/ttoli54/mission1-2-react-taskflow/actions/runs/53267796331/job/164961172053) |
| 실제 Supabase 인증 및 CRUD | [실제 HTTP 연동 검증 Job 로그](https://github.com/ttoli54/mission1-2-react-taskflow/actions/runs/52696667181/job/163086012920) |
| GitHub Pages 실제 배포 | [배포 Job 로그](https://github.com/ttoli54/mission1-2-react-taskflow/actions/runs/53267796333/job/164961254862), [전체 배포 실행 기록](https://github.com/ttoli54/mission1-2-react-taskflow/actions/runs/53267796333) |
| 사용자별 접근 제한·화면 검증 기록 | [검증결과.txt](검증결과.txt), [RLS 정책](supabase/schema.sql#L13-L22) |

위 로그는 자동 테스트·실제 HTTP 연동·배포의 실행 증거입니다. 브라우저에서 직접 확인한 화면 동작은 별도 검증 기록과 위 실행 사이트에서 확인할 수 있습니다.

자동 테스트는 모의 HTTP 요청 기반이며 실제 Supabase 인증·CRUD는 별도의 통합 테스트와 배포 화면에서 확인했습니다. 공개 저장소에는 테스트 계정 비밀번호나 실제 `.env` 파일을 저장하지 않습니다.
