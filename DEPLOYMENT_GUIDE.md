# 배포 가이드

UI Component Gallery를 다양한 플랫폼에 배포하는 방법을 설명합니다.

## 📋 배포 전 체크리스트

배포 전에 다음을 확인하세요:

### 코드 품질
- [ ] `npm run lint` 통과 (ESLint 에러 없음)
- [ ] `npm run format` 실행 (코드 포맷 정렬)
- [ ] TypeScript 타입 에러 없음
- [ ] `npm run test` 통과 (모든 테스트 성공)

### 보안 검사
- [ ] `.env` 파일 git에 커밋되지 않음 (`.gitignore` 확인)
- [ ] API 키/토큰이 노출되지 않음
- [ ] DOMPurify가 활성화되어 있음
- [ ] iframe sandbox 속성 설정 확인

### 성능 최적화
- [ ] `npm run build` 빌드 크기 확인 (150KB 이상 시 분석)
- [ ] 번들 분석 실행 (필요시)
- [ ] 이미지 최적화 확인
- [ ] Code splitting 설정 확인

### 환경 설정
- [ ] `.env.example` 파일 최신화
- [ ] 프로덕션 환경 변수 설정
- [ ] 데이터베이스 연결 정보 확인
- [ ] API 엔드포인트 설정 확인

### 문서 확인
- [ ] README.md 최신화
- [ ] 변경 로그 업데이트
- [ ] 배포 지침 문서 완성

---

## 1️⃣ Vercel 배포 (권장)

Vercel은 Vite 기반 프로젝트에 최적화되어 있습니다.

### 1.1 Vercel CLI 설치

```bash
npm install -g vercel
```

### 1.2 프로젝트 배포

#### 초기 배포

```bash
vercel
```

배포 중 다음 질문에 답변:
- Project name: `ui-component-gallery`
- Directory: `./`
- Deploy: `Y`

#### 자동 배포 설정

1. **GitHub 연동**
   - Vercel 대시보드 접속
   - "Import Project" 클릭
   - GitHub 저장소 선택
   - 자동 배포 설정 (main 브랜치 배포)

2. **환경 변수 설정**
   ```bash
   # Vercel 대시보드 → Settings → Environment Variables
   # 필요한 변수 추가:
   VITE_API_URL=https://api.example.com
   VITE_APP_ENV=production
   ```

3. **빌드 설정**
   - Framework: `Other`
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

### 1.3 커스텀 도메인 연결

```bash
# Vercel CLI로 도메인 연결
vercel env pull           # 환경 변수 가져오기
vercel env add DOMAIN_NAME your-domain.com
```

또는 Vercel 대시보드에서:
1. Settings → Domains
2. "Add Domain" 클릭
3. DNS 레코드 업데이트

### 1.4 배포 모니터링

```bash
# 배포 로그 확인
vercel logs

# 실시간 모니터링
vercel logs --follow

# 이전 배포 확인
vercel list
```

---

## 2️⃣ Netlify 배포

GitHub 자동 배포를 지원하는 간단한 플랫폼입니다.

### 2.1 Netlify 계정 생성 및 연결

1. [netlify.com](https://netlify.com) 접속
2. "Sign up" → GitHub로 가입
3. GitHub 계정 인증

### 2.2 자동 배포 설정

1. **새 사이트 생성**
   - "Add new site" → "Import an existing project"
   - GitHub 저장소 선택
   - "Deploy site" 클릭

2. **빌드 설정**
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Node version: `18.x` 이상

3. **환경 변수 설정**
   ```bash
   # Site settings → Build & deploy → Environment
   VITE_API_URL=https://api.example.com
   VITE_APP_ENV=production
   ```

### 2.3 배포 트리거

- **자동**: main 브랜치에 push할 때마다 배포
- **수동**: Netlify 대시보드에서 "Trigger deploy" 클릭

### 2.4 도메인 연결

```bash
# Netlify CLI 설치
npm install -g netlify-cli

# 도메인 설정
netlify open --admin
```

---

## 3️⃣ GitHub Pages 배포

정적 사이트를 무료로 호스팅합니다.

### 3.1 저장소 설정

1. **GitHub 저장소 설정**
   - Settings → Pages
   - Source: "Deploy from a branch"
   - Branch: `gh-pages` 또는 `main`
   - Folder: `/root` 또는 `/docs`

### 3.2 배포 스크립트 추가

```json
{
  "scripts": {
    "build": "tsc && vite build",
    "deploy": "npm run build && gh-pages -d dist"
  },
  "devDependencies": {
    "gh-pages": "^6.1.0"
  }
}
```

### 3.3 배포 실행

```bash
npm install gh-pages --save-dev
npm run deploy
```

### 3.4 vite.config.ts 수정

```typescript
export default {
  base: '/ui-component-gallery/',  // 저장소 이름
  // ... 기타 설정
}
```

---

## 4️⃣ Docker 배포

컨테이너를 사용한 어디서나 배포 가능한 방식입니다.

### 4.1 Dockerfile 작성

프로젝트 루트에 `Dockerfile` 생성:

```dockerfile
# 빌드 스테이지
FROM node:18-alpine AS builder

WORKDIR /app

# 의존성 설치
COPY package*.json ./
RUN npm ci

# 빌드
COPY . .
RUN npm run build

# 프로덕션 스테이지
FROM node:18-alpine

WORKDIR /app

# 가벼운 HTTP 서버 설치
RUN npm install -g serve

# 빌드된 파일 복사
COPY --from=builder /app/dist ./dist

# 포트 노출
EXPOSE 3000

# 서버 시작
CMD ["serve", "-s", "dist", "-l", "3000"]
```

### 4.2 Docker 빌드 및 실행

```bash
# 이미지 빌드
docker build -t ui-component-gallery:latest .

# 컨테이너 실행
docker run -p 3000:3000 ui-component-gallery:latest

# 백그라운드 실행
docker run -d -p 3000:3000 \
  -e VITE_API_URL=https://api.example.com \
  --name gallery \
  ui-component-gallery:latest
```

### 4.3 Docker Compose (다중 서비스)

`docker-compose.yml` 작성:

```yaml
version: '3.8'

services:
  gallery:
    build: .
    ports:
      - "3000:3000"
    environment:
      - VITE_API_URL=${VITE_API_URL}
      - VITE_APP_ENV=production
    restart: unless-stopped

  # 역프록시 (선택)
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
    depends_on:
      - gallery
```

배포:
```bash
docker-compose up -d
```

### 4.4 클라우드 배포

#### AWS ECR + ECS
```bash
# ECR 저장소 생성
aws ecr create-repository --repository-name ui-gallery

# 이미지 푸시
docker tag ui-component-gallery:latest \
  123456789.dkr.ecr.us-east-1.amazonaws.com/ui-gallery:latest
docker push 123456789.dkr.ecr.us-east-1.amazonaws.com/ui-gallery:latest
```

#### Google Cloud Run
```bash
# 이미지 빌드 및 푸시
gcloud builds submit --tag gcr.io/PROJECT_ID/ui-gallery

# 배포
gcloud run deploy ui-gallery \
  --image gcr.io/PROJECT_ID/ui-gallery \
  --platform managed \
  --region us-central1
```

---

## 5️⃣ Node.js Express 서버 배포

자체 서버에 배포하는 방법입니다.

### 5.1 Express 서버 설정

프로젝트 루트에 `server.js` 생성:

```javascript
import express from 'express';
import { fileURLToPath } from 'url';
import path from 'path';

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// 정적 파일 제공
app.use(express.static(path.join(__dirname, 'dist')));

// SPA 라우팅 지원
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist/index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
```

### 5.2 package.json 수정

```json
{
  "scripts": {
    "start": "node server.js",
    "build": "tsc && vite build",
    "production": "npm run build && npm start"
  },
  "dependencies": {
    "express": "^4.18.0"
  }
}
```

### 5.3 배포

```bash
# 서버 시작
npm run start

# 프로덕션 빌드 후 시작
npm run production
```

### 5.4 PM2로 프로세스 관리

```bash
# PM2 설치
npm install -g pm2

# 앱 시작
pm2 start server.js --name "ui-gallery"

# 자동 재시작 설정
pm2 startup
pm2 save

# 상태 확인
pm2 status
pm2 logs ui-gallery
```

---

## 6️⃣ AWS Lambda + CloudFront 배포 (서버리스)

비용 효율적인 서버리스 배포입니다.

### 6.1 S3 버킷 생성

```bash
# S3 버킷 생성
aws s3 mb s3://ui-component-gallery-prod

# 정적 웹사이트 호스팅 활성화
aws s3api put-bucket-website \
  --bucket ui-component-gallery-prod \
  --website-configuration IndexDocument={Suffix=index.html},ErrorDocument={Key=index.html}

# 버킷 정책 설정 (공개 읽기 권한)
# AWS 콘솔에서 Bucket Policy 설정
```

### 6.2 빌드 및 배포

```bash
# 프로덕션 빌드
npm run build

# S3에 업로드
aws s3 sync dist/ s3://ui-component-gallery-prod --delete
```

### 6.3 CloudFront CDN 설정

```bash
# AWS 콘솔에서 CloudFront 배포 생성:
# 1. Origin: S3 버킷 선택
# 2. Default root object: index.html
# 3. Viewer protocol policy: Redirect HTTP to HTTPS
# 4. Custom error response: /index.html로 리다이렉트
```

---

## 7️⃣ 환경 변수 설정

### 7.1 .env 파일 생성

프로젝트 루트에 `.env.production` 생성:

```env
# API 설정
VITE_API_URL=https://api.yourdomain.com
VITE_API_TIMEOUT=30000

# 앱 설정
VITE_APP_ENV=production
VITE_APP_NAME=UI Component Gallery
VITE_APP_VERSION=0.1.0

# 분석 (선택)
VITE_SENTRY_DSN=https://sentry.io/your-project
VITE_GOOGLE_ANALYTICS_ID=G-XXXXXXXXXX

# 기능 플래그 (선택)
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_ERROR_REPORTING=true
VITE_ENABLE_BETA_FEATURES=false
```

### 7.2 보안 고려사항

- **민감한 정보는 포함하지 않기**
  - API 키는 백엔드에서만 처리
  - 공개 API 키만 환경 변수에 포함

- **`VITE_` 접두사**
  - 클라이언트에 노출될 변수만 `VITE_` 접두사 사용
  - 다른 변수는 빌드 시 제외됨

---

## 8️⃣ 빌드 최적화

### 8.1 번들 크기 분석

```bash
# 번들 분석기 설치
npm install -D rollup-plugin-visualizer

# Vite 플러그인 추가 (vite.config.ts)
import { visualizer } from 'rollup-plugin-visualizer';

export default {
  plugins: [
    visualizer({
      open: true,
      gzipSize: true,
      brotliSize: true,
    })
  ]
}

# 빌드 시 자동으로 분석 화면 열림
npm run build
```

### 8.2 Code Splitting 설정

vite.config.ts:
```typescript
export default {
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor': ['react', 'react-dom'],
          'zustand': ['zustand'],
          'ui': ['dompurify', 'prismjs'],
        }
      }
    },
    chunkSizeWarningLimit: 500,
  }
}
```

### 8.3 압축 설정

```typescript
export default {
  build: {
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        dead_code: true,
      }
    }
  }
}
```

---

## 9️⃣ 모니터링 및 운영

### 9.1 에러 추적 (Sentry)

1. **Sentry 계정 생성**
   - [sentry.io](https://sentry.io) 접속
   - 프로젝트 생성 (React 선택)

2. **설치 및 설정**
   ```bash
   npm install @sentry/react @sentry/tracing
   ```

   main.tsx:
   ```typescript
   import * as Sentry from "@sentry/react";

   Sentry.init({
     dsn: import.meta.env.VITE_SENTRY_DSN,
     environment: import.meta.env.VITE_APP_ENV,
     tracesSampleRate: 1.0,
     integrations: [
       new Sentry.Replay({
         maskAllText: true,
         blockAllMedia: true,
       }),
     ],
     replaysSessionSampleRate: 0.1,
     replaysOnErrorSampleRate: 1.0,
   });
   ```

### 9.2 성능 모니터링 (Google Analytics)

```bash
npm install @react-ga/core @react-ga/event-handler
```

App.tsx:
```typescript
import ReactGA from '@react-ga/core';

if (import.meta.env.VITE_ENABLE_ANALYTICS) {
  ReactGA.initialize(import.meta.env.VITE_GOOGLE_ANALYTICS_ID);
}
```

### 9.3 로그 모니터링

```typescript
// utils/logger.ts
export const logger = {
  info: (message: string, data?: any) => {
    console.log(`[INFO] ${message}`, data);
    if (import.meta.env.VITE_ENABLE_ANALYTICS) {
      logToAnalytics(message, data);
    }
  },
  error: (message: string, error?: any) => {
    console.error(`[ERROR] ${message}`, error);
    Sentry.captureException(error);
  }
};
```

---

## 🔟 배포 후 확인사항

### 배포 후 체크리스트

- [ ] 웹사이트 접속 확인
- [ ] 모든 페이지 로딩 확인
- [ ] 갤러리 컴포넌트 표시 확인
- [ ] 상세 모달 기능 테스트
- [ ] 검색/필터 기능 테스트
- [ ] 다크 모드 전환 테스트
- [ ] 모바일 반응형 확인
- [ ] 성능 측정 (Lighthouse)

### 성능 기준

| 메트릭 | 목표 | 도구 |
|-------|------|------|
| LCP | < 2.5초 | PageSpeed Insights |
| FID | < 100ms | Web Vitals |
| CLS | < 0.1 | Web Vitals |
| FCP | < 1.8초 | PageSpeed Insights |

### Lighthouse 성능 점수 확인

```bash
# 로컬에서 확인
npm run build
npm run preview

# Chrome DevTools → Lighthouse 탭
# → Generate report 클릭
```

---

## 🔗 롤백 전략

### Vercel 롤백

```bash
# 이전 배포로 롤백
vercel rollback

# 특정 배포로 롤백
vercel rollback [deployment-id]
```

### Netlify 롤백

1. Netlify 대시보드 → Deployments
2. 이전 배포 선택
3. "Restore deployment" 클릭

### GitHub Pages 롤백

```bash
# 이전 커밋으로 되돌리기
git revert HEAD
git push origin main
```

### 수동 배포 롤백

```bash
# Docker
docker stop gallery && docker rm gallery
docker run -d -p 3000:3000 ui-component-gallery:previous

# PM2
pm2 restart all
```

---

## ⚠️ 트러블슈팅

### 배포 후 흰 화면 (White Screen)

**원인**: HTML 파일을 찾을 수 없음
- **Vercel/Netlify**: Output directory 확인 (`dist`)
- **Express**: `res.sendFile(path.join(__dirname, 'dist/index.html'))`

### 정적 파일 404 에러

**원인**: 정적 파일 경로 오류
- 빌드 후 `dist/` 폴더 구조 확인
- 웹서버 설정 확인
- `vite.config.ts`의 `base` 경로 확인

### 환경 변수 인식 안 됨

**원인**: 빌드 시 변수가 번들에 포함되지 않음
- 변수명에 `VITE_` 접두사 확인
- 빌드 후 재배포

### CORS 에러

**원인**: API 엔드포인트와 클라이언트 도메인 불일치
- 백엔드 CORS 설정 확인
- 환경 변수의 API URL 확인

### 메모리 부족

**원인**: Node.js 메모리 제한
```bash
# Node.js 메모리 증가
NODE_OPTIONS="--max-old-space-size=2048" npm run build
```

---

## 📞 지원 및 문의

배포 중 문제가 발생하면:

1. **로그 확인**
   - 웹 콘솔 (F12)
   - 서버 로그
   - 배포 플랫폼 로그

2. **에러 메시지 복사**
   - 전체 스택 트레이스 캡처
   - 환경 정보 기록

3. **커뮤니티 지원**
   - GitHub Issues
   - Stack Overflow (`vercel`, `netlify` 태그)
   - Vite Discord

---

**마지막 업데이트**: 2025년 11월
**배포 준비 상태**: 🟢 준비 완료
