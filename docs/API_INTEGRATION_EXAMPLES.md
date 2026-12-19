# API 통합 가이드 (향후 구현용)

> **상태**: 📋 설계 단계, 아직 구현 전
> **담당팀**: 팀3
> **예상 구현**: Phase 3-2 (DB 연동)

---

## 📌 개요

이 문서는 향후 백엔드 API 연동 시 팀3이 구현해야 할 패턴과 방법을 정리합니다.

---

## 🔄 아키텍처 패턴

### 1. 현재 상태 (Phase 3-1)

```
┌─────────────┐
│  InputForm  │
└──────┬──────┘
       │ addComponent()
       ▼
┌──────────────────────┐
│ useComponentHandlers  │  ← 상태 업데이트 (로컬)
└──────────────────────┘
       │
       ▼
┌──────────────────────┐
│  useGalleryStore     │
│ (Zustand)            │
└──────────────────────┘
       │
       ▼
┌──────────────────────┐
│ GalleryContainer     │
└──────────────────────┘
```

### 2. 향후 상태 (Phase 3-2)

```
┌─────────────┐
│  InputForm  │
└──────┬──────┘
       │ addComponent()
       ▼
┌──────────────────────┐
│ useComponentHandlers  │  ← 낙관적 업데이트
└──────────┬───────────┘
           │
           ├─→ 로컬 상태 업데이트
           │
           └─→ API 호출 (백그라운드)
               ComponentApi.createComponent()
               │
               ├─→ 성공: 서버 응답 반영
               │
               └─→ 실패: 로컬 상태 롤백 + 에러 표시
```

---

## 🎯 구현 단계

### Phase 3-2-1: 기본 API 호출

#### 1. ComponentApi 완성

```typescript
// src/modules/component-api.ts
async createComponent(componentData): Promise<ComponentMetadata> {
  const response = await fetch(`${this.config.baseUrl}/components`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(componentData),
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.statusText}`);
  }

  return response.json();
}
```

#### 2. useComponentHandlers에서 API 호출

```typescript
// src/hooks/useComponentHandlers.ts
import { ComponentApi } from '../modules/component-api';

const addComponent = useCallback(
  async (componentData) => {
    // 1. 낙관적 업데이트
    const optimisticComponent = {
      ...componentData,
      id: generateUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    storeAddComponent(optimisticComponent);

    // 2. 백그라운드에서 API 호출
    try {
      const serverComponent = await ComponentApi.createComponent(componentData);

      // 3. 서버 응답으로 업데이트 (ID가 다를 수 있음)
      storeUpdateComponent(optimisticComponent.id, serverComponent);
    } catch (error) {
      // 4. 실패 시 롤백
      storeRemoveComponent(optimisticComponent.id);
      console.error('Failed to save component:', error);
      throw error;
    }
  },
  [storeAddComponent, storeUpdateComponent, storeRemoveComponent]
);
```

---

### Phase 3-2-2: 재시도 로직

#### 구현 예시

```typescript
// src/utils/retry-handler.ts
export interface RetryConfig {
  maxAttempts: number;
  initialDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
}

const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxAttempts: 3,
  initialDelay: 1000,
  maxDelay: 10000,
  backoffMultiplier: 2,
};

export async function withRetry<T>(
  fn: () => Promise<T>,
  config: RetryConfig = DEFAULT_RETRY_CONFIG
): Promise<T> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < config.maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;

      if (attempt < config.maxAttempts - 1) {
        // 지수 백오프 계산
        const delay = Math.min(
          config.initialDelay * Math.pow(config.backoffMultiplier, attempt),
          config.maxDelay
        );

        console.log(`[Retry] Attempt ${attempt + 1}/${config.maxAttempts} failed. Retrying in ${delay}ms...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError || new Error('Max retries exceeded');
}

// 사용 예시
const component = await withRetry(
  () => ComponentApi.createComponent(data),
  { maxAttempts: 3, initialDelay: 1000 }
);
```

---

### Phase 3-2-3: 에러 처리

#### 에러 타입 정의

```typescript
// src/types/api-errors.ts
export class ApiError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public details?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export class ValidationError extends ApiError {
  constructor(public errors: Record<string, string[]>) {
    super(400, 'Validation error', errors);
    this.name = 'ValidationError';
  }
}

export class NetworkError extends ApiError {
  constructor(message: string = 'Network error') {
    super(0, message);
    this.name = 'NetworkError';
  }
}

export class TimeoutError extends ApiError {
  constructor(message: string = 'Request timeout') {
    super(0, message);
    this.name = 'TimeoutError';
  }
}
```

#### useComponentHandlers에서 에러 처리

```typescript
const addComponent = useCallback(
  async (componentData) => {
    const optimisticComponent = createOptimisticComponent(componentData);
    storeAddComponent(optimisticComponent);

    try {
      const serverComponent = await ComponentApi.createComponent(componentData);
      storeUpdateComponent(optimisticComponent.id, serverComponent);
      showSuccess(`"${serverComponent.name}" 컴포넌트가 저장되었습니다`);
    } catch (error) {
      storeRemoveComponent(optimisticComponent.id);

      if (error instanceof ValidationError) {
        showError('유효하지 않은 데이터입니다', error.errors);
      } else if (error instanceof NetworkError) {
        showError('네트워크 연결을 확인하세요');
      } else if (error instanceof TimeoutError) {
        showError('요청이 시간 초과되었습니다');
      } else {
        showError('컴포넌트 저장에 실패했습니다');
      }
    }
  },
  [/* ... */]
);
```

---

## 🗂️ 백엔드 API 설계 (참고)

### POST /api/components

요청:
```json
{
  "name": "My Button",
  "description": "A beautiful button",
  "author": "Alice",
  "category": "button",
  "tags": ["button", "interactive"],
  "html": "<button>Click me</button>",
  "css": "button { padding: 10px; }",
  "javascript": "",
  "thumbnail": "data:image/..."
}
```

응답:
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440099",
  "name": "My Button",
  "description": "A beautiful button",
  "author": "Alice",
  "category": "button",
  "tags": ["button", "interactive"],
  "html": "<button>Click me</button>",
  "css": "button { padding: 10px; }",
  "javascript": "",
  "thumbnail": "data:image/...",
  "createdAt": "2025-12-07T10:30:00.000Z",
  "updatedAt": "2025-12-07T10:30:00.000Z"
}
```

---

## 📊 상태 관리 개선

### Context를 통한 로딩/에러 상태 관리

```typescript
// src/contexts/ComponentOperationContext.tsx
interface ComponentOperation {
  type: 'add' | 'update' | 'delete';
  componentId: string;
  isLoading: boolean;
  error: string | null;
}

interface ComponentOperationContextType {
  operations: Map<string, ComponentOperation>;
  getOperation: (componentId: string) => ComponentOperation | undefined;
  setOperation: (componentId: string, operation: ComponentOperation) => void;
}

export const ComponentOperationContext = createContext<ComponentOperationContextType>({
  operations: new Map(),
  getOperation: () => undefined,
  setOperation: () => {},
});

// 사용 예시
export function useComponentOperation(componentId: string) {
  const { operations } = useContext(ComponentOperationContext);
  return operations.get(componentId);
}
```

### Zustand Store에 작업 상태 추가

```typescript
// src/hooks/useGalleryStore.ts (확장)
interface GalleryStore {
  // ... 기존 상태

  // API 작업 상태
  pendingOperations: Map<string, {
    type: 'add' | 'update' | 'delete';
    isLoading: boolean;
    error: string | null;
  }>;

  setPendingOperation: (id: string, operation: PendingOperation) => void;
  clearPendingOperation: (id: string) => void;
}
```

---

## 🧪 테스트 시나리오

### 시나리오: 인터넷 끊김 상황

```typescript
describe('Component Creation with Network Loss', () => {
  test('should restore data when network recovers', async () => {
    const { addComponent } = useComponentHandlers();

    // 1. 오프라인 상태에서 추가 시도
    const componentData = { /* ... */ };

    try {
      await addComponent(componentData);
    } catch (error) {
      expect(error).toBeInstanceOf(NetworkError);
    }

    // 2. 로컬 상태는 낙관적으로 추가됨
    const store = useGalleryStore.getState();
    expect(store.components).toHaveLength(1);

    // 3. 네트워크 복구 후 재시도
    navigator.onLine = true;

    const result = await addComponent(componentData);
    expect(result.id).toBeDefined();
  });
});
```

---

## 📝 체크리스트 (Phase 3-2 구현 시)

- [ ] ComponentApi 완성 (GET, POST, PUT, DELETE)
- [ ] 재시도 로직 구현 (지수 백오프)
- [ ] 에러 타입 정의 (ValidationError, NetworkError 등)
- [ ] useComponentHandlers에 API 호출 통합
- [ ] 낙관적 업데이트 구현
- [ ] 롤백 메커니즘 구현
- [ ] 로딩 상태 관리 (useGalleryStore 확장)
- [ ] 에러 메시지 표시
- [ ] 오프라인 감지 및 처리
- [ ] 테스트 작성 (유닛, 통합)

---

## 🔐 보안 고려사항

### CSRF 보호
```typescript
// API 요청에 CSRF 토큰 포함
const headers = {
  'Content-Type': 'application/json',
  'X-CSRF-Token': getCsrfToken(),
};
```

### 입력 검증
```typescript
// 서버에서 Zod 스키마로 검증
ComponentMetadataSchema.parse(componentData);
```

### 레이트 리미팅
```typescript
// 클라이언트 측 레이트 리미팅
const rateLimiter = new RateLimiter({
  maxRequests: 10,
  windowMs: 60000, // 1분
});

await rateLimiter.acquire();
const result = await ComponentApi.createComponent(data);
```

---

## 📚 참고 자료

- [MDN: Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)
- [Zustand Persistence](https://github.com/pmndrs/zustand#persist-middleware)
- [React Query (데이터 페칭 라이브러리)](https://tanstack.com/query/latest)
- [SWR (데이터 페칭 라이브러리)](https://swr.vercel.app/)

---

## 💡 권장사항

### 향후 라이브러리 도입

1. **React Query** (권장)
   - 자동 재시도, 캐싱, 백그라운드 동기화
   - 낙관적 업데이트 내장

2. **SWR**
   - 가벼운 데이터 페칭
   - 자동 재검증

### 구현 순서

1. ✅ Phase 3-1: 로컬 상태 관리 (현재 완료)
2. ⏳ Phase 3-2-1: 기본 API 호출
3. ⏳ Phase 3-2-2: 재시도 로직
4. ⏳ Phase 3-2-3: 고급 기능 (오프라인, WebSocket 등)

---

**담당팀**: 팀3
**최종 수정**: 2025-12-07
**상태**: 📋 설계 단계
