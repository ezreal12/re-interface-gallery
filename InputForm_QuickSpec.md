# Input Form Quick Specification

**작성일**: 2025-12-07
**팀**: Team 1 (Architecture Design)
**작업 시간**: 30분
**목적**: ComponentDefinition 입력 폼 핵심 아키텍처 설계

---

## 1. 폼 위치 결정

### 선택한 옵션: **옵션 1 - GalleryContainer 상단 (인라인)**

### 이유
- 폼과 갤러리를 한 화면에서 동시에 보기 가능
- 즉각적인 피드백: 제출 후 바로 아래 갤러리에 추가된 컴포넌트 확인 가능
- 추가 클릭/네비게이션 불필요
- 사용자 흐름이 직관적: 위에서 입력 → 아래에서 결과 확인

### 레이아웃 다이어그램

```
┌─────────────────────────────────────────────────────────┐
│                     App.tsx                             │
│                                                          │
│  ┌────────────────────────────────────────────────┐    │
│  │          InputForm (새로 추가)                  │    │
│  │  - 컴포넌트 등록 폼                              │    │
│  │  - 9개 입력 필드                                │    │
│  │  - 제출 버튼                                    │    │
│  └────────────────────────────────────────────────┘    │
│                                                          │
│  ┌────────────────────────────────────────────────┐    │
│  │        GalleryContainer (기존)                  │    │
│  │                                                 │    │
│  │  ┌───────────────────────────────────────┐     │    │
│  │  │      GalleryGrid                      │     │    │
│  │  │  - 등록된 컴포넌트 카드 표시           │     │    │
│  │  │  - 필터/검색 적용                      │     │    │
│  │  └───────────────────────────────────────┘     │    │
│  └────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────┘
```

---

## 2. 입력 필드 UI 타입 매핑

### 필드 정의 테이블

| 필드 | UI 타입 | 크기/설정 | 필수 | 기본값 | 검증 규칙 |
|------|--------|----------|------|--------|----------|
| name | TextInput | 1줄, max-width: 400px | ✓ | '' | 1-100자 |
| html | Textarea | 10줄, monospace 폰트 | ✓ | '' | 1자 이상 |
| css | Textarea | 8줄, monospace 폰트 | ✓ | '' | 1자 이상 |
| javascript | Textarea | 5줄, monospace 폰트 | | '' | - |
| description | Textarea | 3줄, max 200자 | | '' | 0-200자 |
| author | TextInput | 1줄, max-width: 300px | | '' | 0-100자 |
| tags | TextInput | 1줄, 콤마 분리 | | '' | 콤마로 split |
| thumbnail | FileInput | 이미지 업로드 | | '' | image/* |
| category | Select | 드롭다운 | | 'Other' | 미리 정의된 옵션 |

### 카테고리 옵션 (Select)
```typescript
const CATEGORY_OPTIONS = [
  'Button',
  'Card',
  'Form',
  'Layout',
  'Navigation',
  'Other'
];
```

### UI 타입별 특성

**TextInput**:
- `<input type="text" />`
- 한 줄 입력
- 필드: name, author

**Textarea**:
- `<textarea />`
- 여러 줄 입력
- 코드 필드(html, css, javascript): monospace 폰트, 줄번호 옵션
- 텍스트 필드(description): 일반 폰트

**FileInput**:
- `<input type="file" accept="image/*" />`
- 이미지 파일 선택
- Base64로 변환하여 thumbnail 필드에 저장

**Select**:
- `<select>` 드롭다운
- 미리 정의된 카테고리 목록

---

## 3. InputFormProps 인터페이스

```typescript
/**
 * InputForm 컴포넌트 Props
 *
 * 새로운 ComponentDefinition 등록을 위한 폼 컴포넌트
 */
interface InputFormProps {
  /**
   * 폼 제출 시 호출되는 콜백
   * @param data - 사용자가 입력한 ComponentDefinition 데이터
   */
  onSubmit: (data: ComponentDefinition) => void;

  /**
   * 폼 검증 실패 시 호출되는 에러 콜백 (선택)
   * @param error - 에러 메시지
   */
  onError?: (error: string) => void;

  /**
   * 제출 중 로딩 상태 (선택)
   * true일 때 폼 비활성화 및 로딩 표시
   */
  isLoading?: boolean;

  /**
   * 초기 데이터 (선택)
   * 수정 모드에서 사용
   */
  initialData?: Partial<ComponentDefinition>;

  /**
   * 제출 성공 후 폼 초기화 여부 (선택)
   * @default true
   */
  resetOnSubmit?: boolean;
}
```

### Props 사용 예시

```typescript
// App.tsx에서 InputForm 사용
<InputForm
  onSubmit={(data) => {
    // useGalleryStore의 addComponent 호출
    const newComponent = {
      ...data,
      id: uuidv4(),
      createdAt: new Date().toISOString()
    };
    useGalleryStore.getState().addComponent(newComponent);
  }}
  onError={(error) => {
    console.error('Form validation error:', error);
    // 에러 토스트 표시
  }}
  isLoading={false}
  resetOnSubmit={true}
/>
```

---

## 4. 폼 내부 상태 (Internal State)

```typescript
/**
 * InputForm 내부에서 관리하는 폼 상태
 * React useState로 관리
 */
interface FormState {
  name: string;
  html: string;
  css: string;
  javascript: string;
  description: string;
  author: string;
  tags: string;           // 콤마 분리 문자열
  thumbnail: string;      // Base64 또는 빈 문자열
  category: string;
}

// 초기 상태
const initialFormState: FormState = {
  name: '',
  html: '',
  css: '',
  javascript: '',
  description: '',
  author: '',
  tags: '',
  thumbnail: '',
  category: 'Other'
};
```

---

## 5. 데이터 변환 로직

### 제출 시 변환

```typescript
// FormState → ComponentDefinition
const handleSubmit = (e: FormEvent) => {
  e.preventDefault();

  // 검증
  if (!formState.name.trim()) {
    onError?.('Name is required');
    return;
  }
  if (!formState.html.trim()) {
    onError?.('HTML is required');
    return;
  }
  if (!formState.css.trim()) {
    onError?.('CSS is required');
    return;
  }

  // ComponentDefinition으로 변환
  const componentData: Omit<ComponentDefinition, 'id' | 'createdAt'> = {
    name: formState.name.trim(),
    html: formState.html,
    css: formState.css,
    description: formState.description.trim(),
    author: formState.author.trim(),
    javascript: formState.javascript || undefined,
    thumbnail: formState.thumbnail || undefined,
    tags: formState.tags
      ? formState.tags.split(',').map(t => t.trim()).filter(Boolean)
      : undefined,
    category: formState.category || undefined
  };

  // 부모 컴포넌트로 전달
  onSubmit(componentData as ComponentDefinition);

  // 폼 초기화
  if (resetOnSubmit) {
    setFormState(initialFormState);
  }
};
```

---

## 6. 필수 검증 규칙

### 클라이언트 사이드 검증

```typescript
interface ValidationRule {
  field: keyof FormState;
  validate: (value: string) => boolean;
  message: string;
}

const validationRules: ValidationRule[] = [
  {
    field: 'name',
    validate: (v) => v.trim().length >= 1 && v.trim().length <= 100,
    message: 'Name must be 1-100 characters'
  },
  {
    field: 'html',
    validate: (v) => v.trim().length >= 1,
    message: 'HTML is required'
  },
  {
    field: 'css',
    validate: (v) => v.trim().length >= 1,
    message: 'CSS is required'
  },
  {
    field: 'description',
    validate: (v) => v.length <= 200,
    message: 'Description must be max 200 characters'
  }
];
```

---

## 7. 컴포넌트 구조

```typescript
// src/components/input-form/InputForm.tsx

import React, { useState, FormEvent } from 'react';
import { ComponentDefinition } from '@/types';

export const InputForm: React.FC<InputFormProps> = ({
  onSubmit,
  onError,
  isLoading = false,
  initialData,
  resetOnSubmit = true
}) => {
  const [formState, setFormState] = useState<FormState>(
    initialData
      ? convertToFormState(initialData)
      : initialFormState
  );

  const handleChange = (
    field: keyof FormState,
    value: string
  ) => {
    setFormState(prev => ({ ...prev, [field]: value }));
  };

  const handleFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      const base64 = await fileToBase64(file);
      handleChange('thumbnail', base64);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    // 위 섹션 5 참고
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* 폼 필드 렌더링 */}
    </form>
  );
};
```

---

## 8. 핵심 질문 답변

### Q1: 폼 위치는 어디인가?
**A**: GalleryContainer 상단 (인라인 배치)

### Q2: html, css, javascript 필드는 일반 textarea인가?
**A**: 예, 일반 `<textarea>`이지만 `font-family: monospace` 스타일 적용

### Q3: tags 필드는 콤마로 구분된 문자열인가?
**A**: 예, 입력은 콤마로 구분된 단일 문자열, 제출 시 `string[]`로 split

---

## 9. 팀2 전달 체크리스트

✅ **핵심 섹션 정독 완료**:
- ✅ Gallery_Architecture_DeepDive.md Section 1.1-1.4 (GalleryContainer 구조)
- ✅ DataModels_TypeSystem_Analysis.md Section 2.1 (ComponentDefinition 10개 필드)
- ✅ StateManagement_RenderingFlow_Analysis.md Section 2.1 (useGalleryStore 상태)
- ✅ Implementation_Patterns_ExecutionGuide.md Section 1.1 (파일 맵)

✅ **3가지 핵심 설계 완료**:
1. ✅ 폼 위치 결정: GalleryContainer 상단
2. ✅ 입력 필드 9개 UI 타입 매핑 완료
3. ✅ InputFormProps 인터페이스 정의 완료

✅ **추가 설계**:
4. ✅ 폼 내부 상태 구조 정의
5. ✅ 데이터 변환 로직 명세
6. ✅ 검증 규칙 정의
7. ✅ 컴포넌트 구조 스켈레톤 제공

✅ **설계 완료**: 팀2에게 전달 준비 완료

---

## 10. 다음 단계 (팀2로 전달)

**팀2 (Implementation Team) 작업 항목**:

1. `/src/components/input-form/` 디렉토리 생성
2. `InputForm.tsx` 컴포넌트 구현
3. 폼 필드별 UI 컴포넌트 구현
4. 파일 업로드 → Base64 변환 유틸리티 구현
5. 폼 검증 로직 구현
6. `App.tsx`에 InputForm 통합
7. useGalleryStore에 `addComponent` 액션 추가 (없는 경우)

**예상 구현 시간**: 2-3시간

---

**문서 끝**
