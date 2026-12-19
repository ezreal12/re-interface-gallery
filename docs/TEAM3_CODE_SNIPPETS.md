# 팀3 완전 동작하는 코드 스니펫 (10개 이상)

> **작업**: 상태관리 확장 & Mock 제거 & 동적 렌더링 통합
> **작성일**: 2025-12-07
> **상태**: ✅ 완료

---

## 스니펫 1: Zustand Store에서 컴포넌트 추가

```typescript
// useGalleryStore를 통한 직접 추가
import { useGalleryStore } from '../hooks/useGalleryStore';
import type { ComponentMetadata } from '../types/component';

function MyComponent() {
  const { addComponent } = useGalleryStore();

  const handleAddComponent = () => {
    const newComponent: ComponentMetadata = {
      id: '550e8400-e29b-41d4-a716-446655440001',
      name: 'My Button',
      description: 'A custom button',
      author: 'Alice',
      category: 'button',
      tags: ['button', 'interactive'],
      html: '<button>Click me</button>',
      css: 'button { padding: 10px; background: blue; }',
      createdAt: new Date().toISOString(),
      thumbnail: 'data:image/...',
    };

    addComponent(newComponent);
  };

  return <button onClick={handleAddComponent}>Add Component</button>;
}
```

---

## 스니펫 2: useComponentHandlers 훅 사용

```typescript
// useComponentHandlers를 통한 추가 (권장)
import { useComponentHandlers } from '../hooks/useComponentHandlers';

function InputForm() {
  const { addComponent } = useComponentHandlers();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    author: '',
    category: 'button' as const,
    tags: [],
    html: '',
    css: '',
    javascript: undefined,
    thumbnail: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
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

      console.log('Component added:', newComponent.id);
      setFormData({ /* reset */ });
    } catch (error) {
      console.error('Failed to add component:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        placeholder="Component name"
      />
      {/* 더 많은 폼 필드... */}
    </form>
  );
}
```

---

## 스니펫 3: 여러 컴포넌트 배치 추가

```typescript
import { useComponentHandlers } from '../hooks/useComponentHandlers';

function ImportMultipleComponents() {
  const { addMultipleComponents } = useComponentHandlers();

  const handleBatchImport = async () => {
    const components = [
      {
        name: 'Button 1',
        description: 'First button',
        author: 'Alice',
        category: 'button' as const,
        tags: ['button'],
        html: '<button>1</button>',
        css: 'button { padding: 10px; }',
        thumbnail: 'data:image/...',
      },
      {
        name: 'Button 2',
        description: 'Second button',
        author: 'Bob',
        category: 'button' as const,
        tags: ['button'],
        html: '<button>2</button>',
        css: 'button { padding: 10px; }',
        thumbnail: 'data:image/...',
      },
    ];

    const added = addMultipleComponents(components);
    console.log(`Added ${added.length} components`);
  };

  return <button onClick={handleBatchImport}>Import Components</button>;
}
```

---

## 스니펫 4: 컴포넌트 제거

```typescript
import { useComponentHandlers } from '../hooks/useComponentHandlers';

function ComponentCard({ id, name }: { id: string; name: string }) {
  const { removeComponent } = useComponentHandlers();

  const handleDelete = () => {
    if (window.confirm(`Delete "${name}"?`)) {
      removeComponent(id);
    }
  };

  return (
    <div>
      <h3>{name}</h3>
      <button onClick={handleDelete}>Delete</button>
    </div>
  );
}
```

---

## 스니펫 5: 컴포넌트 업데이트

```typescript
import { useComponentHandlers } from '../hooks/useComponentHandlers';
import type { ComponentMetadata } from '../types/component';

function EditComponentForm({ componentId, currentData }: {
  componentId: string;
  currentData: ComponentMetadata;
}) {
  const { updateComponent } = useComponentHandlers();
  const [newName, setNewName] = useState(currentData.name);

  const handleUpdate = () => {
    updateComponent(componentId, {
      name: newName,
      description: currentData.description,
    });
  };

  return (
    <div>
      <input
        value={newName}
        onChange={(e) => setNewName(e.target.value)}
        placeholder="New name"
      />
      <button onClick={handleUpdate}>Update</button>
    </div>
  );
}
```

---

## 스니펫 6: Mock 데이터 조건부 로드

```typescript
// .env.local 설정
REACT_APP_USE_MOCK_DATA=false
REACT_APP_INITIAL_MOCK_COUNT=0

// 코드에서 사용
import { loadMockDataConditionally, isMockDataEnabled } from '../modules/mock-disable';

function GalleryComponent() {
  const [components, setComponents] = useState([]);

  useEffect(() => {
    const loadComponents = async () => {
      const mockComponents = await loadMockDataConditionally();

      if (isMockDataEnabled()) {
        console.log(`Loading ${mockComponents.length} mock components`);
      } else {
        console.log('Mock data disabled, starting with empty gallery');
      }

      setComponents(mockComponents);
    };

    loadComponents();
  }, []);

  return <div>{components.length} components</div>;
}
```

---

## 스니펫 7: Mock 데이터 활성화 (개발용)

```bash
# 개발/데모 환경에서 Mock 데이터 활성화
REACT_APP_USE_MOCK_DATA=true
REACT_APP_INITIAL_MOCK_COUNT=100

# npm run dev로 시작하면 100개의 Mock 컴포넌트가 로드됨
```

```typescript
// 코드에서 환경 확인
import { canLoadInitialMockData } from '../modules/mock-disable';

function ShowMockDataStatus() {
  return (
    <div>
      {canLoadInitialMockData() ? (
        <p>✅ Mock 데이터가 초기에 로드됩니다</p>
      ) : (
        <p>❌ Mock 데이터가 비활성화되었습니다</p>
      )}
    </div>
  );
}
```

---

## 스니펫 8: Zustand 선택적 구독으로 성능 최적화

```typescript
// ❌ 나쁜 예: 불필요한 리렌더링
function BadGallery() {
  const allState = useGalleryStore(); // 모든 상태 구독

  return <div>{allState.components.length}</div>;
}

// ✅ 좋은 예: 필요한 데이터만 구독
function GoodGallery() {
  const components = useGalleryStore((state) => state.components);
  const isLoading = useGalleryStore((state) => state.isLoading);

  return (
    <div>
      {isLoading ? 'Loading...' : `${components.length} components`}
    </div>
  );
}

// ✅ 최고: 선택자 함수 사용
const selectComponentCount = (state: GalleryStore) => state.components.length;

function OptimalGallery() {
  const count = useGalleryStore(selectComponentCount);
  return <div>{count} components</div>;
}
```

---

## 스니펫 9: InputForm → Gallery 통합

```typescript
// InputForm.tsx (팀2)
import { useComponentHandlers } from '../hooks/useComponentHandlers';
import { validateComponentInput } from './validation';

export function InputForm() {
  const { addComponent } = useComponentHandlers();
  const [formData, setFormData] = useState({...});
  const [errors, setErrors] = useState({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 팀2: 데이터 검증
    const validation = validateComponentInput(formData);
    if (!validation.isValid) {
      setErrors(validation.errors || {});
      return;
    }

    // 팀3: 상태 업데이트
    try {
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
      alert(`"${newComponent.name}" 컴포넌트가 추가되었습니다`);
      setFormData({ /* reset */ });
      setErrors({});
    } catch (error) {
      setErrors({ submit: 'Failed to add component' });
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* 폼 필드 */}
      <button type="submit">Add Component</button>
      {errors.submit && <p>{errors.submit}</p>}
    </form>
  );
}
```

---

## 스니펫 10: Gallery 자동 리렌더링 확인

```typescript
// GalleryContainer.tsx (팀3)
import { useGalleryStore, selectPaginatedComponents } from '../hooks/useGalleryStore';

export function GalleryContainer() {
  const { isLoading, error } = useGalleryStore();
  const paginatedComponents = useGalleryStore(selectPaginatedComponents);

  useEffect(() => {
    console.log(`[Gallery] Updated with ${paginatedComponents.length} components`);
  }, [paginatedComponents]); // paginatedComponents 변경 시 실행

  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorFallback error={error} />;

  return (
    <div>
      <InputForm /> {/* InputForm이 컴포넌트 추가 */}
      <GalleryGrid components={paginatedComponents} /> {/* Gallery는 자동 업데이트 */}
    </div>
  );
}
```

---

## 스니펫 11: 에러 처리 & 피드백

```typescript
import { useComponentHandlers } from '../hooks/useComponentHandlers';
import { useGalleryStore } from '../hooks/useGalleryStore';
import { useState } from 'react';

function ComponentFormWithErrorHandling() {
  const { addComponent } = useComponentHandlers();
  const error = useGalleryStore((state) => state.error);
  const [localError, setLocalError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleAddComponent = async (formData: any) => {
    setLocalError(null);
    setSuccess(null);

    try {
      const newComponent = addComponent(formData);

      setSuccess(`✅ "${newComponent.name}" 컴포넌트가 추가되었습니다`);

      // 3초 후 메시지 사라짐
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setLocalError(`❌ ${errorMessage}`);
    }
  };

  return (
    <div>
      {success && <div className="alert-success">{success}</div>}
      {localError && <div className="alert-error">{localError}</div>}
      {error && <div className="alert-error">Store error: {error}</div>}

      {/* 폼 필드 및 제출 */}
    </div>
  );
}
```

---

## 스니펫 12: React.memo로 성능 최적화

```typescript
import React, { useCallback } from 'react';

interface GalleryCardProps {
  component: ComponentMetadata;
  onSelect: (id: string) => void;
}

const GalleryCard = React.memo(
  ({ component, onSelect }: GalleryCardProps) => {
    const handleClick = useCallback(() => {
      onSelect(component.id);
    }, [component.id, onSelect]);

    return (
      <div onClick={handleClick}>
        <h3>{component.name}</h3>
        <p>{component.description}</p>
        <img src={component.thumbnail} alt={component.name} />
      </div>
    );
  },
  (prevProps, nextProps) => {
    // 커스텀 비교 로직
    return (
      prevProps.component.id === nextProps.component.id &&
      prevProps.onSelect === nextProps.onSelect
    );
  }
);

GalleryCard.displayName = 'GalleryCard';

export default GalleryCard;
```

---

## 스니펫 13: 향후 API 호출 (Phase 3-2)

```typescript
// 향후 구현할 API 호출 패턴
import { ComponentApi } from '../modules/component-api';

async function createComponentWithApi(componentData: any) {
  // TODO: Phase 3-2에서 구현
  // 1. 낙관적 업데이트
  // 2. API 호출
  // 3. 실패 시 롤백

  try {
    // 1. 로컬 상태에 먼저 추가 (낙관적)
    const optimisticComponent = {
      ...componentData,
      id: generateUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    addComponent(optimisticComponent);

    // 2. 서버에 저장 (백그라운드)
    const serverComponent = await ComponentApi.createComponent(componentData);

    // 3. 서버 응답으로 업데이트 (ID가 다를 수 있음)
    updateComponent(optimisticComponent.id, serverComponent);

    return serverComponent;
  } catch (error) {
    // 4. 실패 시 롤백
    removeComponent(optimisticComponent.id);
    throw error;
  }
}
```

---

## 스니펫 14: 통합 테스트

```typescript
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { InputForm } from '../InputForm';
import { useGalleryStore } from '../hooks/useGalleryStore';

describe('InputForm Integration', () => {
  test('should add component to gallery when form submitted', async () => {
    // 초기 상태 확인
    const { components: initialComponents } = useGalleryStore.getState();
    expect(initialComponents).toHaveLength(0);

    // 폼 렌더링
    render(<InputForm />);

    // 입력 필드 채우기
    fireEvent.change(screen.getByPlaceholderText('name'), {
      target: { value: 'Test Button' },
    });
    fireEvent.change(screen.getByPlaceholderText('description'), {
      target: { value: 'A test button' },
    });

    // 제출
    fireEvent.click(screen.getByText('Add Component'));

    // 컴포넌트 추가 확인
    await waitFor(() => {
      const { components } = useGalleryStore.getState();
      expect(components).toHaveLength(1);
      expect(components[0].name).toBe('Test Button');
    });
  });

  test('should show error message on validation failure', async () => {
    render(<InputForm />);

    // 필수 필드 빈 상태에서 제출
    fireEvent.click(screen.getByText('Add Component'));

    // 에러 메시지 확인
    await waitFor(() => {
      expect(screen.getByText(/required/i)).toBeInTheDocument();
    });
  });
});
```

---

## 스니펫 15: 디버깅 가이드

```typescript
// Zustand DevTools에서 상태 추적
import { useGalleryStore } from '../hooks/useGalleryStore';

function DebugPanel() {
  const state = useGalleryStore();

  return (
    <div style={{ border: '1px solid red', padding: '10px' }}>
      <h3>Debug Info</h3>
      <pre>{JSON.stringify({
        componentCount: state.components.length,
        isLoading: state.isLoading,
        error: state.error,
        currentPage: state.currentPage,
        totalCount: state.totalCount,
      }, null, 2)}</pre>

      <button onClick={() => {
        console.log('Full state:', state);
      }}>
        Log Full State
      </button>

      <button onClick={() => {
        localStorage.removeItem('gallery-storage');
        window.location.reload();
      }}>
        Reset Storage
      </button>
    </div>
  );
}
```

---

## 요약 표

| 스니펫 | 제목 | 사용 케이스 |
|--------|------|-----------|
| 1 | Zustand Store 직접 추가 | 낮은 수준의 상태 관리 |
| 2 | useComponentHandlers 훅 | InputForm과의 통합 ⭐ |
| 3 | 배치 추가 | 다중 컴포넌트 임포트 |
| 4 | 컴포넌트 제거 | 삭제 기능 |
| 5 | 컴포넌트 업데이트 | 수정 기능 |
| 6 | Mock 조건부 로드 | 개발 vs 프로덕션 |
| 7 | Mock 활성화 | 데모 환경 |
| 8 | 선택적 구독 | 성능 최적화 |
| 9 | InputForm → Gallery | 전체 통합 흐름 ⭐ |
| 10 | 자동 리렌더링 | 상태 변화 감지 |
| 11 | 에러 처리 | UX 개선 |
| 12 | React.memo | 성능 최적화 |
| 13 | 향후 API 호출 | Phase 3-2 참고 |
| 14 | 통합 테스트 | QA 검증 |
| 15 | 디버깅 | 개발 중 문제 해결 |

---

**작성자**: 팀3
**최종 수정**: 2025-12-07
**상태**: ✅ 완료
