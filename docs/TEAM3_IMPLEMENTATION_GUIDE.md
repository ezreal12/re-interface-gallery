# 팀3: 상태관리 확장 & Mock 제거 & 동적 렌더링 통합 - 구현 가이드

> **작업 상태**: ✅ 구현 완료
> **작성일**: 2025-12-07
> **담당팀**: 팀3 (상태관리 및 통합)

---

## 📋 작업 개요

이 문서는 팀3의 구현 결과를 정리합니다.

### 주요 변경사항

1. ✅ **Zustand Store 확장** - `addComponent`, `removeComponent`, `updateComponent` 액션 추가
2. ✅ **Mock 데이터 관리** - `mock-disable.ts` 모듈 생성
3. ✅ **GalleryContainer 통합** - InputForm 연동 준비 완료
4. ✅ **통합 훅 생성** - `useComponentHandlers` 훅으로 InputForm과 상태관리 연결

---

## 🔧 구현 상세

### 1. useGalleryStore 확장 (src/hooks/useGalleryStore.ts)

#### 새로운 액션 추가

```typescript
// 단일 컴포넌트 추가
addComponent: (component: ComponentMetadata) => void;

// 단일 컴포넌트 삭제
removeComponent: (id: string) => void;

// 단일 컴포넌트 업데이트
updateComponent: (id: string, updates: Partial<ComponentMetadata>) => void;

// 여러 컴포넌트 배치 추가
addComponents: (components: ComponentMetadata[]) => void;
```

#### 구현 특징

- **중복 ID 검사**: `addComponent`는 이미 존재하는 ID를 체크
- **자동 updatedAt**: `updateComponent`는 자동으로 `updatedAt` 설정
- **배치 작업 지원**: `addComponents`는 여러 컴포넌트를 한번에 추가
- **타입 안정성**: Zustand devtools 통합으로 디버깅 용이

#### 사용 예시

```typescript
const { addComponent, removeComponent, updateComponent } = useGalleryStore();

// 새 컴포넌트 추가
const newComponent: ComponentMetadata = {
  id: '550e8400-e29b-41d4-a716-446655440099',
  name: 'My Button',
  description: 'A custom button component',
  author: 'John Doe',
  category: 'button',
  tags: ['button', 'interactive'],
  html: '<button>Click me</button>',
  css: 'button { padding: 10px; }',
  createdAt: new Date().toISOString(),
  thumbnail: 'data:image/...',
};

addComponent(newComponent);

// 컴포넌트 삭제
removeComponent('550e8400-e29b-41d4-a716-446655440099');

// 컴포넌트 업데이트
updateComponent('550e8400-e29b-41d4-a716-446655440099', {
  name: 'Updated Button',
  description: 'An updated button component',
});
```

---

### 2. Mock 데이터 관리 (src/modules/mock-disable.ts)

#### 기능

- **환경 변수 기반 제어**: `REACT_APP_USE_MOCK_DATA` 환경 변수로 Mock 활성화/비활성화
- **초기 로드 수 제어**: `REACT_APP_INITIAL_MOCK_COUNT` 환경 변수로 초기 로드 컴포넌트 수 설정
- **조건부 로드**: Mock 데이터가 필요한 경우만 로드

#### 환경 변수 설정

```bash
# .env.local 또는 .env 파일
REACT_APP_USE_MOCK_DATA=false
REACT_APP_INITIAL_MOCK_COUNT=0
```

#### 사용 예시

```typescript
import {
  loadMockDataConditionally,
  isMockDataEnabled,
  canLoadInitialMockData
} from '../modules/mock-disable';

// Mock 데이터 조건부 로드
const mockComponents = await loadMockDataConditionally();
// ENABLED=false, INITIAL_COUNT=0이면 []를 반환

// Mock 활성화 여부 확인
if (isMockDataEnabled()) {
  console.log('Mock 데이터가 활성화되었습니다');
}

// Mock 초기 로드 가능 여부 확인
if (canLoadInitialMockData()) {
  console.log('Mock 데이터를 초기 로드할 수 있습니다');
}
```

#### 프로덕션 배포

```bash
# 프로덕션: Mock 데이터 비활성화
REACT_APP_USE_MOCK_DATA=false
REACT_APP_INITIAL_MOCK_COUNT=0

# 개발/데모: Mock 데이터 활성화 (선택사항)
REACT_APP_USE_MOCK_DATA=true
REACT_APP_INITIAL_MOCK_COUNT=100
```

---

### 3. GalleryContainer 통합 (src/components/gallery/GalleryContainer.tsx)

#### 주요 변경

1. **Mock 데이터 조건부 로드**
   ```typescript
   const mockComponents = await loadMockDataConditionally();
   const components = await ComponentsLoader.loadComponents();
   const allComponents = [...mockComponents, ...components];
   ```

2. **핸들러 함수 추가**
   ```typescript
   const handleAddComponent = (componentData) => {
     const newComponent = {
       ...componentData,
       id: generateUUID(),
       createdAt: new Date().toISOString(),
       updatedAt: new Date().toISOString(),
     };
     addComponent(newComponent);
   };
   ```

3. **InputForm 통합 준비**
   - `handleAddComponent` 콜백 함수 제공
   - 새 컴포넌트 추가 시 자동으로 갤러리에 표시

#### 내보내기 타입

```typescript
export interface GalleryContainerHandlers {
  onAddComponent: (
    componentData: Omit<ComponentMetadata, 'id' | 'createdAt' | 'updatedAt'>
  ) => ComponentMetadata;
  onRemoveComponent: (id: string) => void;
  onUpdateComponent: (id: string, updates: Partial<ComponentMetadata>) => void;
}
```

---

### 4. 통합 훅 (src/hooks/useComponentHandlers.ts)

#### 목적

InputForm에서 사용할 수 있는 통합 훅으로, Zustand Store와의 상호작용을 추상화

#### 기능

```typescript
export interface ComponentHandlers {
  addComponent: (
    componentData: Omit<ComponentMetadata, 'id' | 'createdAt' | 'updatedAt'>
  ) => ComponentMetadata;
  removeComponent: (id: string) => void;
  updateComponent: (id: string, updates: Partial<ComponentMetadata>) => void;
  addMultipleComponents: (components: Omit<...>[]) => ComponentMetadata[];
}
```

#### 사용 예시 (팀2의 InputForm에서)

```typescript
import { useComponentHandlers } from '../hooks/useComponentHandlers';
import type { ComponentMetadata } from '../types/component';

export function InputForm() {
  const { addComponent, addMultipleComponents } = useComponentHandlers();
  const [formData, setFormData] = useState({...});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // 데이터 검증 (팀2에서 수행)
    const validation = validateComponentInput(formData);
    if (!validation.isValid) {
      showError(validation.errors);
      return;
    }

    // 상태에 추가
    const newComponent = addComponent({
      name: formData.name,
      description: formData.description,
      author: formData.author,
      category: formData.category,
      tags: formData.tags,
      html: formData.html,
      css: formData.css,
      javascript: formData.javascript,
      thumbnail: formData.thumbnail,
    });

    // 성공 피드백
    showSuccess(`"${newComponent.name}" 컴포넌트가 추가되었습니다`);
    resetForm();
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* 폼 필드들 */}
    </form>
  );
}
```

---

## 📊 통합 워크플로우

### 시작부터 끝까지

```
┌─────────────────────────────────────────────────────────────┐
│ 사용자가 InputForm에서 컴포넌트 정보 입력                      │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 팀2: validateComponentInput() - 데이터 검증                  │
│ - name, description, author, category 필수 확인             │
│ - html, css, javascript 내용 검증                          │
│ - tags 형식 검증                                            │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼ (검증 성공)
┌─────────────────────────────────────────────────────────────┐
│ 팀3: InputForm.onSubmit() 콜백 호출                         │
│ - useComponentHandlers().addComponent() 실행                │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 팀3: useComponentHandlers.addComponent()                     │
│ - UUID 생성                                                  │
│ - createdAt, updatedAt 설정                                 │
│ - Zustand store.addComponent() 호출                        │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ Zustand Store 업데이트                                       │
│ - components 배열에 새 항목 추가 (앞에 추가)                 │
│ - totalCount 업데이트                                       │
│ - 모든 구독자에 알림                                         │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ GalleryContainer 자동 리렌더링                               │
│ - selectPaginatedComponents() 선택자 재실행                 │
│ - GalleryGrid 업데이트                                      │
│ - 새 컴포넌트가 갤러리에 표시됨 (맨 앞)                      │
└─────────────────────────────────────────────────────────────┘
```

---

## 🧪 테스트 시나리오

### 시나리오 1: 빈 갤러리에서 시작하여 컴포넌트 추가

```typescript
// 1. 앱 시작 - 빈 갤러리 (Mock 데이터 비활성화)
REACT_APP_USE_MOCK_DATA=false
REACT_APP_INITIAL_MOCK_COUNT=0

// 2. GalleryContainer 로드
// - isLoading = true
// - components = []

// 3. InputForm에서 데이터 입력 및 제출
const formData = {
  name: 'My Button',
  description: 'A beautiful button',
  author: 'Alice',
  category: 'button',
  tags: ['button', 'interactive'],
  html: '<button>Click</button>',
  css: 'button { padding: 10px; }',
  javascript: undefined,
  thumbnail: 'data:image/...',
};

// 4. InputForm.handleSubmit()
useComponentHandlers.addComponent(formData);

// 5. Store 업데이트
// - components[0] = { ...formData, id: 'uuid...', createdAt: '2025-12-07T...' }
// - totalCount = 1

// 6. GalleryContainer 리렌더링
// - GalleryGrid에 1개 컴포넌트 표시
```

### 시나리오 2: Mock 데이터 로드 후 사용자 데이터 추가

```typescript
// 1. Mock 데이터 활성화
REACT_APP_USE_MOCK_DATA=true
REACT_APP_INITIAL_MOCK_COUNT=100

// 2. GalleryContainer 로드
// - loadMockDataConditionally() → 100개 반환
// - components = [mock1, mock2, ..., mock100]
// - totalCount = 100

// 3. 사용자가 InputForm으로 새 컴포넌트 추가
useComponentHandlers.addComponent(newComponentData);

// 4. Store 업데이트
// - components = [newComponent, mock1, mock2, ..., mock100]
// - totalCount = 101

// 5. GalleryContainer 리렌더링
// - 새 컴포넌트가 맨 앞에 표시
```

---

## 🔌 팀 간 인터페이스

### 팀2 → 팀3: InputForm 데이터 전달

```typescript
// InputForm.tsx (팀2)
import { useComponentHandlers } from '../hooks/useComponentHandlers';

function InputForm() {
  const { addComponent } = useComponentHandlers();

  const handleSubmit = async (formData) => {
    // 팀2: 데이터 검증
    const validation = validateComponentInput(formData);
    if (!validation.isValid) {
      return showError(validation.errors);
    }

    // 팀3: 상태 업데이트
    const newComponent = addComponent({
      name: formData.name,
      description: formData.description,
      author: formData.author,
      category: formData.category,
      tags: formData.tags,
      html: formData.html,
      css: formData.css,
      javascript: formData.javascript,
      thumbnail: formData.thumbnail,
    });

    showSuccess(`컴포넌트 추가됨: ${newComponent.id}`);
  };

  return <form onSubmit={handleSubmit}>{/* ... */}</form>;
}
```

### 팀3 → 팀1: 갤러리 상태 제공

```typescript
// App.tsx (팀1이 제공)
import { GalleryContainer } from '../components/gallery';
import { InputForm } from '../components/input'; // 팀2에서

function App() {
  return (
    <div>
      {/* 팀2의 InputForm - 팀3의 useComponentHandlers 사용 */}
      <InputForm />

      {/* 팀3의 GalleryContainer - 팀2의 데이터 표시 */}
      <GalleryContainer />
    </div>
  );
}
```

---

## 📝 주요 파일 변경사항

| 파일 | 변경사항 | 상태 |
|------|---------|------|
| `src/hooks/useGalleryStore.ts` | addComponent, removeComponent, updateComponent, addComponents 액션 추가 | ✅ |
| `src/modules/mock-disable.ts` | 새 파일 생성 - Mock 데이터 관리 | ✅ |
| `src/components/gallery/GalleryContainer.tsx` | Mock 조건부 로드, 핸들러 함수 추가 | ✅ |
| `src/hooks/useComponentHandlers.ts` | 새 파일 생성 - 통합 훅 | ✅ |
| `src/hooks/index.ts` | useComponentHandlers 내보내기 추가 | ✅ |
| `src/components/gallery/index.ts` | GalleryContainerHandlers 타입 내보내기 추가 | ✅ |

---

## ⚡ 성능 최적화

### Zustand 선택적 구독

```typescript
// ❌ 나쁜 예: 불필요한 리렌더링
const { components, filters, error, isLoading } = useGalleryStore();

// ✅ 좋은 예: 필요한 데이터만 구독
const components = useGalleryStore(state => state.components);
const isLoading = useGalleryStore(state => state.isLoading);
```

### React.memo + useMemo

```typescript
// GalleryCard 컴포넌트
const GalleryCard = React.memo(({ component, onSelect }) => {
  return (
    <div onClick={() => onSelect(component.id)}>
      {/* ... */}
    </div>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.component.id === nextProps.component.id &&
    prevProps.onSelect === nextProps.onSelect
  );
});
```

---

## 🚀 배포 체크리스트

- [ ] Mock 데이터 환경 변수 설정 확인
  - `REACT_APP_USE_MOCK_DATA=false`
  - `REACT_APP_INITIAL_MOCK_COUNT=0`
- [ ] useComponentHandlers 훅 팀2에 전달
- [ ] InputForm과의 통합 테스트 완료
- [ ] 에러 처리 및 로깅 검증
- [ ] 브라우저 DevTools Zustand 미들웨어 확인
- [ ] 새로고침 시 데이터 초기화 확인

---

## 📚 참고 문서

- StateManagement_RenderingFlow_Analysis.md
- Implementation_Patterns_ExecutionGuide.md
- Gallery_Architecture_DeepDive.md
- DataModels_TypeSystem_Analysis.md

---

## ❓ FAQ

### Q: Mock 데이터는 어디에 있나?
A: `src/mocks/mock-components.ts`에 있으며, `loadMockDataConditionally()`를 통해 조건부로 로드됩니다.

### Q: 새로고침 시 사용자가 추가한 컴포넌트는 어떻게 되나?
A: Zustand의 persist 미들웨어가 **filters, searchQuery 등만 저장**하므로, components는 초기화됩니다. (사양 요구사항: 임시 저장)

### Q: DB 연동은?
A: 현재 TODO로만 표시되어 있습니다. ComponentsLoader.loadComponents()를 API 호출로 변경하면 됩니다.

### Q: 컴포넌트 ID 충돌은?
A: UUID v4를 사용하므로 충돌 확률은 무시할 수 있는 수준입니다. 추가로 addComponent에서 중복 ID 체크합니다.

### Q: 타입 안정성은?
A: 모든 ComponentMetadata 필드가 Zod 스키마로 검증되어 있습니다. 팀2의 validateComponentInput()에서 추가 검증합니다.

---

## 🎯 다음 단계

### 팀2와의 협업
1. InputForm.tsx에서 useComponentHandlers 훅 사용
2. validateComponentInput() 결과를 addComponent 호출 전에 확인
3. 성공/실패 피드백 구현

### 향후 개선
1. **DB 연동**: API 호출 추가 (POST /api/components)
2. **낙관적 업데이트**: 서버 응답 대기 없이 즉시 UI 업데이트
3. **오프라인 지원**: localStorage 활용한 오프라인 모드
4. **실시간 동기화**: WebSocket 추가

---

**작성자**: 팀3
**최종 수정**: 2025-12-07
**상태**: ✅ 구현 완료, 팀2와 통합 대기 중
