# re-interface-gallery

Last updated: 2026-12-20

웹 디자이너가 작성한 HTML/CSS/JS 컴포넌트를 iframe 샌드박스로 안전하게 렌더링하고 갤러리 형태로 전시·검색·조회하는 React 기반 컴포넌트 갤러리입니다.

## 주요 기능

- **갤러리 그리드**: 반응형 레이아웃으로 컴포넌트 카드 표시 (`src/components/gallery/`)
- **안전한 렌더링**: `SandboxFrame` 기반 iframe 격리와 DOMPurify 새니타이제이션 (`src/components/component-renderer/`, `src/utils/sanitizer.ts`)
- **상세 조회**: 모달에서 컴포넌트 프리뷰·코드(Prism.js 문법 강조)·메타데이터 확인 (`src/components/detail-modal/`)
- **검색 및 필터**: 검색어 입력과 태그/카테고리 필터 (`src/components/gallery/SearchInput.tsx`, `FilterBar.tsx`)
- **컴포넌트 추가 폼**: 폼 검증 후 스토어에 컴포넌트 추가 (`src/components/input-form/`, `src/hooks/useComponentHandlers.ts`)
- **다크/라이트 테마**: 헤더의 테마 토글 (`src/App.tsx`, `src/hooks/useUIStore.ts`)
- **상태 관리**: Zustand 스토어 및 Error Boundary (`src/hooks/`, `src/components/component-renderer/RendererErrorBoundary.tsx`)
- **SQLite 스키마**: Prisma로 정의된 `Component`/`Category`/`Tag` 모델 (`prisma/schema.prisma`, `server/db.ts`)

## 빠른 시작

```bash
npm install     # 의존성 설치 (CI에서는 npm ci 사용)
npm run dev     # 개발 서버 시작 (vite.config.ts 기준 http://localhost:3000)
npm run build   # tsc && vite build
npm run preview # 빌드 결과 미리보기
```

## 주요 스크립트

| 명령 | 설명 |
|---|---|
| `npm run dev` | Vite 개발 서버 (`server.port: 3000`, `open: true`) |
| `npm run build` | TypeScript 컴파일 후 Vite 프로덕션 빌드 (`dist/`) |
| `npm run test` | Vitest 실행 |
| `npm run test:ui` | Vitest UI 실행 |
| `npm run coverage` | Vitest 커버리지 측정 |
| `npm run lint` | `eslint src --ext ts,tsx` |
| `npm run format` | `prettier --write .` |

타입 검사는 별도 npm 스크립트가 없으며 CI에서 `npx tsc --noEmit`으로 실행합니다.

## 저장소 구조

```
src/
├── components/          # gallery, detail-modal, component-renderer, input-form, ui, common
├── hooks/               # Zustand 스토어 및 커스텀 훅
├── modules/             # component-api, component-validator, sandbox-manager 등 로직
├── utils/               # sanitizer, code-formatter, script-extractor 등
├── types/               # TypeScript 타입 정의
├── mocks/               # Mock 컴포넌트/데이터/에러
└── config/              # 앱 설정 및 상수
server/                  # Prisma 클라이언트(db.ts) 및 조회 테스트 스크립트(test.ts)
prisma/                  # SQLite용 schema.prisma 및 마이그레이션
docs/                    # API 통합 예시, 상태 관리·렌더링 흐름 분석, 구현 가이드
.github/workflows/       # CI(ci.yml), Netlify/Vercel 배포, 성능 측정 워크플로
Dockerfile               # 멀티스테이지 빌드 (node:18-alpine, 3000 포트)
docker-compose.yml       # gallery + nginx 서비스 정의
```

루트의 `SETUP_GUIDE.md`, `USER_GUIDE.md`, `DEPLOYMENT_GUIDE.md`, `FEATURE_SPECIFICATION.md` 등에 상세 문서가 있습니다.

## 기술 스택

| 분류 | 기술 |
|---|---|
| Framework | React `^18.3.1`, TypeScript `^5.9.3` |
| Build | Vite `^5.0.11` |
| Styling | Tailwind CSS `^3.4.1` |
| State | Zustand `^4.5.0` |
| Validation | zod `^3.22.4`, uuid `^9.0.1` |
| Security | DOMPurify `^3.0.8`, iframe sandbox |
| Code highlight | Prism.js `^1.29.0` |
| Data | Prisma `^7.1.0`, SQLite, better-sqlite3 `^12.5.0` |
| Test/Quality | Vitest `^1.0.4`, Testing Library, ESLint `^8.54.0`, Prettier `^3.1.0` |

## Docker

```bash
docker compose up --build
```

`Dockerfile`은 `node:18-alpine` 멀티스테이지 빌드로 `dist/`를 생성하고 `serve -s dist -l 3000`으로 실행합니다. `docker-compose.yml`은 `gallery`(3000)와 선택적 `nginx`(80/443) 서비스를 정의합니다.

## 환경 변수

`.env.example`에 `VITE_APP_ENV`, `VITE_API_URL`, `VITE_API_TIMEOUT`, 기능 플래그(`VITE_ENABLE_*`), 렌더링/성능 설정 등 예시 값이 정리되어 있습니다. 실제 `.env*` 파일은 커밋하지 않습니다.

## 요구사항 및 주의사항

- Node.js 18 이상이 필요합니다 (Dockerfile `node:18-alpine`, CI matrix `18.x`/`20.x` 기준).
- CI(`.github/workflows/ci.yml`)는 `npm ci`, `npm run lint`, `npx tsc --noEmit`, `npm run test -- --run`, `npm run coverage`, `npm run build`를 실행합니다.
- `prisma/schema.prisma`의 datasource에는 `url`이 지정되어 있지 않으므로 DB를 실제로 사용할 때는 환경에 맞게 설정해야 합니다.
- 현재 UI의 컴포넌트 목록/추가는 `src/mocks/`와 클라이언트 상태(Zustand)를 기반으로 동작하며, `server/`에는 Prisma 클라이언트와 조회 테스트 스크립트만 있습니다.
- 이 저장소에는 LICENSE 파일이 포함되어 있지 않습니다.
