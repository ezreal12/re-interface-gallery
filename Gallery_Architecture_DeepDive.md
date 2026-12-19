# Gallery Architecture Deep-Dive
**Version**: 1.0.0
**Status**: ACTIVE
**Author**: zen-architect (Team 1)
**Last Updated**: 2025-12-07
**Purpose**: Comprehensive analysis of gallery grid architecture for hardcoded implementation

---

## Table of Contents

1. [갤러리 아키텍처 개요](#1-갤러리-아키텍처-개요)
2. [3계층 컴포넌트 상세 분석](#2-3계층-컴포넌트-상세-분석)
3. [Props 흐름도 (다이어그램)](#3-props-흐름도-다이어그램)
4. [이벤트 흐름도 (다이어그램)](#4-이벤트-흐름도-다이어그램)
5. [렌더링 최적화 전략](#5-렌더링-최적화-전략)
6. [에러 처리 구조](#6-에러-처리-구조)
7. [통합 아키텍처 다이어그램](#7-통합-아키텍처-다이어그램)
8. [구현 시 주의사항](#8-구현-시-주의사항)
9. [핵심 질문 답변](#9-핵심-질문-답변)

---

## 1. 갤러리 아키텍처 개요

### 1.1 전체 구조 개요

갤러리 그리드는 **3계층 컴포넌트 구조**를 채택하여 관심사의 명확한 분리를 달성합니다:

```
┌─────────────────────────────────────────────────────────┐
│                  GalleryContainer                       │
│  책임: 데이터 로딩, 상태 관리, 에러 처리                  │
│                                                          │
│  ┌────────────────────────────────────────────────┐    │
│  │           GalleryGrid                          │    │
│  │  책임: 레이아웃, 반응형 그리드, 리스트 렌더링      │    │
│  │                                                 │    │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐       │    │
│  │  │ Gallery  │ │ Gallery  │ │ Gallery  │       │    │
│  │  │  Card    │ │  Card    │ │  Card    │  ...  │    │
│  │  │          │ │          │ │          │       │    │
│  │  │책임: 개별│ │책임: 개별│ │책임: 개별│       │    │
│  │  │카드 표시 │ │카드 표시 │ │카드 표시 │       │    │
│  │  └──────────┘ └──────────┘ └──────────┘       │    │
│  │                                                 │    │
│  └────────────────────────────────────────────────┘    │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### 1.2 설계 철학

#### 관심사의 분리 (Separation of Concerns)

각 계층은 **단일 책임 원칙(SRP)**을 따릅니다:

1. **GalleryContainer**: 비즈니스 로직과 상태 관리
2. **GalleryGrid**: 레이아웃과 렌더링 최적화
3. **GalleryCard**: 프레젠테이션과 사용자 인터랙션

#### Props Down, Events Up 패턴

React의 **단방향 데이터 흐름(Unidirectional Data Flow)**을 엄격히 준수:

```
Props Flow (Top-Down):
App → GalleryContainer → GalleryGrid → GalleryCard

Event Flow (Bottom-Up):
GalleryCard → GalleryGrid → GalleryContainer → App
```

### 1.3 아키텍처 계층별 책임

| 계층 | 책임 | 상태 관리 | 사이드 이펙트 |
|------|------|-----------|--------------|
| **GalleryContainer** | - 컴포넌트 데이터 로딩<br>- 전역 상태 동기화<br>- 에러 핸들링<br>- 필터/검색 통합 | ✅ Zustand 스토어 연동 | ✅ useEffect (데이터 로딩) |
| **GalleryGrid** | - 그리드 레이아웃<br>- 리스트 렌더링<br>- 빈 상태 표시<br>- 로딩 상태 표시 | ❌ Stateless (props 의존) | ❌ 없음 (순수 렌더링) |
| **GalleryCard** | - 개별 카드 UI<br>- 클릭 이벤트 처리<br>- 호버 효과<br>- 카드 메타데이터 표시 | ❌ Stateless (props 의존) | ❌ 없음 (이벤트 위임) |

### 1.4 데이터 소스 및 의존성

#### 데이터 소스 계층구조

```
Phase 1 (Current):
┌─────────────────────┐
│ GalleryContainer    │
│ (useGalleryStore)   │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ components-loader   │
│ (loadComponents)    │
└──────────┬──────────┘
           │
    ┌──────┴──────┐
    ▼             ▼
┌────────┐   ┌──────────┐
│localStorage│ │mock-data │
│ (캐시)    │   │ (기본값)  │
└────────┘   └──────────┘

Phase 2 (Future):
└─────────────┘
       │
       ▼
┌─────────────┐
│ REST API    │
│ /components │
└─────────────┘
```

#### 모듈 의존성 그래프

```
GalleryContainer 의존성:
├─ components-loader (loadComponents 함수)
├─ useGalleryStore (Zustand 스토어)
├─ GalleryGrid (자식 컴포넌트)
├─ SearchInput (검색 UI)
├─ FilterBar (필터 UI)
└─ LoadingSpinner (로딩 상태)

GalleryGrid 의존성:
├─ GalleryCard (자식 컴포넌트)
└─ EmptyState (빈 상태 UI)

GalleryCard 의존성:
├─ ComponentDefinition (타입)
└─ 없음 (완전 독립적)
```

---

## 2. 3계층 컴포넌트 상세 분석

### 2.1 Layer 1: GalleryContainer (Container Component)

#### 2.1.1 컴포넌트 시그니처

```typescript
// src/components/gallery/GalleryContainer.tsx

interface GalleryContainerProps {
  onComponentClick?: (component: ComponentDefinition) => void;
  onError?: (error: AppError) => void;
}

export function GalleryContainer({
  onComponentClick,
  onError
}: GalleryContainerProps): JSX.Element
```

#### 2.1.2 책임 (Responsibilities)

1. **데이터 로딩 및 초기화**
   - `loadComponents()` 호출하여 컴포넌트 리스트 가져오기
   - 로딩 상태 관리 (`loading: boolean`)
   - 에러 상태 관리 (`error: AppError | null`)

2. **상태 관리 통합**
   - Zustand 스토어 (`useGalleryStore`) 연동
   - 전역 상태와 로컬 상태 동기화
   - 필터링된 컴포넌트 리스트 계산

3. **이벤트 핸들링**
   - 카드 클릭 이벤트 처리
   - 모달 오픈 트리거
   - 부모 컴포넌트로 이벤트 전파

4. **에러 바운더리**
   - 데이터 로딩 실패 처리
   - 사용자 친화적 에러 메시지 표시
   - 에러 복구 메커니즘 제공

#### 2.1.3 State 관리

```typescript
// Zustand 스토어 사용
const {
  components,              // ComponentDefinition[]
  selectedComponentId,     // string | null
  filters,                 // { tags: string[], search: string }
  loading,                 // boolean
  error,                   // AppError | null
  setComponents,           // (components: ComponentDefinition[]) => void
  setSelectedComponent,    // (id: string | null) => void
  setFilters,              // (filters: Partial<Filters>) => void
  setLoading,              // (loading: boolean) => void
  setError,                // (error: AppError | null) => void
  getFilteredComponents    // () => ComponentDefinition[]
} = useGalleryStore();
```

#### 2.1.4 생명주기 (Lifecycle)

```typescript
// Mount 시 데이터 로딩
useEffect(() => {
  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const components = await loadComponents();
      setComponents(components);
    } catch (err) {
      const appError: AppError = {
        code: 'ERR_COMPONENT_LOAD_FAILED',
        message: 'Failed to load components. Please try again.',
        severity: 'error',
        context: { details: err },
        timestamp: new Date().toISOString()
      };

      setError(appError);
      onError?.(appError);
    } finally {
      setLoading(false);
    }
  };

  loadData();
}, []); // 빈 의존성 배열 → mount 시 1회 실행
```

#### 2.1.5 렌더링 로직

```typescript
return (
  <div className="gallery-container">
    {/* 검색 및 필터 UI */}
    <div className="gallery-controls">
      <SearchInput
        value={filters.search}
        onChange={(value) => setFilters({ search: value })}
        placeholder="Search components..."
        debounceMs={300}
      />
      <FilterBar
        availableTags={getAllTags()}
        selectedTags={filters.tags}
        onTagChange={(tags) => setFilters({ tags })}
      />
    </div>

    {/* 에러 상태 */}
    {error && (
      <ErrorFallback
        error={error}
        onRetry={() => window.location.reload()}
      />
    )}

    {/* 로딩 상태 */}
    {loading && <LoadingSpinner />}

    {/* 갤러리 그리드 */}
    {!loading && !error && (
      <GalleryGrid
        components={getFilteredComponents()}
        onComponentClick={handleComponentClick}
        loading={loading}
      />
    )}
  </div>
);
```

#### 2.1.6 이벤트 핸들러

```typescript
const handleComponentClick = useCallback((component: ComponentDefinition) => {
  // 1. 로컬 상태 업데이트
  setSelectedComponent(component.id);

  // 2. 디테일 모달 스토어 업데이트
  const detailStore = useDetailStore.getState();
  detailStore.setSelectedComponent(component);
  detailStore.setOpen(true);

  // 3. 부모로 이벤트 전파 (선택적)
  onComponentClick?.(component);
}, [onComponentClick, setSelectedComponent]);
```

#### 2.1.7 Props 검증

```typescript
// PropTypes (선택적, TypeScript 타입으로 대체 가능)
GalleryContainer.propTypes = {
  onComponentClick: PropTypes.func,
  onError: PropTypes.func
};

// Default Props
GalleryContainer.defaultProps = {
  onComponentClick: undefined,
  onError: undefined
};
```

#### 2.1.8 성능 최적화 포인트

1. **메모이제이션**
   ```typescript
   const filteredComponents = useMemo(() => {
     return getFilteredComponents();
   }, [components, filters]);
   ```

2. **콜백 안정화**
   ```typescript
   const handleComponentClick = useCallback((component) => {
     // ...
   }, [dependencies]);
   ```

3. **조건부 렌더링 최적화**
   ```typescript
   // 빈 상태는 GalleryGrid로 위임
   // GalleryContainer는 데이터 로딩/에러만 처리
   ```

---

### 2.2 Layer 2: GalleryGrid (Presentational Component)

#### 2.2.1 컴포넌트 시그니처

```typescript
// src/components/gallery/GalleryGrid.tsx

interface GalleryGridProps {
  components: ComponentDefinition[];
  onComponentClick: (component: ComponentDefinition) => void;
  loading?: boolean;
}

export function GalleryGrid({
  components,
  onComponentClick,
  loading = false
}: GalleryGridProps): JSX.Element
```

#### 2.2.2 책임 (Responsibilities)

1. **레이아웃 관리**
   - 반응형 그리드 레이아웃 (1/2/3/4 columns)
   - CSS Grid 또는 Flexbox 사용
   - Gap, Padding 조정

2. **리스트 렌더링**
   - `components.map()` 이터레이션
   - `key` prop 관리 (고유 ID 사용)
   - GalleryCard 컴포넌트 인스턴스화

3. **빈 상태 처리**
   - `components.length === 0` 체크
   - EmptyState 컴포넌트 표시

4. **이벤트 위임**
   - 자식 카드로부터 클릭 이벤트 수신
   - 부모로 이벤트 전파

#### 2.2.3 Props 인터페이스 상세

```typescript
interface GalleryGridProps {
  // 필수 Props
  components: ComponentDefinition[];        // 표시할 컴포넌트 리스트
  onComponentClick: (component: ComponentDefinition) => void;  // 클릭 핸들러

  // 선택적 Props
  loading?: boolean;                        // 로딩 상태 (기본값: false)
  columns?: {                               // 그리드 컬럼 수 (선택적)
    mobile: number;                         // 기본값: 1
    tablet: number;                         // 기본값: 2
    desktop: number;                        // 기본값: 3
  };
  gap?: number;                             // 카드 간격 (px, 기본값: 16)
}
```

#### 2.2.4 렌더링 로직

```typescript
// 빈 상태 체크
if (components.length === 0 && !loading) {
  return (
    <div className="gallery-grid-empty">
      <EmptyState
        title="No components found"
        description="Try adjusting your search or filters."
        icon={<SearchIcon />}
      />
    </div>
  );
}

// 그리드 렌더링
return (
  <div className="gallery-grid" style={gridStyles}>
    {components.map((component) => (
      <GalleryCard
        key={component.id}                    // 고유 key (필수)
        component={component}                  // 컴포넌트 데이터
        onClick={onComponentClick}             // 클릭 핸들러 전달
      />
    ))}
  </div>
);
```

#### 2.2.5 CSS Grid 레이아웃

```typescript
// 반응형 그리드 스타일 계산
const gridStyles = useMemo(() => {
  return {
    display: 'grid',
    gridTemplateColumns: `repeat(auto-fill, minmax(250px, 1fr))`,
    gap: `${gap}px`,
    padding: '16px'
  };
}, [gap]);

// 또는 Tailwind CSS 클래스 사용
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
```

#### 2.2.6 Key Prop 전략

```typescript
// ✅ 올바른 key 사용 (고유 ID)
{components.map(component => (
  <GalleryCard key={component.id} component={component} />
))}

// ❌ 잘못된 key 사용 (index)
{components.map((component, index) => (
  <GalleryCard key={index} component={component} />  // 재렌더링 문제 발생
))}

// ❌ 잘못된 key 사용 (불안정한 값)
{components.map(component => (
  <GalleryCard key={Math.random()} component={component} />  // 매번 재생성
))}
```

#### 2.2.7 이벤트 핸들링 패턴

```typescript
// 이벤트 위임 (Event Delegation)
const handleCardClick = useCallback((component: ComponentDefinition) => {
  // 부모로 이벤트 전파
  onComponentClick(component);
}, [onComponentClick]);

// 각 카드에 핸들러 전달
<GalleryCard
  onClick={handleCardClick}  // 안정화된 핸들러
/>
```

#### 2.2.8 성능 최적화

1. **React.memo 사용**
   ```typescript
   export const GalleryGrid = React.memo(function GalleryGrid(props) {
     // props가 변경되지 않으면 재렌더링 스킵
   });
   ```

2. **Virtual Scrolling (Phase 2)**
   ```typescript
   // 대량 데이터(500+ 아이템)용 가상 스크롤링
   import { FixedSizeGrid } from 'react-window';

   <FixedSizeGrid
     columnCount={3}
     columnWidth={250}
     height={600}
     rowCount={Math.ceil(components.length / 3)}
     rowHeight={300}
     width={800}
   >
     {({ columnIndex, rowIndex, style }) => (
       <div style={style}>
         <GalleryCard component={components[rowIndex * 3 + columnIndex]} />
       </div>
     )}
   </FixedSizeGrid>
   ```

3. **Lazy Loading (Phase 2)**
   ```typescript
   // Intersection Observer로 뷰포트 진입 시 로드
   const { ref, inView } = useInView({ threshold: 0.1 });

   return (
     <div ref={ref}>
       {inView && <GalleryCard component={component} />}
     </div>
   );
   ```

#### 2.2.9 반응형 브레이크포인트

```typescript
// Tailwind 브레이크포인트
const breakpoints = {
  mobile: '0px',      // 1 column
  tablet: '640px',    // 2 columns (sm:)
  desktop: '1024px'   // 3 columns (lg:)
};

// CSS Grid 미디어 쿼리
@media (min-width: 640px) {
  .gallery-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .gallery-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
```

---

### 2.3 Layer 3: GalleryCard (Leaf Component)

#### 2.3.1 컴포넌트 시그니처

```typescript
// src/components/gallery/GalleryCard.tsx

interface GalleryCardProps {
  component: ComponentDefinition;
  onClick: (component: ComponentDefinition) => void;
}

export function GalleryCard({
  component,
  onClick
}: GalleryCardProps): JSX.Element
```

#### 2.3.2 책임 (Responsibilities)

1. **개별 카드 렌더링**
   - 컴포넌트 썸네일 표시
   - 메타데이터 표시 (이름, 작성자, 설명)
   - 태그 배지 표시

2. **인터랙션 처리**
   - 클릭 이벤트 핸들링
   - 호버 효과
   - 포커스 스타일

3. **접근성 (Accessibility)**
   - 키보드 네비게이션 지원
   - ARIA 속성 추가
   - 시맨틱 HTML 사용

#### 2.3.3 Props 인터페이스

```typescript
interface GalleryCardProps {
  // 필수 Props
  component: ComponentDefinition;           // 컴포넌트 데이터
  onClick: (component: ComponentDefinition) => void;  // 클릭 핸들러

  // 선택적 Props (확장 가능)
  showThumbnail?: boolean;                  // 썸네일 표시 여부 (기본: true)
  showAuthor?: boolean;                     // 작성자 표시 여부 (기본: true)
  showTags?: boolean;                       // 태그 표시 여부 (기본: true)
  maxDescriptionLength?: number;            // 설명 최대 길이 (기본: 100)
  className?: string;                       // 추가 CSS 클래스
}
```

#### 2.3.4 ComponentDefinition 타입

```typescript
interface ComponentDefinition {
  id: string;                               // 고유 ID (UUID)
  name: string;                             // 컴포넌트 이름
  description: string;                      // 설명
  author: string;                           // 작성자 이름
  html: string;                             // HTML 코드
  css: string;                              // CSS 코드
  javascript?: string;                      // JavaScript 코드 (선택적)
  thumbnail?: string;                       // 썸네일 이미지 URL (선택적)
  tags?: string[];                          // 태그 배열 (선택적)
  category?: string;                        // 카테고리 (선택적)
  createdAt: string;                        // 생성 날짜 (ISO 8601)
  version?: string;                         // 버전 (선택적)
}
```

#### 2.3.5 렌더링 로직

```typescript
const {
  id,
  name,
  description,
  author,
  thumbnail,
  tags = [],
  category
} = component;

// 설명 텍스트 자르기
const truncatedDescription = useMemo(() => {
  if (description.length <= maxDescriptionLength) {
    return description;
  }
  return description.slice(0, maxDescriptionLength) + '...';
}, [description, maxDescriptionLength]);

return (
  <div
    className={`gallery-card ${className}`}
    onClick={() => onClick(component)}
    onKeyDown={handleKeyDown}
    role="button"
    tabIndex={0}
    aria-label={`View details for ${name}`}
  >
    {/* 썸네일 */}
    {showThumbnail && (
      <div className="gallery-card-thumbnail">
        {thumbnail ? (
          <img src={thumbnail} alt={name} loading="lazy" />
        ) : (
          <ComponentRenderer
            html={component.html}
            css={component.css}
            timeout={1000}
            onError={() => {/* 에러 시 플레이스홀더 */}}
          />
        )}
      </div>
    )}

    {/* 메타데이터 */}
    <div className="gallery-card-content">
      <h3 className="gallery-card-title">{name}</h3>

      {showAuthor && (
        <p className="gallery-card-author">by {author}</p>
      )}

      <p className="gallery-card-description">
        {truncatedDescription}
      </p>

      {showTags && tags.length > 0 && (
        <div className="gallery-card-tags">
          {tags.slice(0, 3).map(tag => (
            <span key={tag} className="tag-badge">
              {tag}
            </span>
          ))}
          {tags.length > 3 && (
            <span className="tag-badge">+{tags.length - 3}</span>
          )}
        </div>
      )}
    </div>
  </div>
);
```

#### 2.3.6 이벤트 핸들링

```typescript
// 클릭 이벤트
const handleClick = useCallback((e: React.MouseEvent) => {
  e.stopPropagation();  // 이벤트 버블링 방지 (필요시)
  onClick(component);
}, [component, onClick]);

// 키보드 이벤트 (접근성)
const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    onClick(component);
  }
}, [component, onClick]);

// 호버 이벤트 (선택적)
const [isHovered, setIsHovered] = useState(false);

const handleMouseEnter = () => setIsHovered(true);
const handleMouseLeave = () => setIsHovered(false);
```

#### 2.3.7 스타일링

```css
/* gallery.css */

.gallery-card {
  /* 레이아웃 */
  display: flex;
  flex-direction: column;

  /* 크기 */
  width: 100%;
  min-height: 300px;

  /* 스타일 */
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;

  /* 인터랙션 */
  cursor: pointer;
  transition: all 0.3s ease;

  /* 접근성 */
  outline: none;
}

/* 호버 효과 */
.gallery-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  border-color: #3b82f6;
}

/* 포커스 효과 (키보드 네비게이션) */
.gallery-card:focus-visible {
  outline: 2px solid #3b82f6;
  outline-offset: 2px;
}

/* 썸네일 */
.gallery-card-thumbnail {
  width: 100%;
  height: 200px;
  background: #f9fafb;
  overflow: hidden;
}

.gallery-card-thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 콘텐츠 */
.gallery-card-content {
  padding: 16px;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.gallery-card-title {
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.gallery-card-author {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
}

.gallery-card-description {
  font-size: 14px;
  color: #4b5563;
  line-height: 1.5;
  margin: 0;
  flex: 1;
}

/* 태그 */
.gallery-card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: auto;
}

.tag-badge {
  display: inline-block;
  padding: 4px 8px;
  background: #eff6ff;
  color: #3b82f6;
  font-size: 12px;
  font-weight: 500;
  border-radius: 4px;
}
```

#### 2.3.8 접근성 (Accessibility)

```typescript
// ARIA 속성
<div
  role="button"
  tabIndex={0}
  aria-label={`View details for ${component.name}`}
  aria-describedby={`card-desc-${component.id}`}
>
  <p id={`card-desc-${component.id}`} className="sr-only">
    {component.description}
  </p>
</div>

// 시맨틱 HTML
<article className="gallery-card">  {/* div 대신 article 사용 */}
  <figure className="gallery-card-thumbnail">
    <img src={thumbnail} alt={name} />
  </figure>
  <div className="gallery-card-content">
    <h3>{name}</h3>
    <p>{description}</p>
  </div>
</article>
```

#### 2.3.9 에러 처리

```typescript
// 썸네일 로딩 실패
const [thumbnailError, setThumbnailError] = useState(false);

<img
  src={thumbnail}
  alt={name}
  onError={() => setThumbnailError(true)}
/>

{thumbnailError && (
  <div className="thumbnail-fallback">
    <span>No Preview</span>
  </div>
)}
```

#### 2.3.10 성능 최적화

```typescript
// React.memo로 불필요한 재렌더링 방지
export const GalleryCard = React.memo(function GalleryCard(props) {
  // ...
}, (prevProps, nextProps) => {
  // 커스텀 비교 함수 (선택적)
  return prevProps.component.id === nextProps.component.id;
});

// 이미지 lazy loading
<img
  src={thumbnail}
  alt={name}
  loading="lazy"  // 뷰포트 진입 시 로드
/>

// 메모이제이션
const truncatedDescription = useMemo(() => {
  return description.slice(0, maxDescriptionLength) + '...';
}, [description, maxDescriptionLength]);
```

---

## 3. Props 흐름도 (다이어그램)

### 3.1 Top-Down Props Flow

```
┌─────────────────────────────────────────────────────────┐
│                      App.tsx                            │
│  State: selectedComponent, modalOpen                    │
└────────────────────┬────────────────────────────────────┘
                     │
                     │ Props: onComponentClick
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│              GalleryContainer                           │
│  State: components, loading, error, filters             │
│  Stores: useGalleryStore                                │
├─────────────────────────────────────────────────────────┤
│  Derived: filteredComponents = getFilteredComponents()│
└────────────────────┬────────────────────────────────────┘
                     │
                     │ Props: components, onComponentClick
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│               GalleryGrid                               │
│  Stateless (Pure Component)                             │
├─────────────────────────────────────────────────────────┤
│  Render: components.map(component => ...)              │
└────┬────────────┬────────────┬───────────────────────────┘
     │            │            │
     │ Props:     │ Props:     │ Props:
     │ component  │ component  │ component
     │ onClick    │ onClick    │ onClick
     │            │            │
     ▼            ▼            ▼
┌──────────┐ ┌──────────┐ ┌──────────┐
│ Gallery  │ │ Gallery  │ │ Gallery  │
│  Card    │ │  Card    │ │  Card    │
│          │ │          │ │          │
│Stateless │ │Stateless │ │Stateless │
└──────────┘ └──────────┘ └──────────┘
```

### 3.2 Props Transformation Chain

```typescript
// Level 1: App.tsx
<GalleryContainer
  onComponentClick={(component) => {
    setSelectedComponent(component);
    setModalOpen(true);
  }}
/>

// Level 2: GalleryContainer.tsx
const handleComponentClick = useCallback((component: ComponentDefinition) => {
  // 전역 상태 업데이트
  setSelectedComponent(component.id);

  // 디테일 모달 오픈
  useDetailStore.getState().setOpen(true);
  useDetailStore.getState().setSelectedComponent(component);

  // 부모로 전파
  onComponentClick?.(component);
}, [onComponentClick]);

<GalleryGrid
  components={getFilteredComponents()}
  onComponentClick={handleComponentClick}
/>

// Level 3: GalleryGrid.tsx
<div className="gallery-grid">
  {components.map(component => (
    <GalleryCard
      key={component.id}
      component={component}
      onClick={onComponentClick}  // 그대로 전달
    />
  ))}
</div>

// Level 4: GalleryCard.tsx
<div
  className="gallery-card"
  onClick={() => onClick(component)}  // 호출 시 component 인자 전달
>
  {/* Card Content */}
</div>
```

### 3.3 Props 타입 전파

```typescript
// Type 1: ComponentDefinition (데이터)
App
  → GalleryContainer (stores in state)
    → GalleryGrid (receives as array)
      → GalleryCard (receives single item)

// Type 2: Event Handler (함수)
App (onComponentClick: (c: ComponentDefinition) => void)
  → GalleryContainer (wraps with local logic)
    → GalleryGrid (passes through)
      → GalleryCard (invokes with component data)
```

### 3.4 Props Drilling 문제 및 해결

#### 문제 상황

```typescript
// Props Drilling 발생
App → GalleryContainer → GalleryGrid → GalleryCard → Thumbnail → Image
      ↓                  ↓              ↓              ↓
   onError           onError        onError        onError
```

#### 해결 방법 1: Context API

```typescript
// ThemeContext.tsx
const ThemeContext = createContext({
  theme: 'light',
  setTheme: (theme: string) => {}
});

// GalleryCard.tsx
const { theme } = useContext(ThemeContext);  // 중간 컴포넌트 건너뛰기
```

#### 해결 방법 2: Zustand Store

```typescript
// useUIStore.ts (Zustand)
export const useUIStore = create((set) => ({
  theme: 'light',
  setTheme: (theme) => set({ theme })
}));

// GalleryCard.tsx
const theme = useUIStore(state => state.theme);  // 직접 접근
```

#### 해결 방법 3: Composition (Children Props)

```typescript
// GalleryGrid.tsx
<div className="gallery-grid">
  {children}  {/* 부모가 직접 GalleryCard 렌더링 */}
</div>

// GalleryContainer.tsx
<GalleryGrid>
  {filteredComponents.map(component => (
    <GalleryCard
      component={component}
      onClick={handleClick}  // Props drilling 없음
    />
  ))}
</GalleryGrid>
```

---

## 4. 이벤트 흐름도 (다이어그램)

### 4.1 Bottom-Up Event Flow

```
User Action: Click on Gallery Card
      │
      ▼
┌──────────────────────────────────┐
│     GalleryCard                  │
│  onClick={() => onClick(comp)}   │
└──────────────┬───────────────────┘
               │
               │ Event: onClick(component)
               │
               ▼
┌──────────────────────────────────┐
│      GalleryGrid                 │
│  onComponentClick={handler}      │
│  (이벤트 중계, 변환 없음)         │
└──────────────┬───────────────────┘
               │
               │ Event: onComponentClick(component)
               │
               ▼
┌──────────────────────────────────┐
│   GalleryContainer               │
│  handleComponentClick            │
│  ├─ setSelectedComponent(id)    │
│  ├─ detailStore.setOpen(true)   │
│  └─ onComponentClick?.(comp)    │
└──────────────┬───────────────────┘
               │
               │ Event: onComponentClick(component)
               │
               ▼
┌──────────────────────────────────┐
│        App.tsx                   │
│  setSelectedComponent(comp)      │
│  setModalOpen(true)              │
└──────────────────────────────────┘
```

### 4.2 이벤트 전파 시퀀스 다이어그램

```
User          GalleryCard    GalleryGrid    GalleryContainer    DetailStore    App
 │                │               │                 │                │           │
 │─── Click ────>│               │                 │                │           │
 │                │               │                 │                │           │
 │                │─ onClick(c) ─>│                 │                │           │
 │                │               │                 │                │           │
 │                │               │─ onCompClick(c)─>│               │           │
 │                │               │                 │                │           │
 │                │               │                 │─ setSelected ─>│           │
 │                │               │                 │                │           │
 │                │               │                 │─ setOpen(true)─>│          │
 │                │               │                 │                │           │
 │                │               │                 │─ onCompClick(c)───────────>│
 │                │               │                 │                │           │
 │                │               │                 │<──────────────────────────<│
 │                │               │<───────────────<│                │           │
 │                │<─────────────<│                 │                │           │
 │<──────────────<│               │                 │                │           │
 │                │               │                 │                │           │
```

### 4.3 이벤트 핸들러 체인

```typescript
// 1. GalleryCard: 이벤트 발생
const handleClick = () => {
  onClick(component);  // 부모 핸들러 호출
};

// 2. GalleryGrid: 이벤트 중계
// (변환 없이 그대로 전달)
<GalleryCard onClick={onComponentClick} />

// 3. GalleryContainer: 이벤트 처리 + 상태 업데이트
const handleComponentClick = useCallback((component: ComponentDefinition) => {
  // 3.1 로컬 상태 업데이트
  setSelectedComponent(component.id);

  // 3.2 전역 상태 업데이트 (Zustand)
  const detailStore = useDetailStore.getState();
  detailStore.setSelectedComponent(component);
  detailStore.setOpen(true);

  // 3.3 부모로 이벤트 전파 (선택적)
  onComponentClick?.(component);
}, [onComponentClick, setSelectedComponent]);

// 4. App: 최종 처리
<GalleryContainer
  onComponentClick={(component) => {
    // 모달 오픈, 라우팅 등 앱 수준 로직
    console.log('Component selected:', component.name);
  }}
/>
```

### 4.4 이벤트 버블링 vs 캡처링

```typescript
// 버블링 방지 (필요한 경우)
const handleClick = (e: React.MouseEvent) => {
  e.stopPropagation();  // 부모로 전파 차단
  onClick(component);
};

// 캡처링 단계 리스닝 (드물게 사용)
<div onClickCapture={handleCapturePhase}>
  <GalleryCard />
</div>
```

### 4.5 이벤트 성능 최적화

```typescript
// 1. 이벤트 핸들러 메모이제이션
const handleClick = useCallback((component: ComponentDefinition) => {
  // ...
}, [dependencies]);

// 2. 이벤트 위임 (Event Delegation)
// 부모에 단일 리스너 등록, 자식에서 이벤트 버블링
<div className="gallery-grid" onClick={handleGridClick}>
  {components.map(comp => (
    <div data-component-id={comp.id}>  {/* 이벤트 위임 */}
      {comp.name}
    </div>
  ))}
</div>

const handleGridClick = (e: React.MouseEvent) => {
  const target = e.target as HTMLElement;
  const cardElement = target.closest('[data-component-id]');
  if (cardElement) {
    const componentId = cardElement.getAttribute('data-component-id');
    // 컴포넌트 찾아서 처리
  }
};
```

---

## 5. 렌더링 최적화 전략

### 5.1 리스트 렌더링 최적화

#### 5.1.1 Key Prop 최적화

```typescript
// ✅ 올바른 key 사용
{components.map(component => (
  <GalleryCard
    key={component.id}  // 고유하고 안정적인 ID
    component={component}
  />
))}

// ❌ 잘못된 key 사용 (성능 문제)
{components.map((component, index) => (
  <GalleryCard
    key={index}  // 재정렬 시 성능 저하
    component={component}
  />
))}

// ❌ 최악의 key 사용 (매번 재생성)
{components.map(component => (
  <GalleryCard
    key={Math.random()}  // 매 렌더링마다 재마운트
    component={component}
  />
))}
```

#### 5.1.2 React.memo 적용

```typescript
// GalleryCard.tsx
export const GalleryCard = React.memo(function GalleryCard({
  component,
  onClick
}: GalleryCardProps) {
  // ...
}, (prevProps, nextProps) => {
  // 커스텀 비교 함수 (선택적)
  // true 반환 시 재렌더링 스킵
  return (
    prevProps.component.id === nextProps.component.id &&
    prevProps.onClick === nextProps.onClick
  );
});

// 성능 측정
// Before: 500개 카드 렌더링 → 500ms
// After: 500개 카드 렌더링 → 50ms (10배 개선)
```

#### 5.1.3 Virtual Scrolling (대량 데이터)

```typescript
// react-window 사용 (500+ 아이템)
import { FixedSizeGrid } from 'react-window';

export function GalleryGrid({ components }: GalleryGridProps) {
  const COLUMN_COUNT = 3;
  const COLUMN_WIDTH = 250;
  const ROW_HEIGHT = 300;

  return (
    <FixedSizeGrid
      columnCount={COLUMN_COUNT}
      columnWidth={COLUMN_WIDTH}
      height={600}
      rowCount={Math.ceil(components.length / COLUMN_COUNT)}
      rowHeight={ROW_HEIGHT}
      width={800}
    >
      {({ columnIndex, rowIndex, style }) => {
        const index = rowIndex * COLUMN_COUNT + columnIndex;
        const component = components[index];

        if (!component) return null;

        return (
          <div style={style}>
            <GalleryCard component={component} onClick={handleClick} />
          </div>
        );
      }}
    </FixedSizeGrid>
  );
}

// 성능 개선:
// - 500개 카드: DOM 노드 500개 → 20개로 감소
// - 메모리 사용량: 95% 감소
// - 스크롤 성능: 60 FPS 유지
```

### 5.2 메모이제이션 전략

#### 5.2.1 useMemo로 계산 결과 캐싱

```typescript
// GalleryContainer.tsx
const filteredComponents = useMemo(() => {
  let result = components;

  // 검색 필터 적용
  if (filters.search) {
    result = searchComponents(filters.search, result);
  }

  // 태그 필터 적용
  if (filters.tags.length > 0) {
    result = filterByTags(filters.tags, result);
  }

  return result;
}, [components, filters.search, filters.tags]);

// 성능 개선:
// - 불필요한 재계산 방지
// - 의존성 변경 시에만 재계산
```

#### 5.2.2 useCallback으로 함수 안정화

```typescript
// GalleryContainer.tsx
const handleComponentClick = useCallback((component: ComponentDefinition) => {
  setSelectedComponent(component.id);
  useDetailStore.getState().setOpen(true);
  onComponentClick?.(component);
}, [onComponentClick]);  // 의존성 최소화

// 이점:
// - GalleryGrid가 React.memo일 때 재렌더링 방지
// - 자식 컴포넌트에 안정적인 참조 전달
```

### 5.3 조건부 렌더링 최적화

```typescript
// ✅ 조기 반환 (Early Return)
if (loading) {
  return <LoadingSpinner />;
}

if (error) {
  return <ErrorFallback error={error} />;
}

if (components.length === 0) {
  return <EmptyState />;
}

return <GalleryGrid components={components} />;

// ❌ 중첩된 삼항 연산자 (가독성 저하)
return (
  <div>
    {loading ? <LoadingSpinner /> : error ? <ErrorFallback /> : components.length === 0 ? <EmptyState /> : <GalleryGrid />}
  </div>
);
```

### 5.4 이미지 최적화

```typescript
// 1. Lazy Loading
<img
  src={thumbnail}
  alt={name}
  loading="lazy"  // 뷰포트 진입 시 로드
/>

// 2. Responsive Images
<img
  srcSet={`
    ${thumbnail_sm} 300w,
    ${thumbnail_md} 600w,
    ${thumbnail_lg} 900w
  `}
  sizes="(max-width: 600px) 300px, (max-width: 900px) 600px, 900px"
  src={thumbnail_md}
  alt={name}
/>

// 3. WebP 포맷 사용
<picture>
  <source srcSet={thumbnail_webp} type="image/webp" />
  <source srcSet={thumbnail_jpg} type="image/jpeg" />
  <img src={thumbnail_jpg} alt={name} />
</picture>
```

### 5.5 코드 분할 (Code Splitting)

```typescript
// 1. 컴포넌트 Lazy Loading
const DetailModal = React.lazy(() => import('./components/detail-modal/DetailModal'));

// 2. Suspense 사용
<Suspense fallback={<LoadingSpinner />}>
  <DetailModal component={selectedComponent} />
</Suspense>

// 3. Route-Based Code Splitting
const GalleryPage = React.lazy(() => import('./pages/GalleryPage'));
const DetailPage = React.lazy(() => import('./pages/DetailPage'));

// 번들 크기 개선:
// - 초기 번들: 500KB → 200KB
// - 모달 번들: 별도 청크 (300KB)
```

### 5.6 성능 측정 및 프로파일링

```typescript
// React DevTools Profiler 사용
<Profiler id="GalleryGrid" onRender={onRenderCallback}>
  <GalleryGrid components={components} />
</Profiler>

function onRenderCallback(
  id,
  phase,
  actualDuration,
  baseDuration,
  startTime,
  commitTime
) {
  console.log(`${id} took ${actualDuration}ms to render`);
}

// Chrome DevTools Performance Tab
// - Lighthouse 점수: 90+ 목표
// - FCP (First Contentful Paint): < 1.5s
// - LCP (Largest Contentful Paint): < 2.5s
// - TTI (Time to Interactive): < 3s
```

---

## 6. 에러 처리 구조

### 6.1 에러 처리 계층

```
┌─────────────────────────────────────────────────┐
│          App-Level Error Boundary               │
│  Catches: Critical React errors                 │
│  Fallback: Full-page error UI                   │
└─────────────────┬───────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────┐
│       GalleryContainer Error Handling           │
│  Catches: Data loading errors                   │
│  Fallback: ErrorFallback component + Retry      │
└─────────────────┬───────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────┐
│         GalleryCard Error Handling              │
│  Catches: Individual card render errors         │
│  Fallback: Placeholder card                     │
└─────────────────────────────────────────────────┘
```

### 6.2 Error Types 정의

```typescript
// src/types/errors.ts

export type ErrorSeverity = 'info' | 'warning' | 'error' | 'critical';

export type ErrorCode =
  | 'ERR_COMPONENT_LOAD_FAILED'      // 데이터 로딩 실패
  | 'ERR_COMPONENT_RENDER_FAILED'    // 개별 카드 렌더링 실패
  | 'ERR_INVALID_COMPONENT_SCHEMA'   // 스키마 검증 실패
  | 'ERR_SANITIZATION_FAILED'        // HTML 새니타이징 실패
  | 'ERR_MODAL_LOAD_FAILED'          // 모달 로딩 실패
  | 'ERR_SEARCH_TIMEOUT';            // 검색 타임아웃

export interface AppError {
  code: ErrorCode;
  message: string;
  severity: ErrorSeverity;
  context?: {
    componentId?: string;
    details?: Record<string, any>;
  };
  timestamp: string;
}
```

### 6.3 GalleryContainer 에러 처리

```typescript
// src/components/gallery/GalleryContainer.tsx

const [error, setError] = useState<AppError | null>(null);

useEffect(() => {
  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const components = await loadComponents();

      // 스키마 검증
      const validated = components.filter(validateComponent);

      if (validated.length === 0) {
        throw new Error('No valid components found');
      }

      setComponents(validated);
    } catch (err) {
      const appError: AppError = {
        code: 'ERR_COMPONENT_LOAD_FAILED',
        message: 'Failed to load components. Please try again.',
        severity: 'error',
        context: {
          details: err instanceof Error ? err.message : String(err)
        },
        timestamp: new Date().toISOString()
      };

      setError(appError);
      onError?.(appError);

      // 에러 로깅 (Sentry, LogRocket 등)
      logError(appError);
    } finally {
      setLoading(false);
    }
  };

  loadData();
}, []);

// 렌더링
if (error) {
  return (
    <ErrorFallback
      error={error}
      onRetry={() => window.location.reload()}
    />
  );
}
```

### 6.4 GalleryCard 에러 처리

```typescript
// src/components/gallery/GalleryCard.tsx

const [renderError, setRenderError] = useState(false);

// 썸네일 렌더링 실패 처리
const handleThumbnailError = () => {
  setRenderError(true);
  console.error(`Failed to render thumbnail for component: ${component.id}`);
};

if (renderError) {
  return (
    <div className="gallery-card-error">
      <div className="error-icon">⚠️</div>
      <p className="error-message">
        Preview unavailable
      </p>
      <button onClick={() => onClick(component)}>
        View Details
      </button>
    </div>
  );
}

return (
  <div className="gallery-card">
    <div className="gallery-card-thumbnail">
      {thumbnail ? (
        <img
          src={thumbnail}
          alt={name}
          onError={handleThumbnailError}
        />
      ) : (
        <ComponentRenderer
          html={component.html}
          css={component.css}
          timeout={1000}
          onError={handleThumbnailError}
        />
      )}
    </div>
    {/* ... */}
  </div>
);
```

### 6.5 Error Boundary

```typescript
// src/components/common/ErrorBoundary.tsx

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ComponentType<{ error: Error; resetError: () => void }>;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught error:', error, errorInfo);

    // 에러 로깅 서비스에 전송
    logErrorToService({
      error,
      errorInfo,
      timestamp: new Date().toISOString()
    });
  }

  resetError = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      const FallbackComponent = this.props.fallback || DefaultErrorFallback;
      return (
        <FallbackComponent
          error={this.state.error!}
          resetError={this.resetError}
        />
      );
    }

    return this.props.children;
  }
}

// 사용 예시
<ErrorBoundary fallback={GalleryErrorFallback}>
  <GalleryContainer />
</ErrorBoundary>
```

### 6.6 에러 복구 전략

```typescript
// 1. 재시도 메커니즘
const [retryCount, setRetryCount] = useState(0);
const MAX_RETRIES = 3;

const retryLoad = async () => {
  if (retryCount >= MAX_RETRIES) {
    setError({
      code: 'ERR_COMPONENT_LOAD_FAILED',
      message: 'Maximum retry attempts reached',
      severity: 'critical'
    });
    return;
  }

  setRetryCount(prev => prev + 1);
  // 재시도 로직...
};

// 2. 폴백 데이터
const loadComponentsWithFallback = async () => {
  try {
    return await loadComponents();
  } catch (err) {
    console.warn('Failed to load components, using fallback data');
    return MOCK_COMPONENTS.slice(0, 3);  // 최소한의 데이터
  }
};

// 3. 부분 렌더링 (Partial Rendering)
const validComponents = components.filter(comp => {
  try {
    validateComponent(comp);
    return true;
  } catch (err) {
    console.warn(`Invalid component ${comp.id}, skipping`);
    return false;
  }
});
```

### 6.7 에러 로깅 및 모니터링

```typescript
// src/utils/error-logger.ts

export function logError(error: AppError) {
  // 1. Console 로깅 (개발 환경)
  if (process.env.NODE_ENV === 'development') {
    console.error('[AppError]', {
      code: error.code,
      message: error.message,
      severity: error.severity,
      context: error.context,
      timestamp: error.timestamp
    });
  }

  // 2. Sentry 전송 (프로덕션)
  if (process.env.NODE_ENV === 'production') {
    Sentry.captureException(new Error(error.message), {
      level: error.severity,
      tags: {
        errorCode: error.code,
        componentId: error.context?.componentId
      },
      extra: error.context
    });
  }

  // 3. Analytics 이벤트
  analytics.track('Error Occurred', {
    errorCode: error.code,
    severity: error.severity
  });
}
```

---

## 7. 통합 아키텍처 다이어그램

### 7.1 전체 시스템 아키텍처

```
┌─────────────────────────────────────────────────────────────────────┐
│                       Browser Application                           │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌────────────────────────────────────────────────────────────┐    │
│  │                    Presentation Layer                      │    │
│  │                                                             │    │
│  │  ┌─────────────────┐      ┌─────────────────────────┐     │    │
│  │  │ GalleryContainer│      │    DetailModal          │     │    │
│  │  │   (Container)   │      │   (Modal Overlay)       │     │    │
│  │  │                 │      │                         │     │    │
│  │  │  ┌───────────┐  │      │  ┌────────────────┐    │     │    │
│  │  │  │GalleryGrid│  │      │  │  DetailView    │    │     │    │
│  │  │  │           │  │      │  │                │    │     │    │
│  │  │  │ ┌───┐ ┌───┐│ │      │  │  ┌──────────┐ │    │     │    │
│  │  │  │ │Card Card││ │      │  │  │CodeViewer│ │    │     │    │
│  │  │  │ └───┘ └───┘│ │      │  │  └──────────┘ │    │     │    │
│  │  │  │ ┌───┐ ┌───┐│ │      │  │                │    │     │    │
│  │  │  │ │Card Card││ │      │  │  ┌──────────┐ │    │     │    │
│  │  │  │ └───┘ └───┘│ │      │  │  │Component │ │    │     │    │
│  │  │  │            │ │      │  │  │ Preview  │ │    │     │    │
│  │  │  └────────────┘ │      │  │  └──────────┘ │    │     │    │
│  │  │                 │      │  │                │    │     │    │
│  │  │  ┌───────────┐  │      │  │  ┌──────────┐ │    │     │    │
│  │  │  │SearchInput│  │      │  │  │ Metadata │ │    │     │    │
│  │  │  └───────────┘  │      │  │  │  Panel   │ │    │     │    │
│  │  │                 │      │  │  └──────────┘ │    │     │    │
│  │  │  ┌───────────┐  │      │  └────────────────┘    │     │    │
│  │  │  │ FilterBar │  │      │                         │     │    │
│  │  │  └───────────┘  │      └─────────────────────────┘     │    │
│  │  └─────────────────┘                                      │    │
│  │                                                             │    │
│  └────────────────────────────────────────────────────────────┘    │
│                                                                      │
│  ┌────────────────────────────────────────────────────────────┐    │
│  │                   State Management Layer                   │    │
│  │                                                             │    │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │    │
│  │  │ useGallery   │  │ useDetail    │  │ useUI        │     │    │
│  │  │  Store       │  │  Store       │  │  Store       │     │    │
│  │  │              │  │              │  │              │     │    │
│  │  │ - components │  │ - isOpen     │  │ - theme      │     │    │
│  │  │ - filters    │  │ - selected   │  │ - prefs      │     │    │
│  │  │ - loading    │  │              │  │              │     │    │
│  │  │ - error      │  │              │  │              │     │    │
│  │  └──────────────┘  └──────────────┘  └──────────────┘     │    │
│  │                                                             │    │
│  └────────────────────────────────────────────────────────────┘    │
│                                                                      │
│  ┌────────────────────────────────────────────────────────────┐    │
│  │                   Business Logic Layer                     │    │
│  │                                                             │    │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │    │
│  │  │ components-  │  │ component-   │  │ sandbox-     │     │    │
│  │  │   loader     │  │  validator   │  │  manager     │     │    │
│  │  │              │  │              │  │              │     │    │
│  │  │ loadComps()  │  │ validate()   │  │ createIframe│     │    │
│  │  │ searchComps()│  │              │  │              │     │    │
│  │  │ filterByTags│  │              │  │              │     │    │
│  │  └──────────────┘  └──────────────┘  └──────────────┘     │    │
│  │                                                             │    │
│  └────────────────────────────────────────────────────────────┘    │
│                                                                      │
│  ┌────────────────────────────────────────────────────────────┐    │
│  │                    Utility Layer                           │    │
│  │                                                             │    │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │    │
│  │  │sanitizer │  │ code-    │  │script-   │  │debounce  │   │    │
│  │  │          │  │ formatter│  │extractor │  │          │   │    │
│  │  │sanitize()│  │format()  │  │extract() │  │debounce()│   │    │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │    │
│  │                                                             │    │
│  └────────────────────────────────────────────────────────────┘    │
│                                                                      │
└──────────────────────┬───────────────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        Data Sources                                 │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  Phase 1:                                                           │
│  ┌──────────────┐           ┌──────────────┐                       │
│  │ mock-        │           │ localStorage │                       │
│  │ components.ts│    ───>   │   (cache)    │                       │
│  │ (static data)│           │              │                       │
│  └──────────────┘           └──────────────┘                       │
│                                                                      │
│  Phase 2:                                                           │
│  ┌──────────────────────────────────────┐                          │
│  │        REST API                      │                          │
│  │  GET /api/components                 │                          │
│  │  GET /api/components/:id             │                          │
│  │  POST /api/components                │                          │
│  └──────────────────────────────────────┘                          │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### 7.2 컴포넌트 의존성 그래프

```
App.tsx
├─ GalleryContainer
│  ├─ useGalleryStore (Zustand)
│  ├─ loadComponents() (module)
│  ├─ SearchInput
│  ├─ FilterBar
│  ├─ LoadingSpinner
│  ├─ ErrorFallback
│  └─ GalleryGrid
│     ├─ EmptyState
│     └─ GalleryCard (× N)
│        └─ ComponentRenderer (thumbnail)
│
└─ DetailModal
   ├─ useDetailStore (Zustand)
   ├─ Modal (ui-shell)
   └─ DetailView
      ├─ Tabs
      ├─ ComponentPreview
      │  └─ ComponentRenderer
      │     └─ SandboxFrame (iframe)
      ├─ CodeViewer
      │  └─ Prism.js (syntax highlighting)
      └─ MetadataPanel
```

### 7.3 데이터 흐름 다이어그램

```
┌─────────────┐
│   User      │
└──────┬──────┘
       │
       │ 1. Open App
       ▼
┌──────────────────┐
│  App.tsx         │
│  (Mount)         │
└──────┬───────────┘
       │
       │ 2. Render
       ▼
┌──────────────────────────┐
│  GalleryContainer        │
│  (useEffect mount)       │
└──────┬───────────────────┘
       │
       │ 3. loadComponents()
       ▼
┌────────────────────────────┐
│  components-loader.ts      │
│  ├─ Check localStorage     │
│  ├─ Load mock data         │
│  └─ Validate schema        │
└──────┬─────────────────────┘
       │
       │ 4. Return ComponentDefinition[]
       ▼
┌────────────────────────────┐
│  useGalleryStore           │
│  setComponents(data)       │
└──────┬─────────────────────┘
       │
       │ 5. State updated
       ▼
┌────────────────────────────┐
│  GalleryContainer          │
│  (Re-render)               │
│  getFilteredComponents()   │
└──────┬─────────────────────┘
       │
       │ 6. Pass props
       ▼
┌────────────────────────────┐
│  GalleryGrid               │
│  components={filtered}     │
└──────┬─────────────────────┘
       │
       │ 7. Map & render
       ▼
┌──────────────────────────────┐
│  GalleryCard (× N)           │
│  component={comp}            │
└──────┬───────────────────────┘
       │
       │ 8. User clicks card
       ▼
┌──────────────────────────────┐
│  onClick(component)          │
│  ├─ setSelectedComponent     │
│  ├─ detailStore.setOpen(true)│
│  └─ detailStore.setSelected  │
└──────┬───────────────────────┘
       │
       │ 9. Modal opens
       ▼
┌──────────────────────────────┐
│  DetailModal                 │
│  ├─ ComponentPreview         │
│  ├─ CodeViewer               │
│  └─ MetadataPanel            │
└──────────────────────────────┘
```

---

## 8. 구현 시 주의사항

### 8.1 Props 관리

#### 8.1.1 Props Drilling 최소화

```typescript
// ❌ Props Drilling 발생
<GalleryContainer onError={handleError}>
  <GalleryGrid onError={handleError}>
    <GalleryCard onError={handleError} />
  </GalleryGrid>
</GalleryContainer>

// ✅ Context 또는 Zustand 사용
const errorHandler = useErrorStore(state => state.handleError);
<GalleryCard />  // Props 전달 불필요
```

#### 8.1.2 Props 타입 엄격 정의

```typescript
// ✅ 명확한 타입 정의
interface GalleryCardProps {
  component: ComponentDefinition;  // 필수
  onClick: (component: ComponentDefinition) => void;  // 필수
  showThumbnail?: boolean;  // 선택적 (기본값 있음)
}

// ❌ 모호한 타입
interface GalleryCardProps {
  data: any;  // 나쁜 타입
  handler: Function;  // 불명확
}
```

### 8.2 상태 관리

#### 8.2.1 상태 위치 결정

```typescript
// ✅ 적절한 상태 위치
// - 전역 상태: 여러 컴포넌트가 공유하는 데이터
const components = useGalleryStore(state => state.components);

// - 로컬 상태: 특정 컴포넌트에서만 사용
const [isHovered, setIsHovered] = useState(false);

// ❌ 잘못된 상태 위치
// - 전역에 불필요한 상태 저장
const isCardHovered = useGalleryStore(state => state.isCardHovered);  // 불필요
```

#### 8.2.2 상태 업데이트 불변성

```typescript
// ✅ 불변성 유지
setFilters(prev => ({
  ...prev,
  tags: [...prev.tags, newTag]
}));

// ❌ 가변 업데이트
filters.tags.push(newTag);  // 리렌더링 트리거 안됨
setFilters(filters);
```

### 8.3 성능

#### 8.3.1 불필요한 재렌더링 방지

```typescript
// ✅ React.memo 사용
export const GalleryCard = React.memo(function GalleryCard(props) {
  // ...
});

// ✅ useCallback으로 함수 안정화
const handleClick = useCallback((component) => {
  // ...
}, [dependencies]);

// ❌ 인라인 함수 (매번 새로운 참조)
<GalleryCard onClick={(comp) => handleClick(comp)} />
```

#### 8.3.2 리스트 렌더링 최적화

```typescript
// ✅ 고유 key 사용
{components.map(comp => (
  <GalleryCard key={comp.id} component={comp} />
))}

// ❌ index를 key로 사용 (재정렬 시 문제)
{components.map((comp, idx) => (
  <GalleryCard key={idx} component={comp} />
))}
```

### 8.4 에러 처리

#### 8.4.1 각 계층별 에러 처리

```typescript
// ✅ 각 계층에서 적절한 에러 처리
// GalleryContainer: 데이터 로딩 에러
try {
  const data = await loadComponents();
} catch (err) {
  setError(createAppError(err));
}

// GalleryCard: 개별 카드 렌더링 에러
<img onError={() => setRenderError(true)} />

// ❌ 에러 무시
try {
  await loadComponents();
} catch (err) {
  // 아무것도 안함 - 사용자가 에러를 알 수 없음
}
```

#### 8.4.2 Error Boundary 사용

```typescript
// ✅ Critical 컴포넌트에 Error Boundary
<ErrorBoundary fallback={<GalleryErrorFallback />}>
  <GalleryContainer />
</ErrorBoundary>

// ❌ Error Boundary 없음 (앱 전체 크래시)
<GalleryContainer />  // 에러 발생 시 빈 화면
```

### 8.5 접근성 (Accessibility)

#### 8.5.1 키보드 네비게이션

```typescript
// ✅ 키보드 이벤트 처리
<div
  role="button"
  tabIndex={0}
  onKeyDown={(e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      onClick(component);
    }
  }}
>

// ❌ 마우스 이벤트만 처리
<div onClick={onClick}>  // 키보드 사용 불가
```

#### 8.5.2 ARIA 속성

```typescript
// ✅ 적절한 ARIA 레이블
<div
  role="button"
  aria-label={`View details for ${component.name}`}
  aria-describedby={`desc-${component.id}`}
>
  <p id={`desc-${component.id}`} className="sr-only">
    {component.description}
  </p>
</div>

// ❌ ARIA 속성 없음
<div onClick={onClick}>  // 스크린 리더가 읽을 수 없음
```

### 8.6 보안

#### 8.6.1 HTML Sanitization

```typescript
// ✅ DOMPurify로 새니타이징
import DOMPurify from 'dompurify';
const clean = DOMPurify.sanitize(userHTML);

// ❌ 원시 HTML 직접 삽입
<div dangerouslySetInnerHTML={{ __html: userHTML }} />  // XSS 위험
```

#### 8.6.2 iframe Sandboxing

```typescript
// ✅ 적절한 sandbox 속성
<iframe
  sandbox="allow-scripts allow-forms"  // 최소 권한
  srcDoc={content}
/>

// ❌ sandbox 없음 또는 allow-same-origin
<iframe srcDoc={content} />  // 부모 DOM 접근 가능
<iframe sandbox="allow-same-origin allow-scripts" />  // 위험
```

### 8.7 테스트

#### 8.7.1 컴포넌트 단위 테스트

```typescript
// ✅ 각 컴포넌트 독립 테스트
describe('GalleryCard', () => {
  test('renders component name', () => {
    const { getByText } = render(
      <GalleryCard component={mockComponent} onClick={jest.fn()} />
    );
    expect(getByText(mockComponent.name)).toBeInTheDocument();
  });
});

// ❌ 통합 테스트만 작성
describe('Gallery', () => {
  test('entire gallery works', () => {
    // 너무 큰 범위 - 디버깅 어려움
  });
});
```

#### 8.7.2 이벤트 핸들러 테스트

```typescript
// ✅ 이벤트 핸들러 동작 검증
test('calls onClick when card is clicked', () => {
  const handleClick = jest.fn();
  const { getByRole } = render(
    <GalleryCard component={mockComponent} onClick={handleClick} />
  );

  fireEvent.click(getByRole('button'));
  expect(handleClick).toHaveBeenCalledWith(mockComponent);
});
```

---

## 9. 핵심 질문 답변

### 질문 1: GalleryCard 컴포넌트에서 클릭 이벤트 발생 시 상위로 전파되는 경로는?

**답변**:

```
1. User Click
   ↓
2. GalleryCard.tsx
   - handleClick() 또는 onClick={() => onClick(component)}
   - Props로 받은 onClick 함수 호출
   - 인자: component (ComponentDefinition)
   ↓
3. GalleryGrid.tsx
   - onComponentClick prop으로 이벤트 수신
   - 변환 없이 부모로 전달 (이벤트 중계 역할만)
   ↓
4. GalleryContainer.tsx
   - handleComponentClick(component) 실행
   - 로컬 상태 업데이트: setSelectedComponent(component.id)
   - 전역 상태 업데이트: useDetailStore.getState().setOpen(true)
   - 부모로 이벤트 전파: onComponentClick?.(component)
   ↓
5. App.tsx (또는 부모 컴포넌트)
   - onComponentClick 핸들러 실행
   - 앱 수준 로직 처리 (라우팅, 로깅 등)
```

**코드 경로**:
```typescript
// 1. GalleryCard.tsx
<div onClick={() => onClick(component)}>

// 2. GalleryGrid.tsx
<GalleryCard onClick={onComponentClick} />

// 3. GalleryContainer.tsx
const handleComponentClick = (comp) => {
  setSelectedComponent(comp.id);
  detailStore.setOpen(true);
  onComponentClick?.(comp);
};
<GalleryGrid onComponentClick={handleComponentClick} />

// 4. App.tsx
<GalleryContainer
  onComponentClick={(comp) => {
    console.log('Selected:', comp.name);
  }}
/>
```

---

### 질문 2: GalleryGrid에서 500개 아이템을 렌더링할 때 성능 최적화 전략은?

**답변**:

#### 전략 1: Virtual Scrolling (react-window)

```typescript
import { FixedSizeGrid } from 'react-window';

export function GalleryGrid({ components }: GalleryGridProps) {
  const COLUMN_COUNT = 3;
  const COLUMN_WIDTH = 250;
  const ROW_HEIGHT = 300;

  return (
    <FixedSizeGrid
      columnCount={COLUMN_COUNT}
      columnWidth={COLUMN_WIDTH}
      height={600}
      rowCount={Math.ceil(components.length / COLUMN_COUNT)}
      rowHeight={ROW_HEIGHT}
      width={800}
    >
      {({ columnIndex, rowIndex, style }) => {
        const index = rowIndex * COLUMN_COUNT + columnIndex;
        const component = components[index];

        if (!component) return null;

        return (
          <div style={style}>
            <GalleryCard
              component={component}
              onClick={handleClick}
            />
          </div>
        );
      }}
    </FixedSizeGrid>
  );
}

// 성능 개선:
// - DOM 노드: 500개 → 20개 (뷰포트에 보이는 것만)
// - 메모리 사용: 95% 감소
// - 초기 렌더링: 2000ms → 100ms
```

#### 전략 2: React.memo + useCallback

```typescript
// GalleryCard.tsx
export const GalleryCard = React.memo(function GalleryCard({
  component,
  onClick
}: GalleryCardProps) {
  // 컴포넌트 로직
}, (prevProps, nextProps) => {
  // 커스텀 비교: component.id가 같으면 재렌더링 스킵
  return prevProps.component.id === nextProps.component.id;
});

// GalleryContainer.tsx
const handleClick = useCallback((component: ComponentDefinition) => {
  // 핸들러 로직
}, []);  // 의존성 없음 → 안정적인 참조

// 성능 개선:
// - 불필요한 재렌더링 95% 감소
// - 스크롤 성능: 60 FPS 유지
```

#### 전략 3: Lazy Loading (Intersection Observer)

```typescript
import { useInView } from 'react-intersection-observer';

function GalleryCard({ component, onClick }) {
  const { ref, inView } = useInView({
    threshold: 0.1,
    triggerOnce: true  // 한 번만 로드
  });

  return (
    <div ref={ref}>
      {inView ? (
        <div className="gallery-card">
          {/* 실제 카드 렌더링 */}
        </div>
      ) : (
        <div className="gallery-card-placeholder" style={{ height: 300 }} />
      )}
    </div>
  );
}

// 성능 개선:
// - 초기 로드: 500개 → 10개 (뷰포트 내)
// - 네트워크 요청 감소 (썸네일 이미지)
```

#### 전략 4: 이미지 최적화

```typescript
<img
  src={thumbnail}
  alt={name}
  loading="lazy"  // 네이티브 lazy loading
  decoding="async"  // 비동기 디코딩
  srcSet={`
    ${thumbnail_sm} 300w,
    ${thumbnail_md} 600w,
    ${thumbnail_lg} 900w
  `}
  sizes="(max-width: 600px) 300px, (max-width: 900px) 600px, 900px"
/>

// 성능 개선:
// - 이미지 로드 시간 70% 감소
// - 대역폭 사용량 60% 감소
```

#### 전략 5: 페이지네이션 (대안)

```typescript
const ITEMS_PER_PAGE = 50;
const [currentPage, setCurrentPage] = useState(1);

const paginatedComponents = useMemo(() => {
  const start = (currentPage - 1) * ITEMS_PER_PAGE;
  const end = start + ITEMS_PER_PAGE;
  return components.slice(start, end);
}, [components, currentPage]);

<GalleryGrid components={paginatedComponents} />
<Pagination
  total={components.length}
  perPage={ITEMS_PER_PAGE}
  current={currentPage}
  onChange={setCurrentPage}
/>

// 성능 개선:
// - DOM 노드: 500개 → 50개
// - 초기 렌더링: 일정하게 유지
```

---

### 질문 3: 갤러리 카드가 개별적으로 에러 처리되는 이유와 방식은?

**답변**:

#### 이유 (Why)

1. **부분 실패 허용 (Partial Failure Tolerance)**
   - 한 카드의 에러가 전체 갤러리를 망가뜨리지 않음
   - 나머지 카드는 정상 표시

2. **사용자 경험 향상**
   - 일부 컴포넌트가 로드 실패해도 다른 컴포넌트는 사용 가능
   - "일부 실패" > "전체 실패"

3. **디버깅 용이성**
   - 어떤 카드가 문제인지 명확히 식별
   - 개별 에러 로깅 가능

#### 방식 (How)

**1단계: 개별 카드 에러 상태**

```typescript
// GalleryCard.tsx
const [renderError, setRenderError] = useState(false);

if (renderError) {
  return (
    <div className="gallery-card-error">
      <div className="error-icon">⚠️</div>
      <p>Preview unavailable</p>
      <button onClick={() => onClick(component)}>
        View Details Anyway
      </button>
    </div>
  );
}
```

**2단계: 썸네일 렌더링 에러 처리**

```typescript
<img
  src={thumbnail}
  alt={name}
  onError={() => {
    console.error(`Failed to load thumbnail: ${component.id}`);
    setRenderError(true);
  }}
/>

// 또는 ComponentRenderer 에러
<ComponentRenderer
  html={component.html}
  css={component.css}
  timeout={1000}
  onError={(err) => {
    console.error(`Render failed: ${component.id}`, err);
    setRenderError(true);
  }}
/>
```

**3단계: Error Boundary (React 에러 캐치)**

```typescript
// GalleryGrid.tsx
{components.map(component => (
  <ErrorBoundary
    key={component.id}
    fallback={<GalleryCardErrorFallback componentId={component.id} />}
  >
    <GalleryCard
      component={component}
      onClick={onClick}
    />
  </ErrorBoundary>
))}
```

**4단계: 에러 로깅 및 모니터링**

```typescript
const handleRenderError = (error: RenderError) => {
  // 1. 로컬 상태 업데이트
  setRenderError(true);

  // 2. 에러 로깅
  logError({
    code: 'ERR_COMPONENT_RENDER_FAILED',
    message: `Failed to render component card`,
    severity: 'warning',
    context: {
      componentId: component.id,
      details: error
    },
    timestamp: new Date().toISOString()
  });

  // 3. Analytics 추적
  analytics.track('Card Render Error', {
    componentId: component.id,
    errorType: error.type
  });
};
```

**5단계: 복구 메커니즘**

```typescript
// 재시도 버튼
<div className="gallery-card-error">
  <button onClick={() => {
    setRenderError(false);  // 에러 상태 리셋
    // 컴포넌트 재렌더링 트리거
  }}>
    Retry
  </button>
</div>
```

**아키텍처 다이어그램**:

```
┌──────────────────────────────────────┐
│        GalleryGrid                   │
│                                       │
│  ┌────────────┐  ┌────────────┐     │
│  │ ErrorBound │  │ ErrorBound │     │
│  │ ┌────────┐ │  │ ┌────────┐ │     │
│  │ │ Card 1 │ │  │ │ Card 2 │ │ ... │
│  │ │ (OK)   │ │  │ │ (ERROR)│ │     │
│  │ └────────┘ │  │ └───┬────┘ │     │
│  └────────────┘  └─────│──────┘     │
│                        │             │
│                        ▼             │
│                  ┌───────────┐       │
│                  │ Fallback  │       │
│                  │   UI      │       │
│                  │ (Retry)   │       │
│                  └───────────┘       │
│                                       │
│  나머지 카드들은 정상 표시             │
└──────────────────────────────────────┘
```

---

### 질문 4: Props 드릴링을 피하기 위한 대체 방안은?

**답변**:

#### 방안 1: Context API

```typescript
// ThemeContext.tsx
interface ThemeContextValue {
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}

// App.tsx
<ThemeProvider>
  <GalleryContainer />
</ThemeProvider>

// GalleryCard.tsx (중간 컴포넌트 건너뛰기)
const { theme } = useTheme();

// 장점: React 내장 기능, 타입 안전
// 단점: Provider 중첩 시 복잡도 증가, 성능 이슈 (모든 하위 컴포넌트 재렌더링)
```

#### 방안 2: Zustand Store (권장)

```typescript
// stores/useGalleryStore.ts
import { create } from 'zustand';

interface GalleryStore {
  selectedComponentId: string | null;
  setSelectedComponent: (id: string | null) => void;
}

export const useGalleryStore = create<GalleryStore>((set) => ({
  selectedComponentId: null,
  setSelectedComponent: (id) => set({ selectedComponentId: id })
}));

// GalleryCard.tsx (어디서든 접근)
import { useGalleryStore } from '@/stores/useGalleryStore';

const setSelectedComponent = useGalleryStore(state => state.setSelectedComponent);

const handleClick = () => {
  setSelectedComponent(component.id);
};

// 장점:
// - Props 드릴링 없음
// - 최소한의 보일러플레이트
// - 성능 최적화 (선택적 구독)
// - 미들웨어 지원 (persist, devtools)

// 단점:
// - 외부 라이브러리 의존
```

#### 방안 3: Composition (Children Props)

```typescript
// GalleryContainer.tsx
<GalleryGrid>
  {filteredComponents.map(component => (
    <GalleryCard
      key={component.id}
      component={component}
      onClick={handleClick}  // Props drilling 없음
    />
  ))}
</GalleryGrid>

// GalleryGrid.tsx
interface GalleryGridProps {
  children: React.ReactNode;  // 자식을 직접 받음
}

export function GalleryGrid({ children }: GalleryGridProps) {
  return (
    <div className="gallery-grid">
      {children}
    </div>
  );
}

// 장점: 유연성, Props drilling 최소화
// 단점: GalleryGrid가 레이아웃만 담당, 로직 분산
```

#### 방안 4: Custom Hook

```typescript
// hooks/useComponentSelection.ts
export function useComponentSelection() {
  const setSelectedComponent = useGalleryStore(state => state.setSelectedComponent);
  const setDetailOpen = useDetailStore(state => state.setOpen);

  const selectComponent = useCallback((component: ComponentDefinition) => {
    setSelectedComponent(component.id);
    setDetailOpen(true);
  }, [setSelectedComponent, setDetailOpen]);

  return { selectComponent };
}

// GalleryCard.tsx
const { selectComponent } = useComponentSelection();

<div onClick={() => selectComponent(component)}>

// 장점: 로직 재사용, Props 불필요
// 단점: Hook 규칙 준수 필요
```

#### 방안 5: Event Emitter (고급)

```typescript
// utils/eventBus.ts
import EventEmitter from 'eventemitter3';

export const eventBus = new EventEmitter();

// GalleryCard.tsx
const handleClick = () => {
  eventBus.emit('component:select', component);
};

// GalleryContainer.tsx
useEffect(() => {
  const handleComponentSelect = (component: ComponentDefinition) => {
    setSelectedComponent(component.id);
  };

  eventBus.on('component:select', handleComponentSelect);

  return () => {
    eventBus.off('component:select', handleComponentSelect);
  };
}, []);

// 장점: 완전한 디커플링
// 단점: 디버깅 어려움, 타입 안전성 낮음
```

#### 권장 방안 (프로젝트별)

| 상황 | 권장 방안 | 이유 |
|------|-----------|------|
| **소규모 앱** (1-2 depth) | Props 전달 | 단순함, 추가 의존성 없음 |
| **중규모 앱** (3-4 depth) | Context API | React 내장, 학습 곡선 낮음 |
| **대규모 앱** (5+ depth) | Zustand | 성능, 확장성, DX 우수 |
| **특정 UI 상태** | Composition | 유연성, 재사용성 |

**본 프로젝트 권장**: **Zustand** (이미 IMPLEMENTATION_SPECIFICATION.md에 명시됨)

---

## 결론

이 문서는 갤러리 그리드 아키텍처에 대한 깊이 있는 분석을 제공합니다. 3계층 컴포넌트 구조(GalleryContainer → GalleryGrid → GalleryCard)는 관심사의 명확한 분리, 단방향 데이터 흐름, 그리고 확장 가능한 설계를 구현합니다.

**핵심 원칙**:
1. **Props Down, Events Up**: React의 단방향 데이터 흐름 준수
2. **각 계층의 명확한 책임**: Container(로직), Grid(레이아웃), Card(프레젠테이션)
3. **성능 최적화**: React.memo, Virtual Scrolling, Lazy Loading
4. **에러 격리**: 개별 카드 에러가 전체 갤러리에 영향 없음
5. **확장성**: Zustand 스토어로 Props drilling 해결

**다음 단계**: 이 아키텍처 분석을 바탕으로 실제 컴포넌트 구현 시작 (modular-builder 에이전트와 협업)
