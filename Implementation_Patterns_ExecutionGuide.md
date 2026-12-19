# Implementation Patterns & Execution Guide

**문서 작성일**: 2025-12-07  
**프로젝트**: UI Component Gallery Demo  
**상태**: 구현 패턴 및 실행 가이드 분석 완료  
**분량**: 2500+ 줄

---

## 📑 목차

1. [프로젝트 파일 맵 (File Map)](#1-프로젝트-파일-맵)
2. [각 파일의 역할 및 책임 (File Responsibilities)](#2-각-파일의-역할-및-책임)
3. [함수 목록 및 시그니처 (Function List & Signatures)](#3-함수-목록-및-시그니처)
4. [Mock 데이터 생성 패턴 (Mock Data Generation Patterns)](#4-mock-데이터-생성-패턴)
5. [100개 아이템 하드코딩 전략 (100-Item Hardcoding Strategy)](#5-100개-아이템-하드코딩-전략)
6. [초기화 흐름 상세 (Initialization Flow)](#6-초기화-흐름-상세)
7. [구동 방법 Step-by-Step (Execution Guide)](#7-구동-방법-step-by-step)
8. [함수 구현 코드 스니펫 (Code Snippets)](#8-함수-구현-코드-스니펫)
9. [디버깅 및 모니터링 (Debugging & Monitoring)](#9-디버깅-및-모니터링)
10. [성능 최적화 팁 (Performance Tips)](#10-성능-최적화-팁)
11. [핵심 Q&A (Core Questions & Answers)](#11-핵심-qa)
12. [병렬 팀 작업 조정 (Team Coordination)](#12-병렬-팀-작업-조정)

---

## 1. 프로젝트 파일 맵

### 1.1 전체 파일 목록 (70개 파일)

#### A. UI 컴포넌트 (UI Components) - 7파일
```
src/components/ui/
├── Button.tsx               # 범용 버튼 컴포넌트 (primary/secondary/ghost 변형)
├── Modal.tsx                # 모달 다이얼로그 컴포넌트
├── Input.tsx                # 텍스트 입력 컴포넌트
├── Grid.tsx                 # 반응형 그리드 레이아웃
├── Container.tsx            # 최대 너비 래퍼
├── Tabs.tsx                 # 탭 네비게이션 컴포넌트
└── styles/ui.css            # UI 스타일 (CSS Modules 또는 Tailwind)
```

**역할**: 
- 재사용 가능한 UI 기본 요소 제공
- 접근성(A11y) 및 반응형 디자인 보장
- 일관된 브랜드 스타일 유지

---

#### B. 갤러리 모듈 (Gallery Module) - 6파일
```
src/components/gallery/
├── GalleryContainer.tsx     # 갤러리 메인 컨테이너 (상태 관리, 데이터 로드)
├── GalleryGrid.tsx          # 그리드 레이아웃 (반응형 1/2/3/4 열)
├── GalleryCard.tsx          # 개별 컴포넌트 카드 (썸네일, 메타데이터)
├── FilterBar.tsx            # 태그/카테고리 필터 UI
├── SearchInput.tsx          # 검색 입력 박스 (디바운싱)
├── index.ts                 # 갤러리 모듈 export
└── gallery.css              # 갤러리 스타일
```

**역할**:
- UI 컴포넌트 그리드 표시 (100개 이상)
- 필터링, 정렬, 검색 기능
- 클릭 시 상세 모달 오픈

**핵심 흐름**:
```
GalleryContainer (마운트)
  ├─ loadComponents() 호출 → Mock 데이터 로드
  ├─ useGalleryStore에 components 저장
  └─ GalleryGrid 렌더링 → 필터/검색 적용 → GalleryCard 맵핑
```

---

#### C. 상세 모달 모듈 (Detail Modal Module) - 6파일
```
src/components/detail-modal/
├── DetailModal.tsx          # 모달 래퍼 및 레이아웃
├── DetailView.tsx           # 콘텐츠 레이아웃 (3 탭)
├── CodeViewer.tsx           # 코드 표시 (Prism.js 구문 강조)
├── ComponentPreview.tsx      # iframe을 통한 라이브 렌더링
├── MetadataPanel.tsx        # 메타데이터 표시 (작성자, 날짜, 태그)
├── index.ts                 # 상세 모달 모듈 export
└── detail-modal.css         # 상세 모달 스타일
```

**역할**:
- 선택한 컴포넌트 상세 정보 표시
- HTML/CSS/JavaScript 코드 보기
- 라이브 프리뷰 렌더링
- 메타데이터 및 태그 표시

---

#### D. 컴포넌트 렌더러 모듈 (Component Renderer) - 3파일
```
src/components/component-renderer/
├── ComponentRenderer.tsx     # 메인 렌더러 컴포넌트
├── SandboxFrame.tsx         # iframe 샌드박스 래퍼
├── RendererErrorBoundary.tsx # 에러 경계 (Error Boundary)
└── index.ts                 # 렌더러 모듈 export
```

**역할**:
- HTML/CSS/JavaScript를 iframe에서 안전하게 렌더링
- 스크립트 실행 타임아웃 (5초)
- DOMPurify로 XSS 방지
- 에러 핸들링 및 폴백 UI

**보안 아키텍처**:
```
User Code (HTML/CSS/JS)
  ↓ (DOMPurify 새니타이제이션)
  ↓ (srcDoc로 iframe에 주입)
  ↓ (스크립트 타임아웃 모니터링)
  ↓ (에러 캡처 및 폴백)
렌더링 완료 또는 에러 표시
```

---

#### E. 공통 컴포넌트 (Common Components) - 3파일
```
src/components/common/
├── LoadingSpinner.tsx       # 로딩 표시기
├── ErrorFallback.tsx        # 에러 폴백 UI
└── EmptyState.tsx           # 빈 상태 UI (데이터 없음)
```

**역할**:
- 로딩, 에러, 빈 상태 UI 제공
- 사용자 경험 향상

---

#### F. 상태 관리 (State Management / Hooks) - 5파일
```
src/hooks/
├── useGalleryStore.ts       # Zustand 스토어: components, filters, selection
├── useDetailStore.ts        # Zustand 스토어: 상세 모달 상태
├── useUIStore.ts            # Zustand 스토어: 테마, 사용자 설정
├── useComponentRenderer.ts   # 컴포넌트 렌더링 로직 커스텀 훅
├── useSearch.ts             # 검색 로직 커스텀 훅 (디바운싱)
└── index.ts                 # hooks export
```

**주요 Zustand 스토어**:
```typescript
// useGalleryStore
{
  components: ComponentMetadata[],          // 로드된 모든 컴포넌트
  filteredComponents: ComponentMetadata[],  // 필터링된 컴포넌트
  selectedComponentId: string | null,       // 선택한 컴포넌트 ID
  loading: boolean,                         // 로딩 상태
  error: string | null,                     // 에러 메시지
  
  // 액션
  setComponents(components),
  setSelectedComponent(id),
  applyFilters(filters),
  clearError(),
}

// useDetailStore
{
  isOpen: boolean,                          // 모달 열림/닫힘
  selectedComponent: ComponentMetadata | null,
  
  // 액션
  open(component),
  close(),
}
```

---

#### G. 모듈 (Modules / Business Logic) - 3파일
```
src/modules/
├── components-loader.ts     # 컴포넌트 로드/검색/필터링 로직
├── component-validator.ts   # Zod 기반 컴포넌트 검증
└── sandbox-manager.ts       # iframe 샌드박스 관리
```

**주요 기능**:
- `ComponentsLoader.loadComponents()`: Mock 데이터 로드
- `ComponentsLoader.searchComponents(query)`: 검색
- `ComponentsLoader.filterComponents(filters)`: 필터링
- `validateComponentMetadata(data)`: 스키마 검증

---

#### H. 유틸리티 (Utilities) - 5파일
```
src/utils/
├── sanitizer.ts             # DOMPurify를 통한 HTML 새니타이제이션
├── code-formatter.ts        # 코드 포맷팅 및 정렬
├── script-extractor.ts      # HTML에서 스크립트 추출
├── id-generator.ts          # UUID 생성 유틸리티
└── debounce.ts              # 디바운싱 유틸리티 (검색/필터용)
```

---

#### I. 타입 정의 (Types) - 4파일
```
src/types/
├── component.ts             # ComponentMetadata, GalleryItem 등 타입 및 Zod 스키마
├── app-state.ts             # 앱 상태 타입
├── errors.ts                # 에러 타입
└── config.ts                # 설정 타입
```

**핵심 타입**:
```typescript
// ComponentMetadata: 갤러리의 각 아이템
interface ComponentMetadata {
  id: string;                 // UUID
  name: string;               // 컴포넌트 이름
  description: string;        // 설명
  author: string;             // 작성자
  category: ComponentCategory; // 버튼, 폼, 카드, 레이아웃 등
  tags: string[];             // 태그 배열
  html: string;               // HTML 코드
  css: string;                // CSS 코드
  javascript?: string;        // JavaScript 코드 (선택)
  thumbnail: string;          // 썸네일 이미지 URL
  createdAt: string;          // ISO 타임스탬프
  updatedAt?: string;         // 수정 시간
  metadata?: Record<string, unknown>; // 확장 메타데이터
}
```

---

#### J. Mock 데이터 (Mock Data) - 3파일
```
src/mocks/
├── mock-components.ts       # 실제 mock 컴포넌트 데이터 (12개 초기)
├── mock-data.ts             # 추가 mock 데이터
└── mock-errors.ts           # 에러 시나리오 mock
```

**현재 상태**: 12개 데이터 포함
- Gradient Button (버튼)
- Login Form (폼)
- Product Card (카드)
- Two Column Layout (레이아웃)
- Pulse Animation (애니메이션)
- Navbar Menu (네비게이션)
- Confirmation Modal (모달)
- Data Table (테이블)
- Checklist (리스트)
- Toggle Switch (토글)
- Pricing Card (카드)
- Skeleton Loader (애니메이션)

---

#### K. 설정 (Config) - 2파일
```
src/config/
├── app-config.ts            # 앱 설정 (API 엔드포인트, 타임아웃 등)
└── constants.ts             # 상수 (색상, 크기, 경로 등)
```

---

#### L. 루트 파일 (Root Files) - 4파일
```
src/
├── App.tsx                  # 루트 React 컴포넌트
├── App.css                  # 루트 스타일
├── main.tsx                 # 진입점 (React.createRoot)
├── index.css                # 전역 스타일
```

---

#### M. 테스트 (Tests) - 7파일
```
tests/
├── unit/
│   ├── components-loader.test.ts          # 로더 유닛 테스트
│   ├── sanitizer.test.ts                  # 새니타이저 유닛 테스트
│   ├── component-validator.test.ts        # 검증 유닛 테스트
│   └── debounce.test.ts                   # 디바운싱 유닛 테스트
├── integration/
│   ├── gallery-flow.test.tsx              # 갤러리 플로우 통합 테스트
│   ├── detail-modal.test.tsx              # 모달 통합 테스트
│   └── component-renderer.test.tsx        # 렌더러 통합 테스트
└── e2e/
    └── gallery-workflow.test.ts           # 엔드투엔드 테스트
```

---

#### N. 빌드 및 설정 (Build & Config) - 10파일
```
프로젝트 루트/
├── package.json             # npm 의존성
├── package-lock.json        # 의존성 잠금
├── tsconfig.json            # TypeScript 설정
├── vite.config.ts           # Vite 번들러 설정
├── vitest.config.ts         # 테스트 러너 설정
├── .eslintrc.json           # ESLint 규칙
├── .prettierrc.json         # Prettier 포맷팅
├── .gitignore               # Git 무시 파일
├── .github/workflows/*.yml  # CI/CD 워크플로우 (test, lint, build)
└── README.md                # 프로젝트 README
```

---

#### O. 문서 (Documentation) - 3파일
```
프로젝트 루트/
├── CONTRACT_SPECIFICATION.md        # 계약 명세
├── IMPLEMENTATION_SPECIFICATION.md  # 구현 명세
└── DEPLOYMENT_GUIDE.md              # 배포 가이드
```

---

#### P. 퍼블릭 (Public) - 2파일
```
public/
├── index.html               # HTML 진입점
└── vite.svg                 # Vite 로고
```

---

### 1.2 파일 간 의존성 맵

```
index.html
    ↓
    main.tsx (React.createRoot)
    ↓
    App.tsx (StateProvider + GalleryContainer + DetailModal)
    ├─ hooks/ (Zustand 스토어)
    ├─ modules/components-loader.ts (데이터 로드)
    ├─ components/gallery/
    │   ├─ GalleryContainer (데이터 로드, 필터링)
    │   ├─ GalleryGrid (맵핑)
    │   └─ GalleryCard (개별 카드)
    └─ components/detail-modal/
        ├─ DetailModal (모달 래퍼)
        └─ ComponentRenderer (iframe 렌더링)

components/component-renderer/
    ├─ utils/sanitizer.ts (DOMPurify)
    └─ modules/sandbox-manager.ts (iframe 관리)

types/component.ts
    ├─ Zod 스키마 (검증)
    └─ TypeScript 타입 (타입 안정성)

mocks/mock-components.ts
    └─ modules/components-loader.ts (로드)
```

---

## 2. 각 파일의 역할 및 책임

### 2.1 GalleryContainer.tsx (갤러리 핵심)

**책임**:
1. 마운트 시 Mock 컴포넌트 로드
2. useGalleryStore를 통해 전역 상태 관리
3. 검색 및 필터 UI 렌더링
4. GalleryGrid에 데이터 및 핸들러 전달
5. 에러 처리 및 로딩 상태 표시

**데이터 흐름**:
```
useEffect (마운트)
  ├─ setLoading(true)
  ├─ loadComponents() 호출
  ├─ useGalleryStore.setComponents() 호출
  ├─ setLoading(false)
  └─ 에러 발생 시: setError()

렌더링 순서:
1. 로딩 상태: <LoadingSpinner />
2. 에러 상태: <ErrorFallback error={error} />
3. 정상: <SearchInput /> + <FilterBar /> + <GalleryGrid />
```

**props 및 상태**:
```typescript
interface GalleryContainerProps {
  onComponentClick?: (component: ComponentMetadata) => void;
  onError?: (error: AppError) => void;
}

// 내부 상태 (useGalleryStore)
const { components, filteredComponents, loading, error, setComponents } = useGalleryStore();
```

---

### 2.2 GalleryGrid.tsx (그리드 렌더링)

**책임**:
1. 반응형 그리드 레이아웃 (CSS Grid 또는 Flexbox)
2. components 배열을 GalleryCard로 맵핑
3. 로딩/빈 상태 처리
4. 클릭 이벤트 전파

**구현 패턴**:
```typescript
export function GalleryGrid({ components, onComponentClick }: Props) {
  if (loading) return <LoadingSpinner />;
  if (components.length === 0) return <EmptyState />;
  
  return (
    <div className="gallery-grid">
      {components.map(comp => (
        <GalleryCard
          key={comp.id}
          component={comp}
          onClick={() => onComponentClick(comp)}
        />
      ))}
    </div>
  );
}
```

**반응형 CSS**:
```css
.gallery-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 24px;
  padding: 24px;
}

@media (max-width: 1024px) {
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
}

@media (max-width: 640px) {
  grid-template-columns: 1fr;
}
```

---

### 2.3 GalleryCard.tsx (개별 카드)

**책임**:
1. 썸네일 이미지 표시
2. 컴포넌트 메타데이터 (이름, 설명, 작성자) 표시
3. 태그 배지 표시
4. 호버 효과
5. 클릭 이벤트 발생

**렌더링 구조**:
```tsx
<div className="gallery-card" onClick={onClick}>
  <div className="card-image">
    <img src={thumbnail} alt={name} />
    <span className="card-badge">{category}</span>
  </div>
  <div className="card-content">
    <h3 className="card-title">{name}</h3>
    <p className="card-description">{description}</p>
    <div className="card-meta">
      <span className="author">{author}</span>
      <div className="tags">
        {tags.map(tag => <span key={tag} className="tag">{tag}</span>)}
      </div>
    </div>
  </div>
</div>
```

---

### 2.4 ComponentRenderer.tsx (렌더 엔진)

**책임**:
1. HTML/CSS/JS를 안전하게 렌더링
2. DOMPurify로 XSS 방지
3. iframe srcDoc로 DOM 격리
4. 스크립트 타임아웃 (5초) 모니터링
5. 에러 캡처 및 폴백 UI

**핵심 알고리즘**:
```typescript
const generateSandboxContent = (html: string, css: string, js?: string) => {
  const sanitized = sanitizeHTML(html);
  const wrappedCSS = `<style>${css}</style>`;
  const scriptTag = js ? `<script>${js}</script>` : '';
  
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        ${wrappedCSS}
      </head>
      <body>
        ${sanitized}
        ${scriptTag}
      </body>
    </html>
  `;
};
```

**iframe 어트리뷰트**:
```jsx
<iframe
  sandbox="allow-scripts allow-forms allow-modals allow-popups"
  srcDoc={generateSandboxContent(html, css, javascript)}
  title={`Preview of ${name}`}
  style={{ width: '100%', height: '100%', border: 'none' }}
/>
```

**보안 정책**:
- `allow-scripts`: JavaScript 실행 허용
- `allow-forms`: 폼 제출 허용
- `allow-modals`: alert, confirm 허용
- `allow-popups`: window.open 허용
- ❌ `allow-same-origin`: 부모 DOM 접근 차단
- ❌ `allow-top-navigation`: 페이지 네비게이션 차단

---

### 2.5 ComponentsLoader.ts (데이터 로드 및 관리)

**책임**:
1. Mock 데이터 로드 (처음만)
2. 컴포넌트 검색, 필터링, 정렬
3. 캐싱 관리
4. Zod 스키마 검증

**주요 메서드**:
```typescript
// 전체 로드 (캐싱 포함)
async loadComponents(): Promise<ComponentMetadata[]>

// ID로 단일 조회
getComponentById(id: string): ComponentMetadata | null

// 검색 (이름, 설명, 태그, 카테고리, 작성자)
searchComponents(query: string): ComponentMetadata[]

// 필터링 (카테고리, 태그, 타입, 작성자, 별점)
filterComponents(filters: FilterCriteria): ComponentMetadata[]

// 정렬 (필드별, asc/desc)
sortComponents(
  components,
  sortBy: 'name' | 'createdAt' | 'author',
  order: 'asc' | 'desc'
): ComponentMetadata[]

// 페이지네이션
paginateComponents(
  components,
  page: number,
  pageSize: number
): PaginatedResult<ComponentMetadata>

// 메타정보 조회
getAllTags(): string[]
getAllCategories(): string[]
getAllAuthors(): string[]
getTotalCount(): number
```

---

### 2.6 useGalleryStore.ts (상태 관리)

**Zustand 스토어 구조**:
```typescript
interface GalleryState {
  // 상태
  components: ComponentMetadata[];
  filteredComponents: ComponentMetadata[];
  selectedComponentId: string | null;
  filters: {
    categories: string[];
    tags: string[];
    author?: string;
    searchQuery?: string;
  };
  loading: boolean;
  error: string | null;
  
  // 액션
  setComponents: (components: ComponentMetadata[]) => void;
  setSelectedComponent: (id: string | null) => void;
  setFilters: (filters: FiltersType) => void;
  applySearch: (query: string) => void;
  applyFilters: (filters: FiltersType) => void;
  clearError: () => void;
  setLoading: (loading: boolean) => void;
}
```

**구독(Subscribe) 패턴**:
```typescript
// 컴포넌트에서 사용
const { components, filteredComponents, loading } = useGalleryStore();

// 변경 시에만 리렌더링 (세분화된 구독)
const components = useGalleryStore(state => state.components);
const filteredComponents = useGalleryStore(state => state.filteredComponents);
```

---

## 3. 함수 목록 및 시그니처

### 3.1 Mock 데이터 생성 함수

#### 함수 1: generateMockComponent()
```typescript
/**
 * 단일 Mock 컴포넌트 생성 함수
 * @param index - 아이템 인덱스 (ID 생성용)
 * @param options - 컴포넌트 옵션
 * @returns ComponentMetadata 객체
 */
function generateMockComponent(
  index: number,
  options?: {
    category?: ComponentCategory;
    complexity?: 'simple' | 'medium' | 'complex';
  }
): ComponentMetadata {
  const id = `550e8400-e29b-41d4-a716-${String(440000 + index).padStart(6, '0')}`;
  
  // 카테고리별로 다른 템플릿 적용
  const category = options?.category || CATEGORIES[index % CATEGORIES.length];
  const template = getTemplate(category, options?.complexity || 'simple');
  
  return {
    id,
    name: template.name,
    description: template.description,
    author: MOCK_AUTHORS[index % MOCK_AUTHORS.length],
    category,
    tags: template.tags,
    html: template.html,
    css: template.css,
    javascript: template.javascript,
    thumbnail: THUMBNAIL_PLACEHOLDER,
    createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
    metadata: { complexity: options?.complexity || 'simple' },
  };
}
```

#### 함수 2: generateMockGallery()
```typescript
/**
 * Mock 갤러리 데이터 생성 함수
 * @param count - 생성할 컴포넌트 개수 (기본값: 100)
 * @param options - 생성 옵션
 * @returns ComponentMetadata[] 배열
 */
function generateMockGallery(
  count: number = 100,
  options?: {
    distribution?: 'balanced' | 'random';
    complexity?: ('simple' | 'medium' | 'complex')[];
  }
): ComponentMetadata[] {
  const components: ComponentMetadata[] = [];
  const categories = ['button', 'form', 'card', 'layout', 'animation', 'navigation', 'modal', 'table', 'list', 'other'];
  
  for (let i = 0; i < count; i++) {
    let category: ComponentCategory;
    
    if (options?.distribution === 'balanced') {
      // 각 카테고리에 균등 배분
      category = categories[i % categories.length] as ComponentCategory;
    } else {
      // 랜덤 분배
      category = categories[Math.floor(Math.random() * categories.length)] as ComponentCategory;
    }
    
    const complexity = options?.complexity
      ? options.complexity[i % options.complexity.length]
      : Math.random() > 0.6 ? 'complex' : Math.random() > 0.3 ? 'medium' : 'simple';
    
    components.push(generateMockComponent(i, { category, complexity }));
  }
  
  return components;
}
```

#### 함수 3: getMockComponents()
```typescript
/**
 * Mock 컴포넌트 데이터 반환 함수
 * @returns ComponentMetadata[] (사전 정의된 또는 생성된 데이터)
 */
function getMockComponents(): ComponentMetadata[] {
  // 옵션 1: 사전 정의된 데이터 반환
  return MOCK_COMPONENTS;
  
  // 옵션 2: 동적 생성 (필요시)
  // return generateMockGallery(100, { distribution: 'balanced' });
}
```

---

### 3.2 갤러리 로드 함수

#### 함수 4: loadComponents()
```typescript
/**
 * 전체 컴포넌트 로드
 * @returns Promise<ComponentMetadata[]>
 * 
 * 흐름:
 * 1. localStorage 캐시 확인
 * 2. 캐시가 없으면 mock 데이터 로드
 * 3. Zod 스키마로 검증
 * 4. localStorage에 캐시 저장 (1시간 TTL)
 * 5. 반환
 */
async function loadComponents(): Promise<ComponentMetadata[]> {
  // 1. 캐시 확인
  const cached = localStorage.getItem('components_cache');
  if (cached) {
    try {
      const components = JSON.parse(cached) as ComponentMetadata[];
      console.log(`[Cache] 캐시에서 ${components.length}개 컴포넌트 로드`);
      return components;
    } catch (e) {
      console.warn('[Cache] 캐시 파싱 실패, 새로 로드');
    }
  }
  
  // 2. Mock 데이터 로드
  const components = getMockComponents();
  
  // 3. 검증
  const validated = components.filter(comp => {
    const result = validateComponentMetadata(comp);
    if (!result.isValid) {
      console.warn(`[Validation] ${comp.name} 검증 실패:`, result.errors);
    }
    return result.isValid;
  });
  
  // 4. 캐시 저장
  try {
    const cacheData = {
      data: validated,
      timestamp: Date.now(),
      ttl: 3600000, // 1시간
    };
    localStorage.setItem('components_cache', JSON.stringify(validated));
  } catch (e) {
    console.warn('[Cache] localStorage에 저장 실패 (용량 초과?)');
  }
  
  console.log(`[ComponentsLoader] ${validated.length}개 컴포넌트 로드 완료`);
  return validated;
}
```

#### 함수 5: loadComponentById()
```typescript
/**
 * ID로 단일 컴포넌트 로드
 * @param id - Component ID (UUID)
 * @returns ComponentMetadata | null
 */
function loadComponentById(id: string): ComponentMetadata | null {
  return ComponentsLoader.getComponentById(id);
}
```

---

### 3.3 갤러리 필터링 함수

#### 함수 6: filterComponentsByTags()
```typescript
/**
 * 태그로 필터링
 * @param components - 대상 컴포넌트 배열
 * @param tags - 필터할 태그 배열
 * @param logic - 'and' (모든 태그) 또는 'or' (하나의 태그)
 * @returns 필터링된 컴포넌트 배열
 */
function filterComponentsByTags(
  components: ComponentMetadata[],
  tags: string[],
  logic: 'and' | 'or' = 'or'
): ComponentMetadata[] {
  if (tags.length === 0) return components;
  
  if (logic === 'and') {
    // 모든 태그를 포함하는 컴포넌트만
    return components.filter(comp =>
      tags.every(tag => comp.tags.includes(tag))
    );
  } else {
    // 하나 이상의 태그를 포함하는 컴포넌트
    return components.filter(comp =>
      tags.some(tag => comp.tags.includes(tag))
    );
  }
}
```

#### 함수 7: filterComponentsByCategory()
```typescript
/**
 * 카테고리로 필터링
 * @param components - 대상 컴포넌트 배열
 * @param categories - 필터할 카테고리 배열
 * @returns 필터링된 컴포넌트 배열
 */
function filterComponentsByCategory(
  components: ComponentMetadata[],
  categories: string[]
): ComponentMetadata[] {
  if (categories.length === 0) return components;
  return components.filter(comp => categories.includes(comp.category));
}
```

---

### 3.4 갤러리 검색 함수

#### 함수 8: searchComponents()
```typescript
/**
 * 컴포넌트 검색
 * @param query - 검색 쿼리 문자열
 * @param components - 대상 컴포넌트 배열
 * @returns 매칭되는 컴포넌트 배열
 * 
 * 검색 대상: 이름, 설명, 태그, 카테고리, 작성자
 */
function searchComponents(
  query: string,
  components: ComponentMetadata[]
): ComponentMetadata[] {
  if (!query || query.trim().length === 0) {
    return components;
  }
  
  const lowerQuery = query.toLowerCase();
  
  return components.filter(comp => {
    // 다양한 필드에서 검색
    return (
      comp.name.toLowerCase().includes(lowerQuery) ||
      comp.description.toLowerCase().includes(lowerQuery) ||
      comp.tags.some(tag => tag.toLowerCase().includes(lowerQuery)) ||
      comp.category.toLowerCase().includes(lowerQuery) ||
      comp.author.toLowerCase().includes(lowerQuery)
    );
  });
}
```

---

### 3.5 갤러리 정렬 함수

#### 함수 9: sortComponents()
```typescript
/**
 * 컴포넌트 정렬
 * @param components - 대상 컴포넌트 배열
 * @param sortBy - 정렬 필드 ('name' | 'createdAt' | 'author')
 * @param order - 정렬 순서 ('asc' | 'desc')
 * @returns 정렬된 컴포넌트 배열
 */
function sortComponents(
  components: ComponentMetadata[],
  sortBy: 'name' | 'createdAt' | 'author' = 'createdAt',
  order: 'asc' | 'desc' = 'desc'
): ComponentMetadata[] {
  const sorted = [...components].sort((a, b) => {
    let aValue, bValue;
    
    if (sortBy === 'name') {
      aValue = a.name.toLowerCase();
      bValue = b.name.toLowerCase();
      return order === 'asc'
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    } else if (sortBy === 'createdAt') {
      aValue = new Date(a.createdAt).getTime();
      bValue = new Date(b.createdAt).getTime();
      return order === 'asc' ? aValue - bValue : bValue - aValue;
    } else if (sortBy === 'author') {
      aValue = a.author.toLowerCase();
      bValue = b.author.toLowerCase();
      return order === 'asc'
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }
    
    return 0;
  });
  
  return sorted;
}
```

---

### 3.6 기타 필수 함수

#### 함수 10: sanitizeHTML()
```typescript
/**
 * HTML 새니타이제이션 (XSS 방지)
 * @param html - 원본 HTML 문자열
 * @returns 새니타이즈된 HTML
 */
function sanitizeHTML(html: string): string {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      'b', 'i', 'em', 'strong', 'span', 'div', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'button', 'input', 'form', 'label', 'select', 'textarea', 'img', 'a', 'ul', 'ol', 'li',
      'table', 'thead', 'tbody', 'tr', 'th', 'td', 'video', 'audio', 'canvas',
    ],
    ALLOWED_ATTR: [
      'class', 'id', 'style', 'src', 'alt', 'href', 'type', 'name', 'value', 'placeholder',
      'disabled', 'readonly', 'checked', 'selected', 'data-*', 'aria-*',
    ],
  });
}
```

#### 함수 11: debounceSearch()
```typescript
/**
 * 디바운싱된 검색 함수
 * @param query - 검색 쿼리
 * @param components - 컴포넌트 배열
 * @param delay - 디바운스 지연 (기본값: 300ms)
 * @returns 디바운싱된 검색 결과
 */
function debounceSearch(
  query: string,
  components: ComponentMetadata[],
  delay: number = 300
): Promise<ComponentMetadata[]> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      const results = searchComponents(query, components);
      resolve(results);
    }, delay);
    
    return () => clearTimeout(timer);
  });
}
```

---

## 4. Mock 데이터 생성 패턴

### 4.1 패턴 1: 반복문 (Loop) 패턴

**장점**: 간단하고 직관적
**단점**: 템플릿 수정 어려움

```typescript
const mockComponents: ComponentMetadata[] = [];

for (let i = 0; i < 100; i++) {
  mockComponents.push({
    id: `550e8400-e29b-41d4-a716-${String(440000 + i).padStart(6, '0')}`,
    name: `Component ${i + 1}`,
    description: `This is component number ${i + 1}`,
    author: MOCK_AUTHORS[i % MOCK_AUTHORS.length],
    category: CATEGORIES[i % CATEGORIES.length],
    tags: [MOCK_TAGS[i % MOCK_TAGS.length]],
    html: `<div class="component">Component ${i + 1}</div>`,
    css: `.component { padding: 20px; }`,
    createdAt: new Date().toISOString(),
    thumbnail: THUMBNAIL_PLACEHOLDER,
  });
}
```

---

### 4.2 패턴 2: 제너레이터 함수 (Generator) 패턴

**장점**: 메모리 효율적, 시간차 생성
**단점**: 복잡한 로직

```typescript
function* generateMockComponents(count: number) {
  for (let i = 0; i < count; i++) {
    yield {
      id: `550e8400-e29b-41d4-a716-${String(440000 + i).padStart(6, '0')}`,
      name: generateComponentName(i),
      description: generateDescription(i),
      author: MOCK_AUTHORS[i % MOCK_AUTHORS.length],
      category: CATEGORIES[i % CATEGORIES.length],
      tags: generateTags(i),
      html: generateHTML(CATEGORIES[i % CATEGORIES.length]),
      css: generateCSS(CATEGORIES[i % CATEGORIES.length]),
      createdAt: new Date().toISOString(),
      thumbnail: THUMBNAIL_PLACEHOLDER,
    };
  }
}

// 사용
const components = Array.from(generateMockComponents(100));
```

---

### 4.3 패턴 3: 팩토리 패턴 (Factory) - 추천

**장점**: 유연하고 확장 가능, 가장 실용적
**단점**: 초기 설정 필요

```typescript
class MockComponentFactory {
  private categories = ['button', 'form', 'card', 'layout', 'animation'];
  private templates: Record<string, MockTemplate> = {
    button: { name: 'Button', templateHtml: '<button>Click</button>', templateCss: '...' },
    form: { name: 'Form', templateHtml: '<form>...</form>', templateCss: '...' },
    // ... 더 많은 템플릿
  };
  
  create(index: number, category?: string): ComponentMetadata {
    const cat = category || this.categories[index % this.categories.length];
    const template = this.templates[cat];
    
    return {
      id: this.generateId(index),
      name: `${template.name} ${index + 1}`,
      description: this.generateDescription(cat, index),
      author: MOCK_AUTHORS[index % MOCK_AUTHORS.length],
      category: cat as ComponentCategory,
      tags: this.generateTags(cat),
      html: template.templateHtml,
      css: template.templateCss,
      javascript: template.templateJs,
      createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
      thumbnail: THUMBNAIL_PLACEHOLDER,
    };
  }
  
  createBatch(count: number): ComponentMetadata[] {
    const components: ComponentMetadata[] = [];
    for (let i = 0; i < count; i++) {
      components.push(this.create(i));
    }
    return components;
  }
  
  private generateId(index: number): string {
    return `550e8400-e29b-41d4-a716-${String(440000 + index).padStart(6, '0')}`;
  }
  
  private generateDescription(category: string, index: number): string {
    const descriptions: Record<string, string> = {
      button: `Modern interactive button component #${index}`,
      form: `User-friendly form component #${index}`,
      card: `Beautiful card layout component #${index}`,
      layout: `Responsive grid layout #${index}`,
      animation: `Smooth animation effect #${index}`,
    };
    return descriptions[category] || `Component #${index}`;
  }
  
  private generateTags(category: string): string[] {
    const tags: Record<string, string[]> = {
      button: ['interactive', 'css', 'button'],
      form: ['form', 'input', 'validation'],
      card: ['card', 'ecommerce', 'layout'],
      layout: ['layout', 'responsive', 'flexbox'],
      animation: ['animation', 'css', 'modern'],
    };
    return tags[category] || ['component'];
  }
}

// 사용
const factory = new MockComponentFactory();
const components = factory.createBatch(100);
```

---

## 5. 100개 아이템 하드코딩 전략

### 5.1 목표
- 100개 고유 컴포넌트 생성
- 10개 카테고리에 균등 배분 (각 10개)
- 간단/중간/복잡 난이도 혼합
- 실제 구동 시 성능 최적화

### 5.2 구조화된 생성 방식

#### Step 1: 템플릿 정의
```typescript
const COMPONENT_TEMPLATES: Record<string, ComponentTemplate> = {
  'button': {
    html: '<button class="btn">Click</button>',
    css: '.btn { padding: 10px; border-radius: 4px; }',
    js: 'console.log("Button clicked");',
  },
  'form': {
    html: '<form><input type="text" /></form>',
    css: 'input { padding: 8px; border: 1px solid #ccc; }',
    js: 'console.log("Form submitted");',
  },
  // ... 10개 카테고리
};
```

#### Step 2: 변형 생성
```typescript
const COMPONENT_VARIANTS: Record<string, string[]> = {
  'button': ['gradient', 'outline', 'rounded', 'large', 'small', 'disabled', 'loading', 'icon', 'text', 'ghost'],
  'form': ['login', 'signup', 'contact', 'search', 'filter', 'profile', 'settings', 'feedback', 'payment', 'newsletter'],
  // ... 각 카테고리별 10개 변형
};
```

#### Step 3: 생성 함수
```typescript
function generateComponents100(): ComponentMetadata[] {
  const components: ComponentMetadata[] = [];
  const categories = Object.keys(COMPONENT_TEMPLATES);
  const componentsPerCategory = 10;
  
  let idCounter = 1;
  
  for (const category of categories) {
    const variants = COMPONENT_VARIANTS[category] || [];
    
    for (let i = 0; i < componentsPerCategory; i++) {
      const variant = variants[i] || `Variant ${i + 1}`;
      const template = COMPONENT_TEMPLATES[category];
      
      const component: ComponentMetadata = {
        id: `550e8400-e29b-41d4-a716-${String(440000 + idCounter).padStart(6, '0')}`,
        name: `${capitalizeFirst(category)} - ${capitalizeFirst(variant)}`,
        description: `${capitalizeFirst(variant)} variation of ${category} component`,
        author: MOCK_AUTHORS[idCounter % MOCK_AUTHORS.length],
        category: category as ComponentCategory,
        tags: [category, variant.toLowerCase(), ...getRandomTags(2)],
        html: customizeTemplate(template.html, category, variant),
        css: customizeTemplate(template.css, category, variant),
        javascript: template.js,
        thumbnail: THUMBNAIL_PLACEHOLDER,
        createdAt: generateRandomDate(),
        metadata: {
          variant,
          complexity: getComplexity(category, i),
        },
      };
      
      components.push(component);
      idCounter++;
    }
  }
  
  return components;
}
```

---

### 5.3 난이도 분배 전략

```typescript
function getComplexity(
  category: string,
  index: number
): 'simple' | 'medium' | 'complex' {
  // 처음 3개: simple
  if (index < 3) return 'simple';
  // 다음 4개: medium
  if (index < 7) return 'medium';
  // 마지막 3개: complex
  return 'complex';
}
```

**난이도별 특성**:
- **Simple** (30개): 기본 HTML/CSS, 인라인 스타일, JavaScript 없음
- **Medium** (40개): 고급 CSS (Flexbox, Grid), 간단한 JavaScript
- **Complex** (30개): 애니메이션, 고급 JavaScript, 모듈식 구조

---

### 5.4 데이터 다양성 유지

```typescript
// 다양한 작성자
const MOCK_AUTHORS = [
  'Sarah Chen', 'Mike Johnson', 'Emma Davis', 'Alex Rivera',
  'Taylor Kim', 'Jordan Lee', 'Casey Morgan', 'Riley Patel',
  'Jamie Chen', 'Morgan Blake', 'Alex Park', 'Sam Wilson',
  'Chris Anderson', 'Dana Moore', 'Evan Smith', 'Fiona Williams',
];

// 다양한 태그
const MOCK_TAGS = [
  'css', 'javascript', 'responsive', 'accessible', 'modern',
  'interactive', 'animation', 'hover', 'gradient', 'shadow',
  'form', 'button', 'card', 'layout', 'navigation',
  'modal', 'table', 'list', 'toggle', 'dropdown',
];

// 타임스탬프 랜덤화
function generateRandomDate(): string {
  const start = new Date(2024, 0, 1);
  const end = new Date();
  return new Date(
    start.getTime() + Math.random() * (end.getTime() - start.getTime())
  ).toISOString();
}
```

---

## 6. 초기화 흐름 상세

### 6.1 전체 초기화 시퀀스

```
┌─────────────────────────────────────────────────────────┐
│ 1. 브라우저 로드 (Browser Load)                         │
│    ↓                                                     │
│    index.html 파싱                                      │
│    ↓                                                     │
│    <script src="/src/main.tsx"></script>                │
└─────────────────────────────────────────────────────────┘
         ↓
┌─────────────────────────────────────────────────────────┐
│ 2. React 초기화 (React Initialization)                 │
│    ↓                                                     │
│    main.tsx 실행                                        │
│    ↓                                                     │
│    createRoot(document.getElementById('root')).render() │
│    ↓                                                     │
│    App.tsx 렌더링                                       │
└─────────────────────────────────────────────────────────┘
         ↓
┌─────────────────────────────────────────────────────────┐
│ 3. Zustand 스토어 초기화 (Store Initialization)        │
│    ↓                                                     │
│    useGalleryStore() 호출 (초기 상태)                   │
│    {                                                     │
│      components: [],                                    │
│      filteredComponents: [],                            │
│      loading: false,                                    │
│      error: null,                                       │
│      ...                                                │
│    }                                                     │
│    ↓                                                     │
│    useDetailStore() 호출                                │
│    useUIStore() 호출                                    │
└─────────────────────────────────────────────────────────┘
         ↓
┌─────────────────────────────────────────────────────────┐
│ 4. GalleryContainer 마운트 (Mount)                      │
│    ↓                                                     │
│    useEffect(() => { ... }, []) 실행                    │
│    ↓                                                     │
│    setLoading(true)                                     │
│    ↓                                                     │
│    loadComponents() 호출 시작                           │
└─────────────────────────────────────────────────────────┘
         ↓
┌─────────────────────────────────────────────────────────┐
│ 5. 데이터 로드 (Data Loading)                           │
│    ↓                                                     │
│    a) localStorage 캐시 확인                            │
│       ├─ 있으면: 캐시된 데이터 반환                    │
│       └─ 없으면: (b)로 진행                             │
│    ↓                                                     │
│    b) mock-components.ts 로드                           │
│       └─ mockComponents 배열 (12개 초기)                │
│    ↓                                                     │
│    c) Zod 스키마로 검증                                 │
│       ├─ 유효: 통과                                     │
│       └─ 무효: 경고 + 필터링                            │
│    ↓                                                     │
│    d) localStorage에 캐시 저장                          │
│       └─ TTL: 1시간                                     │
│    ↓                                                     │
│    e) 로드된 데이터 반환                                │
└─────────────────────────────────────────────────────────┘
         ↓
┌─────────────────────────────────────────────────────────┐
│ 6. 상태 업데이트 (State Update)                         │
│    ↓                                                     │
│    useGalleryStore.setComponents(loadedComponents)      │
│    ↓                                                     │
│    Zustand에서 모든 구독자에게 알림                    │
│    (변경된 부분만 리렌더링)                             │
└─────────────────────────────────────────────────────────┘
         ↓
┌─────────────────────────────────────────────────────────┐
│ 7. UI 렌더링 (Render)                                   │
│    ↓                                                     │
│    setLoading(false)                                    │
│    ↓                                                     │
│    GalleryContainer 리렌더링                            │
│    ↓                                                     │
│    {loading ? <LoadingSpinner /> : (                    │
│      <>                                                 │
│        <SearchInput />                                  │
│        <FilterBar />                                    │
│        <GalleryGrid components={filteredComponents} /> │
│      </>                                                │
│    )}                                                   │
│    ↓                                                     │
│    GalleryGrid 맵핑 및 렌더링                           │
│    ↓                                                     │
│    {filteredComponents.map(comp => (                    │
│      <GalleryCard key={comp.id} component={comp} />    │
│    ))}                                                  │
└─────────────────────────────────────────────────────────┘
         ↓
┌─────────────────────────────────────────────────────────┐
│ 8. 사용자 상호작용 (User Interaction)                   │
│    ↓                                                     │
│    a) 검색: SearchInput → debounceSearch() → 필터링    │
│    b) 필터: FilterBar → applyFilters() → 필터링        │
│    c) 클릭: GalleryCard → onClick → DetailModal 오픈   │
└─────────────────────────────────────────────────────────┘
```

---

### 6.2 상세 타임라인

| 시간(ms) | 이벤트 | 상태 변화 |
|---------|-------|----------|
| 0 | HTML 파싱 시작 | - |
| 50 | React 초기화 | createRoot 호출 |
| 100 | App.tsx 렌더링 | components = [] |
| 110 | GalleryContainer 마운트 | useEffect 실행 |
| 120 | loadComponents() 호출 | loading = true |
| 130 | localStorage 캐시 확인 | 캐시 미스 (처음 방문) |
| 140 | Mock 데이터 로드 | 12개 데이터 로드 |
| 150 | Zod 검증 | 모두 유효 |
| 160 | localStorage 캐시 저장 | 캐시 성공 |
| 170 | setComponents() 호출 | Zustand 상태 업데이트 |
| 180 | loading = false | UI 리렌더링 |
| 200-300 | GalleryGrid 렌더링 | 12개 카드 표시 |
| 300 | 렌더링 완료 | 사용자가 상호작용 가능 |

---

## 7. 구동 방법 Step-by-Step

### 7.1 사전 설정 (Prerequisites)

**필수 요구사항**:
- Node.js 18+ 설치
- npm 또는 yarn 설치
- 터미널 접근

---

### 7.2 Step 1: 프로젝트 설정

```bash
# 1. 프로젝트 디렉토리로 이동
cd re-interface-gallery

# 2. 의존성 확인
npm list

# 예상 출력:
# - react@18.x.x
# - zustand@4.x.x
# - vite@5.x.x
# - tailwindcss@3.x.x (optional)
# - prismjs@1.x.x
# - dompurify@3.x.x
```

---

### 7.3 Step 2: 개발 서버 시작

```bash
# Vite 개발 서버 시작 (Hot Module Reload 지원)
npm run dev

# 예상 출력:
# VITE v5.x.x ready in XXX ms
# ➜  Local:   http://localhost:5173/
# ➜  Network: http://192.168.x.x:5173/
```

---

### 7.4 Step 3: 브라우저에서 확인

```
1. http://localhost:5173 열기

2. 콘솔 로그 확인 (F12 → Console 탭)
   ✓ [ComponentsLoader] Successfully loaded 12 components
   ✓ [Cache] 캐시에 저장됨

3. UI 확인
   ✓ 로딩 표시기 표시 (1-2초)
   ✓ 로딩 완료 후 12개 카드 표시
```

---

### 7.5 Step 4: 갤러리 상호작용

```
1. 검색 테스트
   - SearchInput에 "button" 입력
   - 디바운스 후 (300ms) 자동 필터링
   - 버튼 카테고리 카드만 표시

2. 필터링 테스트
   - FilterBar에서 태그 선택
   - 선택한 태그를 포함한 카드만 표시

3. 상세 보기 테스트
   - 임의의 카드 클릭
   - DetailModal 오픈
   - 3가지 탭 확인:
     ✓ Preview (iframe 렌더링)
     ✓ Code (HTML/CSS/JS)
     ✓ Metadata (작성자, 태그 등)
```

---

### 7.6 Step 5: 데이터 확인

```javascript
// 브라우저 콘솔에서 실행:

// 1. Zustand 스토어 확인
import { useGalleryStore } from './src/hooks/useGalleryStore';
const store = useGalleryStore.getState();
console.log('Components:', store.components);
console.log('Total:', store.components.length);

// 2. 특정 컴포넌트 조회
const firstComponent = store.components[0];
console.log('First component:', firstComponent);

// 3. 필터링 테스트
const filtered = store.getFilteredComponents();
console.log('Filtered:', filtered);
```

---

### 7.7 Step 6: 100개 데이터 생성 테스트

```javascript
// mock-components.ts 수정 후:
// generateMockGallery(100) 호출

// 확인:
// 1. 콘솔에서 로드된 개수 확인
// 2. 네트워크 탭에서 데이터 크기 확인
// 3. 성능: 100개 렌더링 시간 측정
//    목표: < 1초 (가상화 미적용)
```

---

### 7.8 Step 7: 빌드 및 배포

```bash
# 프로덕션 빌드
npm run build

# 예상 출력:
# dist/
# ├── index.html
# ├── assets/
# │   ├── index-xxxxx.js
# │   └── index-xxxxx.css
# └── vite.svg

# 빌드 크기 확인
ls -lh dist/assets/

# 로컬 프리뷰
npm run preview
```

---

### 7.9 Step 8: 테스트 실행

```bash
# 유닛 테스트
npm run test

# 특정 테스트만
npm run test -- components-loader.test.ts

# 카버리지 리포트
npm run test -- --coverage
```

---

### 7.10 Step 9: 린팅 및 포맷팅

```bash
# ESLint 체크
npm run lint

# 문제 자동 수정
npm run lint -- --fix

# Prettier 포맷팅
npm run format

# 타입 체크
npm run typecheck
```

---

## 8. 함수 구현 코드 스니펫

### 스니펫 1: GalleryContainer 초기화

```typescript
import { useEffect } from 'react';
import { useGalleryStore } from '../hooks/useGalleryStore';
import { ComponentsLoader } from '../modules/components-loader';
import { GalleryGrid } from './GalleryGrid';
import { SearchInput } from './SearchInput';
import { FilterBar } from './FilterBar';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorFallback } from '../components/common/ErrorFallback';

export function GalleryContainer() {
  const {
    components,
    filteredComponents,
    loading,
    error,
    setComponents,
    setLoading,
    setError,
  } = useGalleryStore();

  useEffect(() => {
    const loadComponents = async () => {
      try {
        setLoading(true);
        const data = await ComponentsLoader.loadComponents();
        setComponents(data);
        console.log(`[GalleryContainer] Loaded ${data.length} components`);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load components';
        setError(message);
        console.error('[GalleryContainer] Error:', message);
      } finally {
        setLoading(false);
      }
    };

    loadComponents();
  }, [setComponents, setLoading, setError]);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <ErrorFallback message={error} />;
  }

  return (
    <div className="gallery-container">
      <div className="gallery-header">
        <h1>Component Gallery</h1>
        <p>{filteredComponents.length} components available</p>
      </div>
      <div className="gallery-controls">
        <SearchInput />
        <FilterBar availableTags={getAllTags(components)} />
      </div>
      <GalleryGrid components={filteredComponents} />
    </div>
  );
}
```

---

### 스니펫 2: Zustand 스토어 (useGalleryStore)

```typescript
import { create } from 'zustand';
import type { ComponentMetadata, FilterCriteria } from '../types/component';

interface GalleryState {
  components: ComponentMetadata[];
  filteredComponents: ComponentMetadata[];
  selectedComponentId: string | null;
  filters: {
    categories: string[];
    tags: string[];
    searchQuery: string;
  };
  loading: boolean;
  error: string | null;

  // Actions
  setComponents: (components: ComponentMetadata[]) => void;
  setSelectedComponent: (id: string | null) => void;
  setFilters: (filters: Partial<GalleryState['filters']>) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  applyFilters: () => void;
}

export const useGalleryStore = create<GalleryState>((set, get) => ({
  components: [],
  filteredComponents: [],
  selectedComponentId: null,
  filters: { categories: [], tags: [], searchQuery: '' },
  loading: false,
  error: null,

  setComponents: (components) => {
    set({ components, filteredComponents: components });
  },

  setSelectedComponent: (id) => {
    set({ selectedComponentId: id });
  },

  setFilters: (filters) => {
    set((state) => ({
      filters: { ...state.filters, ...filters },
    }));
    get().applyFilters();
  },

  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),

  applyFilters: () => {
    set((state) => {
      let filtered = state.components;

      // 카테고리 필터
      if (state.filters.categories.length > 0) {
        filtered = filtered.filter((c) =>
          state.filters.categories.includes(c.category)
        );
      }

      // 태그 필터
      if (state.filters.tags.length > 0) {
        filtered = filtered.filter((c) =>
          state.filters.tags.some((tag) => c.tags.includes(tag))
        );
      }

      // 검색 필터
      if (state.filters.searchQuery) {
        const q = state.filters.searchQuery.toLowerCase();
        filtered = filtered.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.description.toLowerCase().includes(q) ||
            c.tags.some((t) => t.toLowerCase().includes(q))
        );
      }

      return { filteredComponents: filtered };
    });
  },
}));
```

---

### 스니펫 3: ComponentRenderer (iframe 렌더링)

```typescript
import { useEffect, useRef, useState } from 'react';
import DOMPurify from 'dompurify';

interface ComponentRendererProps {
  html: string;
  css: string;
  javascript?: string;
  timeout?: number;
  onError?: (error: string) => void;
}

export function ComponentRenderer({
  html,
  css,
  javascript,
  timeout = 5000,
  onError,
}: ComponentRendererProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!iframeRef.current) return;

    try {
      // 1. HTML 새니타이제이션
      const sanitized = DOMPurify.sanitize(html);

      // 2. Sandbox 콘텐츠 생성
      const content = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1">
            <style>${css}</style>
          </head>
          <body>
            ${sanitized}
            ${javascript ? `<script>${javascript}</script>` : ''}
          </body>
        </html>
      `;

      // 3. iframe에 주입
      const iframe = iframeRef.current;
      iframe.srcDoc = content;

      // 4. 타임아웃 모니터링 (JavaScript 무한 루프 방지)
      if (javascript) {
        const timer = setTimeout(() => {
          setError('Script execution timeout (5s)');
          onError?.('Script execution timeout');
        }, timeout);

        return () => clearTimeout(timer);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Render error';
      setError(message);
      onError?.(message);
    }
  }, [html, css, javascript, timeout, onError]);

  if (error) {
    return (
      <div className="render-error">
        <p>❌ Render Error</p>
        <code>{error}</code>
      </div>
    );
  }

  return (
    <iframe
      ref={iframeRef}
      sandbox="allow-scripts allow-forms allow-modals allow-popups"
      style={{ width: '100%', height: '100%', border: 'none' }}
      title="Component Preview"
    />
  );
}
```

---

### 스니펫 4: 검색 및 필터링 로직

```typescript
import { debounce } from '../utils/debounce';
import { useGalleryStore } from '../hooks/useGalleryStore';

export function SearchInput() {
  const { setFilters } = useGalleryStore();

  // 디바운싱된 검색 함수 (300ms)
  const debouncedSearch = debounce((query: string) => {
    setFilters({ searchQuery: query });
  }, 300);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.currentTarget.value;
    debouncedSearch(value);
  };

  return (
    <input
      type="text"
      placeholder="Search components..."
      onChange={handleChange}
      className="search-input"
    />
  );
}

export function FilterBar() {
  const { components, filters, setFilters } = useGalleryStore();

  // 모든 고유 태그 추출
  const allTags = Array.from(
    new Set(components.flatMap((c) => c.tags))
  ).sort();

  const handleTagChange = (tag: string) => {
    const newTags = filters.tags.includes(tag)
      ? filters.tags.filter((t) => t !== tag)
      : [...filters.tags, tag];
    
    setFilters({ tags: newTags });
  };

  return (
    <div className="filter-bar">
      <label>Filter by tags:</label>
      <div className="tag-filters">
        {allTags.map((tag) => (
          <button
            key={tag}
            className={`tag-button ${filters.tags.includes(tag) ? 'active' : ''}`}
            onClick={() => handleTagChange(tag)}
          >
            {tag}
          </button>
        ))}
      </div>
    </div>
  );
}
```

---

### 스니펫 5: GalleryCard (개별 카드)

```typescript
import type { ComponentMetadata } from '../types/component';
import { useDetailStore } from '../hooks/useDetailStore';

interface GalleryCardProps {
  component: ComponentMetadata;
}

export function GalleryCard({ component }: GalleryCardProps) {
  const { open } = useDetailStore();

  const handleClick = () => {
    open(component);
  };

  return (
    <div className="gallery-card" onClick={handleClick}>
      <div className="card-image">
        <img
          src={component.thumbnail}
          alt={component.name}
          className="thumbnail"
        />
        <span className="category-badge">{component.category}</span>
      </div>
      <div className="card-content">
        <h3 className="card-title">{component.name}</h3>
        <p className="card-description">{component.description}</p>
        <div className="card-footer">
          <span className="author">By {component.author}</span>
          <div className="tags">
            {component.tags.slice(0, 2).map((tag) => (
              <span key={tag} className="tag">
                {tag}
              </span>
            ))}
            {component.tags.length > 2 && (
              <span className="tag-more">+{component.tags.length - 2}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
```

---

### 스니펫 6: ComponentValidator (Zod 검증)

```typescript
import { z } from 'zod';
import type { ComponentMetadata } from '../types/component';

const ComponentSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(100),
  description: z.string().min(1).max(500),
  author: z.string().min(1).max(100),
  category: z.enum(['button', 'form', 'card', 'layout', 'animation', 'navigation', 'modal', 'table', 'list', 'other']),
  tags: z.array(z.string()).min(1),
  html: z.string().min(1),
  css: z.string().min(1),
  javascript: z.string().optional(),
  thumbnail: z.string().url().or(z.string().startsWith('data:image/')),
  createdAt: z.string().datetime(),
  metadata: z.record(z.unknown()).optional(),
});

export function validateComponent(data: unknown) {
  try {
    return ComponentSchema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('Validation errors:');
      error.errors.forEach((err) => {
        console.error(`  - ${err.path.join('.')}: ${err.message}`);
      });
    }
    throw error;
  }
}

export function isValidComponent(data: unknown): data is ComponentMetadata {
  try {
    validateComponent(data);
    return true;
  } catch {
    return false;
  }
}
```

---

### 스니펫 7: 디바운싱 유틸리티

```typescript
/**
 * 디바운싱 함수
 * @param func - 실행할 함수
 * @param delay - 디바운스 지연 (ms)
 * @returns 디바운싱된 함수
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout;

  return function (...args: Parameters<T>) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      func(...args);
    }, delay);
  };
}

// 사용 예제
const debouncedSearch = debounce((query: string) => {
  console.log('Searching for:', query);
}, 300);

// SearchInput onChange 핸들러에서
input.addEventListener('change', (e) => {
  debouncedSearch(e.target.value);
});
```

---

### 스니펫 8: LocalStorage 캐싱

```typescript
class CacheManager {
  private static readonly CACHE_KEY = 'gall_components_cache';
  private static readonly TTL = 3600000; // 1시간

  static set(data: any): void {
    try {
      const cacheData = {
        data,
        timestamp: Date.now(),
      };
      localStorage.setItem(this.CACHE_KEY, JSON.stringify(cacheData));
      console.log('[Cache] Data saved to localStorage');
    } catch (err) {
      console.warn('[Cache] Failed to save:', err);
    }
  }

  static get(): any | null {
    try {
      const cached = localStorage.getItem(this.CACHE_KEY);
      if (!cached) return null;

      const { data, timestamp } = JSON.parse(cached);

      // TTL 확인
      if (Date.now() - timestamp > this.TTL) {
        console.log('[Cache] Expired, clearing');
        this.clear();
        return null;
      }

      console.log('[Cache] Retrieved from localStorage');
      return data;
    } catch (err) {
      console.warn('[Cache] Failed to retrieve:', err);
      this.clear();
      return null;
    }
  }

  static clear(): void {
    localStorage.removeItem(this.CACHE_KEY);
    console.log('[Cache] Cleared');
  }
}
```

---

### 스니펫 9: 페이지네이션 로직

```typescript
interface PaginationState {
  page: number;
  pageSize: number;
  totalItems: number;
}

export function usePagination(items: any[], pageSize: number = 20) {
  const [page, setPage] = useState(1);

  const totalPages = Math.ceil(items.length / pageSize);
  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const currentItems = items.slice(startIndex, endIndex);

  const goToPage = (p: number) => {
    const validPage = Math.max(1, Math.min(p, totalPages));
    setPage(validPage);
  };

  return {
    page,
    pageSize,
    totalPages,
    currentItems,
    goToPage,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };
}
```

---

### 스니펫 10: Error Boundary

```typescript
import { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: (error: Error) => ReactNode;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('[ErrorBoundary]', error, errorInfo);
  }

  render() {
    if (this.state.error) {
      return (
        this.props.fallback?.(this.state.error) || (
          <div className="error-boundary">
            <h2>❌ Something went wrong</h2>
            <details>
              <summary>Error details</summary>
              <pre>{this.state.error.message}</pre>
            </details>
          </div>
        )
      );
    }

    return this.props.children;
  }
}
```

---

## 9. 디버깅 및 모니터링

### 9.1 콘솔 로그 포인트

#### 로드 완료 확인
```javascript
// src/modules/components-loader.ts
console.log(`[ComponentsLoader] Successfully loaded ${this.components.length} components`);

// 브라우저 콘솔에서 보면:
// [ComponentsLoader] Successfully loaded 12 components
```

#### 상태 업데이트 확인
```javascript
// src/hooks/useGalleryStore.ts에서 각 액션 끝에 추가
setComponents: (components) => {
  console.log('[Store] Components updated:', components.length);
  set({ components, filteredComponents: components });
},
```

#### 필터링 적용 확인
```javascript
// FilterBar.tsx에서
const handleTagChange = (tag: string) => {
  console.log('[Filter] Tag toggled:', tag);
  // ...
};
```

---

### 9.2 DevTools 활용

#### React DevTools
```
1. Chrome DevTools 열기 (F12)
2. Components 탭 클릭
3. 컴포넌트 트리 확인:
   - <App>
     - <GalleryContainer>
       - <GalleryGrid>
         - <GalleryCard> x 12
       - <DetailModal>
```

#### Redux DevTools (Zustand 확장)
```javascript
// package.json에 추가
"devDependencies": {
  "redux-devtools-extension": "^2.13.8"
}

// Zustand 스토어 설정 시 미들웨어 추가
const store = create(
  devtools(
    (set, get) => ({ ... }),
    { name: 'GalleryStore' }
  )
);
```

#### Network 탭
```
1. Network 탭 확인
2. "localhost:5173" 요청 확인
3. 데이터 로드 시간 확인
4. localStorage 캐시 확인:
   - Application → LocalStorage → http://localhost:5173
   - gall_components_cache 키 확인
```

---

### 9.3 성능 프로파일링

#### Performance 탭
```javascript
// 코드에 추가
performance.mark('load-start');

// ... 로드 로직 ...

performance.mark('load-end');
performance.measure('load', 'load-start', 'load-end');

// 결과 확인
const measure = performance.getEntriesByName('load')[0];
console.log(`Load time: ${measure.duration}ms`);
```

#### 렌더링 성능
```
1. React DevTools → Profiler 탭
2. 기록 시작
3. 갤러리와 상호작용
4. 각 컴포넌트의 렌더링 시간 확인
5. 병목 지점 식별
```

---

### 9.4 디버깅 체크리스트

#### 초기 로드 디버깅
- [ ] 콘솔에 "[ComponentsLoader] Successfully loaded" 메시지 있음?
- [ ] 로딩 표시기가 1-2초만 표시됨?
- [ ] 12개 카드가 그리드에 표시됨?
- [ ] localStorage에 캐시가 저장됨?

#### 검색 디버깅
- [ ] 검색 입력 300ms 후 필터링됨?
- [ ] 검색어가 콘솔에 로깅됨?
- [ ] 필터링된 결과 개수가 올바름?

#### 클릭 디버깅
- [ ] GalleryCard 클릭 시 DetailModal 오픈됨?
- [ ] 모달에 올바른 컴포넌트 데이터 표시됨?
- [ ] 코드 탭에서 HTML/CSS/JS 보임?

#### 렌더링 디버깅
- [ ] iframe에 컴포넌트가 렌더링됨?
- [ ] 에러 시 에러 메시지 표시됨?
- [ ] 스크립트 타임아웃 시 타임아웃 메시지 표시됨?

---

## 10. 성능 최적화 팁

### 10.1 번들 크기 최적화

```bash
# 번들 분석
npm install -D rollup-plugin-visualizer

# vite.config.ts에 플러그인 추가
import { visualizer } from 'rollup-plugin-visualizer';

export default {
  plugins: [
    visualizer({
      open: true,
      gzipSize: true,
      brotliSize: true,
    }),
  ],
};

# 빌드 후 시각화 확인
npm run build
```

**최적화 전략**:
- Tree-shaking: 사용하지 않는 코드 제거
- Code splitting: 라우트별로 코드 분할
- Lazy loading: 필요할 때만 로드

### 10.2 렌더링 최적화

#### React.memo 사용
```typescript
// 변경 빈도가 낮은 컴포넌트 메모이제이션
export const GalleryCard = React.memo(function GalleryCard({ component }: Props) {
  // ...
});
```

#### useMemo 및 useCallback
```typescript
// 비용이 큰 계산 메모이제이션
const filteredComponents = useMemo(
  () => applyFilters(components, filters),
  [components, filters]
);

// 콜백 참조 안정화
const handleClick = useCallback((id: string) => {
  setSelectedComponent(id);
}, [setSelectedComponent]);
```

#### 가상화 (Virtualization)
```typescript
import { FixedSizeList } from 'react-window';

// 100개+ 아이템의 경우 가상화 사용
<FixedSizeList
  height={600}
  itemCount={components.length}
  itemSize={300}
  width="100%"
>
  {({ index, style }) => (
    <GalleryCard
      component={components[index]}
      style={style}
    />
  )}
</FixedSizeList>
```

### 10.3 이미지 최적화

```typescript
// 썸네일 이미지 최적화
const THUMBNAIL_PLACEHOLDER = 'data:image/svg+xml,...'; // Base64 인라인

// 또는 WebP 포맷 사용
<img
  src={component.thumbnail}
  srcSet={`
    ${component.thumbnail}?w=300&format=webp 300w,
    ${component.thumbnail}?w=600&format=webp 600w
  `}
  sizes="(max-width: 640px) 100vw, 50vw"
  alt={component.name}
/>
```

### 10.4 네트워크 최적화

```typescript
// HTTP 캐싱 활용
const cacheHeaders = {
  'Cache-Control': 'max-age=3600, public',
  'ETag': 'W/"123456789"',
};

// 예압축 (gzip/brotli)
// Vite가 자동으로 처리하지만, 서버 설정도 확인
```

### 10.5 상태 관리 최적화

```typescript
// Zustand의 세분화된 구독
// Bad:
const { components, loading, error } = useGalleryStore(); // 모든 상태 구독

// Good:
const components = useGalleryStore(state => state.components); // 필요한 것만
const loading = useGalleryStore(state => state.loading);

// 변경 시에만 리렌더링됨
```

---

## 11. 핵심 Q&A

### Q1. Mock 데이터 100개를 생성할 때 가장 효율적인 패턴은?

**A1. 팩토리 패턴 (Factory Pattern)**

```typescript
// 가장 효율적인 이유:
// 1. 유연성: 카테고리별로 다른 템플릿 적용
// 2. 확장성: 새로운 패턴 추가 쉬움
// 3. 재사용성: 동일한 로직으로 여러 번 호출 가능
// 4. 유지보수성: 한 곳에서 모든 생성 로직 관리

const factory = new MockComponentFactory();
const components = factory.createBatch(100);

// 또는 배치 생성:
function generateMockGallery(count: number) {
  const components: ComponentMetadata[] = [];
  for (let i = 0; i < count; i++) {
    components.push(generateMockComponent(i));
  }
  return components;
}
```

---

### Q2. 갤러리 아이템의 하드코딩 생성 시 다양성을 유지하는 방법은?

**A2. 템플릿 + 변형 + 메타데이터 조합**

```typescript
// 1. 기본 템플릿 정의 (카테고리별 10개)
const TEMPLATES = { button, form, card, ... };

// 2. 변형 정의 (각 템플릿마다 10개 변형)
const VARIANTS = {
  button: ['gradient', 'outline', 'rounded', ...],
  form: ['login', 'signup', 'contact', ...],
};

// 3. 무작위 요소 추가
{
  author: MOCK_AUTHORS[Math.random() * MOCK_AUTHORS.length],
  tags: getRandomTags(2-4),
  createdAt: generateRandomDate(),
  complexity: getRandomComplexity(),
}
```

---

### Q3. 초기화 흐름에서 가장 중요한 체크포인트 3개는?

**A3.**
1. **Mock 데이터 로드** (ComponentsLoader.loadComponents)
   - localStorage 캐시 확인
   - Mock 데이터 로드
   - Zod 스키마 검증
   
2. **상태 저장** (useGalleryStore.setComponents)
   - Zustand 스토어 업데이트
   - 필터링된 컴포넌트 초기화
   
3. **UI 렌더링** (GalleryContainer → GalleryGrid → GalleryCard)
   - 로딩 상태 표시 → 해제
   - 카드 100개 렌더링
   - 사용자 상호작용 가능

---

### Q4. 앱 시작부터 갤러리 렌더링까지의 전체 플로우는?

**A4. 8단계 시퀀스**

```
1. 브라우저 로드 (HTML 파싱, 0ms)
   ↓
2. React 초기화 (createRoot, 50ms)
   ↓
3. App.tsx 렌더링 (App 컴포넌트, 100ms)
   ↓
4. GalleryContainer 마운트 (useEffect 실행, 110ms)
   ↓
5. 데이터 로드 (ComponentsLoader.loadComponents, 120-170ms)
   ├─ localStorage 캐시 확인 (130ms)
   ├─ Mock 데이터 로드 (140ms)
   ├─ Zod 검증 (150ms)
   └─ 캐시 저장 (160ms)
   ↓
6. 상태 업데이트 (setComponents, 170ms)
   ↓
7. UI 리렌더링 (GalleryGrid, 180-300ms)
   ├─ 12개 GalleryCard 렌더링
   └─ 그리드 레이아웃 적용
   ↓
8. 렌더링 완료 (사용자 상호작용 가능, 300ms+)

총 소요 시간: ~300ms
```

---

### Q5. 디버깅할 때 가장 먼저 확인해야 할 사항은?

**A5. 콘솔 로그 확인 순서**

```javascript
// 1단계: 데이터 로드 확인
console.log('[ComponentsLoader] Successfully loaded 12 components');
// → 없으면: loadComponents() 호출 안 됨 또는 에러

// 2단계: 상태 저장 확인
import { useGalleryStore } from './src/hooks/useGalleryStore';
const store = useGalleryStore.getState();
console.log('Store components:', store.components.length);
// → 0이면: setComponents() 호출 안 됨

// 3단계: UI 렌더링 확인
document.querySelectorAll('.gallery-card').length;
// → 0이면: GalleryGrid 렌더링 안 됨

// 4단계: 에러 메시지 확인
console.error() 또는 console.warn() 출력 확인
```

---

### Q6. Mock 데이터 파일의 크기가 커질 때의 성능 영향과 대책은?

**A6. 성능 영향 및 대책**

| 파일 크기 | 초기 로드 | 렌더링 | 대책 |
|---------|---------|-------|------|
| < 50KB (12개) | ~100ms | ~50ms | 추가 대책 불필요 |
| 100-500KB (100개) | ~200-500ms | ~100-300ms | 코드 분할, 압축 |
| 1MB+ (500개+) | ~1-2초 | ~500ms-1초 | 가상화, API 페이지네이션 |

**대책**:
```typescript
// 1. 코드 분할 (Dynamic Import)
const mockComponents = import.meta.glob('./mocks/*.ts');

// 2. 가상화 (virtualization)
import { FixedSizeList } from 'react-window';

// 3. 지연 로드 (Lazy Load)
const components = useMemo(() => {
  return MOCK_COMPONENTS.slice(0, 50); // 처음 50개만 로드
}, []);

// 4. 백엔드 API로 이동 (Phase 2)
// REST API with pagination
const response = await fetch('/api/components?page=1&limit=50');
```

---

## 12. 병렬 팀 작업 조정

### 12.1 팀1 (아키텍처) 결과물과의 통합

**팀1 산출물**:
- 시스템 아키텍처 다이어그램
- 모듈 구조 및 의존성 맵
- 데이터 흐름 다이어그램

**우리의 통합점**:
```typescript
// 팀1이 제시한 모듈 경계 준수
src/
├── components/     # UI 컴포넌트 (팀1 정의)
├── modules/        # 비즈니스 로직 (팀1 정의)
├── hooks/          # 상태 관리 (팀1 정의)
└── types/          # 타입 정의 (팀2와 공유)

// 팀1의 의존성 규칙 준수
- components는 modules 참조 가능 (ONE-WAY)
- modules는 types만 참조 (NO CIRCULAR)
- hooks는 모든 것 참조 가능 (HUB 역할)
```

---

### 12.2 팀2 (데이터모델) 타입 활용

**팀2 산출물**:
- ComponentMetadata 타입 정의 (Zod 스키마)
- FilterCriteria 타입
- PaginatedResult 타입
- Validation 유틸

**우리의 활용**:
```typescript
// src/types/component.ts (팀2가 정의)
export const ComponentMetadataSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(100),
  // ... 전체 필드
});

export type ComponentMetadata = z.infer<typeof ComponentMetadataSchema>;

// 우리는 이 타입으로 개발
const component: ComponentMetadata = {
  id: '...',
  name: '...',
  // ... 타입 안정성 보장
};

// 팀2의 검증 함수 사용
const result = validateComponentMetadata(data);
if (!result.isValid) {
  console.error(result.errors);
}
```

---

### 12.3 팀3 (상태관리) Zustand 스토어 호출

**팀3 산출물**:
- useGalleryStore 스토어 정의
- useDetailStore 스토어 정의
- useUIStore 스토어 정의

**우리의 사용**:
```typescript
// 팀3이 정의한 스토어 사용
import { useGalleryStore } from '../hooks/useGalleryStore';

export function MyComponent() {
  // 세분화된 구독 (팀3 권장)
  const components = useGalleryStore(state => state.components);
  const setComponents = useGalleryStore(state => state.setComponents);
  
  // 액션 호출
  setComponents(loadedData);
  
  // 변경 감지 (팀3이 구현한 구독 매커니즘)
  // → 이 값이 변경되었을 때만 리렌더링
}
```

---

### 12.4 일일 협업 체크리스트

**매일 아침**:
- [ ] 팀1: 아키텍처 변경사항 알림
- [ ] 팀2: 타입 정의 변경사항 알림
- [ ] 팀3: 스토어 API 변경사항 알림
- [ ] 우리: Mock 데이터 상태 업데이트

**개발 중**:
- [ ] 타입 검사 실행: `npm run typecheck`
- [ ] 린팅: `npm run lint`
- [ ] 테스트: `npm run test`

**주 1회**:
- [ ] 팀 회의 (통합 이슈 토론)
- [ ] 파일 구조 동기화 확인
- [ ] 의존성 충돌 확인

---

## 마치며

이 문서는 **UI Component Gallery Demo** 프로젝트의 구현 패턴 및 실행 가이드를 제공합니다.

### 핵심 포인트 요약

1. **파일 구조**: 70개 파일이 명확한 책임으로 조직됨
2. **함수 목록**: 11개 핵심 함수로 모든 기능 구현 가능
3. **Mock 생성**: 팩토리 패턴으로 100개 데이터 효율적 생성
4. **초기화 흐름**: 8단계로 명확하게 구조화됨
5. **디버깅**: 콘솔 로그 포인트로 문제 빠르게 추적
6. **성능**: 최적화 전략으로 100개 아이템 렌더링 < 1초

### 다음 단계

1. **즉시**: Mock 데이터 12개 → 100개 확장
2. **1주일**: 초기화 흐름 전체 테스트
3. **2주일**: 단위/통합 테스트 100% 커버리지
4. **3주일**: 성능 최적화 및 배포

**준비 완료! 개발 시작하세요.** 🚀

---

**끝**

---

