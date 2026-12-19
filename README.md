# UI Component Gallery Demo

> 웹 디자이너들이 만든 HTML/CSS/JS 컴포넌트를 안전하게 렌더링하고 갤러리 형식으로 전시하는 React 기반 데모 애플리케이션입니다.

## 🎯 주요 기능

- **갤러리 그리드**: 반응형 레이아웃으로 컴포넌트 프리뷰 표시
- **안전한 렌더링**: iframe 샌드박스를 통한 격리된 HTML/CSS/JS 실행
- **상세 정보**: 모달에서 컴포넌트 코드와 메타데이터 조회 (문법 강조 기능)
- **검색 및 필터**: 컴포넌트 검색, 태그/카테고리 필터링
- **다크/라이트 모드**: 테마 전환 지원
- **Type Safe**: TypeScript strict 모드 적용
- **성능 최적화**: 컴포넌트 lazy loading, 메모이제이션

## 🚀 빠른 시작

```bash
npm install          # 의존성 설치
npm run dev          # 개발 서버 시작 (http://localhost:5173)
npm run build        # 프로덕션 빌드
```

## 🛠️ 기술 스택

| 분류 | 기술 |
|------|------|
| **Framework** | React 18.3+, TypeScript 5.3+ |
| **Build Tool** | Vite 5.0+ |
| **Styling** | Tailwind CSS 3.4+ |
| **State Management** | Zustand 4.5+ |
| **Testing** | Vitest + Testing Library |
| **Code Quality** | ESLint + Prettier |
| **Security** | DOMPurify, iframe sandbox |

## 📊 프로젝트 구조

```
src/
├── components/          # React 컴포넌트
│   ├── GalleryContainer.tsx
│   ├── GalleryItem.tsx
│   ├── DetailModal.tsx
│   ├── CodeViewer.tsx
│   ├── SafeRenderer.tsx
│   └── ErrorBoundary.tsx
├── hooks/              # 커스텀 훅
├── modules/            # 비즈니스 로직
│   ├── component-loader/
│   ├── renderer/
│   ├── validation/
│   └── ui-state/
├── utils/              # 유틸리티 함수
├── types/              # TypeScript 타입
├── mocks/              # Mock 데이터
├── config/             # 설정 상수
├── App.tsx
└── main.tsx
```

## 📚 문서

- **[USER_GUIDE.md](./USER_GUIDE.md)** - 사용자 가이드 및 기능 설명
- **[FEATURE_SPECIFICATION.md](./FEATURE_SPECIFICATION.md)** - 기능 명세서
- **[SETUP_GUIDE.md](./SETUP_GUIDE.md)** - 개발 환경 설정
- **[DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)** - 배포 가이드

## 📦 배포

### 클라우드 배포
- **Vercel** (권장): Next.js 최적화 (별도 구성 가능)
- **Netlify**: GitHub 자동 연동
- **GitHub Pages**: 정적 호스팅

### 셀프 호스팅
- **Docker**: 컨테이너 배포
- **Node.js**: Express 서버
- **서버리스**: AWS Lambda, Google Cloud Functions

자세한 배포 방법은 [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)를 참고하세요.

## 🔄 향후 계획

### Phase 2: 백엔드 통합
- 실제 API 연동
- 사용자 인증
- 컴포넌트 업로드 기능

### Phase 3: AI 기능
- AI 기반 컴포넌트 분석
- 자동 메타데이터 생성
- 컴포넌트 추천 시스템

### Phase 4: 고급 기능
- 컴포넌트 버전 관리
- 협업 편집 기능
- 컴포넌트 마켓플레이스

## 🔐 보안 기능

- **HTML 새니타이제이션**: DOMPurify를 통한 XSS 방지
- **iframe 격리**: 렌더링된 컴포넌트의 DOM 접근 제한
- **CSP 헤더**: Content Security Policy 적용
- **Type Safety**: TypeScript strict 모드로 런타임 에러 사전 방지

## 📈 성능

- **번들 크기**: ~150KB (gzip)
- **초기 로딩**: < 2초 (3G Fast 기준)
- **Lighthouse**: 90+ 점수 목표
- **Core Web Vitals**: 최적화

## 🧪 테스트

```bash
npm run test         # 단위 테스트 실행
npm run test:ui      # 테스트 UI 열기
npm run coverage     # 커버리지 리포트
```

목표: 90% 이상 코드 커버리지

## 🔧 개발 명령어

```bash
npm run dev          # 개발 서버 시작
npm run build        # 프로덕션 빌드
npm run preview      # 빌드 결과 미리보기
npm run lint         # ESLint 실행
npm run format       # Prettier 포맷팅
npm run type-check   # TypeScript 타입 검사
```

## 💻 브라우저 지원

| 브라우저 | 버전 |
|---------|------|
| Chrome | 90+ |
| Firefox | 88+ |
| Safari | 14+ |
| Edge | 90+ |

## 👥 기여 가이드

기여해 주셔서 감사합니다!

1. **Fork** 저장소
2. **Feature 브랜치** 생성: `git checkout -b feature/amazing-feature`
3. **변경사항 커밋**: `git commit -m 'Add amazing feature'`
4. **브랜치 Push**: `git push origin feature/amazing-feature`
5. **Pull Request** 생성

### 개발 가이드라인
- ESLint 규칙 준수
- TypeScript strict 모드 유지
- 테스트 커버리지 90% 이상 유지
- Prettier로 포맷팅
- 의미 있는 커밋 메시지 작성

## 📄 라이선스

MIT - 자유롭게 사용, 수정, 배포 가능합니다.

## 🙋 지원 및 피드백

- **버그 리포트**: [GitHub Issues](https://github.com/yourusername/ui-component-gallery/issues)
- **기능 제안**: Discussions에서 토론
- **문의사항**: 이슈 또는 이메일 연락

---

## 시작 체크리스트

- [ ] Node.js 18+ 설치 확인
- [ ] `npm install` 실행
- [ ] `npm run dev` 서버 시작
- [ ] http://localhost:5173 접속
- [ ] 갤러리 컴포넌트 표시 확인
- [ ] 상세 모달 열기 테스트
- [ ] 검색/필터 기능 테스트

**배포 준비**는 [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)를 참고하세요.

---

**현재 버전**: 0.1.0 | **마지막 업데이트**: 2025년 11월
