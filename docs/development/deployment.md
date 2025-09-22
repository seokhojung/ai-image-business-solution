# 배포 가이드

## 📋 **개요**

AI 비즈니스 솔루션을 다양한 호스팅 환경에 배포하는 완전한 가이드입니다. Vite 기반 SPA의 특성을 고려한 최적화된 배포 방법을 제공합니다.

## 🎯 **배포 전략**

### 애플리케이션 특성
```
Type: Single Page Application (SPA)
Framework: React + Vite
Build Output: Static Files (HTML, CSS, JS)
External Dependencies: Google Gemini API
```

### 배포 옵션
```
1. Static Site Hosting (권장)
   - Vercel, Netlify, GitHub Pages
   - CDN 자동 제공, 빠른 배포

2. Traditional Web Hosting
   - Apache, Nginx 서버
   - 더 많은 제어권, 커스텀 설정 가능

3. Cloud Platforms
   - AWS S3 + CloudFront
   - Google Cloud Storage
   - Azure Static Web Apps
```

## 🛠️ **빌드 준비**

### 1단계: 환경 변수 확인

#### 프로덕션 환경 변수
```bash
# .env.production (프로덕션용)
VITE_GEMINI_API_KEY=your_production_api_key
VITE_APP_URL=https://your-domain.com
VITE_ENVIRONMENT=production
```

#### 환경별 API 키 관리
```bash
개발: .env.local (개인 개발용 API 키)
스테이징: .env.staging (테스트용 API 키)
프로덕션: .env.production (실제 서비스용 API 키)
```

### 2단계: 빌드 최적화

#### package.json 빌드 스크립트 확인
```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "build:staging": "vite build --mode staging",
    "build:production": "vite build --mode production"
  }
}
```

#### Vite 설정 최적화
```typescript
// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false, // 프로덕션에서는 소스맵 비활성화
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          gemini: ['@google/genai']
        }
      }
    }
  },
  base: '/', // 서브 디렉토리 배포 시 수정
})
```

## 🚀 **배포 방법별 가이드**

### Option 1: Vercel 배포 (권장)

#### 1. Vercel CLI 사용
```bash
# Vercel CLI 설치
npm i -g vercel

# 프로젝트 빌드
npm run build

# Vercel 배포
vercel

# 프로덕션 배포
vercel --prod
```

#### 2. Git 연동 자동 배포
1. [Vercel 대시보드](https://vercel.com) 접속
2. "Import Project" 클릭
3. GitHub 레포지토리 연결
4. 환경 변수 설정:
   ```
   Key: VITE_GEMINI_API_KEY
   Value: your_production_api_key
   ```
5. 배포 완료

#### 3. vercel.json 설정 (SPA 라우팅)
```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        }
      ]
    }
  ]
}
```

### Option 2: Netlify 배포

#### 1. Netlify CLI 사용
```bash
# Netlify CLI 설치
npm install -g netlify-cli

# 빌드
npm run build

# 배포
netlify deploy

# 프로덕션 배포
netlify deploy --prod
```

#### 2. _redirects 파일 (SPA 라우팅)
```bash
# public/_redirects
/*    /index.html   200
```

#### 3. netlify.toml 설정
```toml
[build]
  publish = "dist"
  command = "npm run build"

[build.environment]
  NODE_VERSION = "18"

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-XSS-Protection = "1; mode=block"
    X-Content-Type-Options = "nosniff"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### Option 3: GitHub Pages 배포

#### 1. GitHub Actions 워크플로우
```yaml
# .github/workflows/deploy.yml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest

    steps:
    - uses: actions/checkout@v4

    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '18'
        cache: 'npm'

    - name: Install dependencies
      run: npm ci

    - name: Build
      run: npm run build
      env:
        VITE_GEMINI_API_KEY: ${{ secrets.VITE_GEMINI_API_KEY }}

    - name: Deploy to GitHub Pages
      uses: peaceiris/actions-gh-pages@v3
      with:
        github_token: ${{ secrets.GITHUB_TOKEN }}
        publish_dir: ./dist
```

#### 2. 수동 배포 스크립트
```bash
# deploy-gh-pages.sh
#!/bin/bash

# 빌드
npm run build

# gh-pages 브랜치에 배포
npx gh-pages -d dist

echo "배포 완료: https://username.github.io/repository-name"
```

### Option 4: AWS S3 + CloudFront

#### 1. AWS CLI 설정
```bash
# AWS CLI 설치 및 설정
aws configure
AWS Access Key ID: your-access-key
AWS Secret Access Key: your-secret-key
Default region name: us-east-1
Default output format: json
```

#### 2. S3 버킷 생성 및 업로드
```bash
# S3 버킷 생성
aws s3 mb s3://your-app-bucket

# 빌드
npm run build

# S3에 업로드
aws s3 sync dist/ s3://your-app-bucket --delete

# 퍼블릭 읽기 권한 설정
aws s3api put-bucket-policy --bucket your-app-bucket --policy file://bucket-policy.json
```

#### 3. CloudFront 배포 설정
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::your-app-bucket/*"
    }
  ]
}
```

## 🔧 **고급 배포 설정**

### 환경별 설정 관리

#### 1. 다중 환경 지원
```typescript
// src/config/environment.ts
interface Config {
  apiKey: string;
  apiUrl: string;
  environment: 'development' | 'staging' | 'production';
}

const config: Config = {
  apiKey: import.meta.env.VITE_GEMINI_API_KEY,
  apiUrl: import.meta.env.VITE_API_URL || 'https://generativelanguage.googleapis.com',
  environment: import.meta.env.VITE_ENVIRONMENT || 'development'
};

export default config;
```

#### 2. 빌드 시간 환경 변수 주입
```typescript
// vite.config.ts
export default defineConfig({
  define: {
    __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
    __VERSION__: JSON.stringify(process.env.npm_package_version),
  }
})
```

### 성능 최적화

#### 1. 코드 분할
```typescript
// src/App.tsx
import { lazy, Suspense } from 'react';

const CategorySelector = lazy(() => import('./components/CategorySelector'));
const ImageGenerator = lazy(() => import('./components/ImageGenerator'));

function App() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      {/* 컴포넌트들 */}
    </Suspense>
  );
}
```

#### 2. 이미지 최적화
```typescript
// vite.config.ts
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        assetFileNames: (assetInfo) => {
          const info = assetInfo.name.split('.');
          const ext = info[info.length - 1];
          if (/\.(png|jpe?g|svg|gif|tiff|bmp|ico)$/i.test(assetInfo.name)) {
            return `images/[name]-[hash][extname]`;
          }
          return `assets/[name]-[hash][extname]`;
        }
      }
    }
  }
});
```

### 보안 설정

#### 1. Content Security Policy
```html
<!-- public/index.html -->
<meta http-equiv="Content-Security-Policy" content="
  default-src 'self';
  script-src 'self' 'unsafe-inline' https://accounts.google.com;
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: https:;
  connect-src 'self' https://generativelanguage.googleapis.com https://accounts.google.com;
  frame-src https://accounts.google.com;
">
```

#### 2. 보안 헤더
```
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
```

## 🔍 **배포 후 검증**

### 자동 검증 스크립트
```bash
#!/bin/bash
# verify-deployment.sh

URL="https://your-deployed-app.com"

echo "🔍 배포 검증 시작..."

# 1. 기본 접속 확인
if curl -f -s "$URL" > /dev/null; then
    echo "✅ 사이트 접속 성공"
else
    echo "❌ 사이트 접속 실패"
    exit 1
fi

# 2. API 키 로딩 확인 (브라우저에서 수동 확인 필요)
echo "🔑 브라우저에서 다음 확인 필요:"
echo "   - 개발자 도구 콘솔에 'API_KEY loaded' 메시지"
echo "   - 카테고리 선택 화면 정상 표시"
echo "   - 이미지 업로드 기능 작동"

# 3. 리소스 로딩 확인
if curl -f -s "$URL/assets/" > /dev/null; then
    echo "✅ 정적 리소스 로딩 성공"
else
    echo "⚠️  정적 리소스 경로 확인 필요"
fi

echo "🎉 기본 검증 완료"
```

### 성능 측정
```bash
# Lighthouse CI (선택적)
npm install -g @lhci/cli

# 성능 측정
lhci autorun --upload.target=temporary-public-storage

# PageSpeed Insights API 사용
curl "https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=$URL&key=$API_KEY"
```

## 🐛 **배포 문제 해결**

### 일반적인 문제들

#### 1. 환경 변수 미적용
```bash
문제: API 키가 빌드에 포함되지 않음
해결책:
1. 환경 변수명에 VITE_ 접두사 확인
2. 빌드 시점에 변수 존재 확인
3. 캐시 삭제 후 재빌드: rm -rf dist && npm run build
```

#### 2. SPA 라우팅 404 오류
```bash
문제: 새로고침 시 404 오류
해결책:
1. 서버 설정에서 모든 요청을 index.html로 리다이렉트
2. _redirects (Netlify) 또는 vercel.json (Vercel) 설정
3. .htaccess (Apache) 또는 nginx.conf (Nginx) 설정
```

#### 3. CORS 오류
```bash
문제: API 호출 시 CORS 오류
해결책:
1. 배포된 도메인이 Google Cloud Console에 등록되어 있는지 확인
2. OAuth 설정에서 허용된 도메인 목록 확인
3. API 키의 도메인 제한 설정 확인
```

### 롤백 전략
```bash
# Vercel 롤백
vercel --prod --confirm

# Netlify 롤백
netlify deploy --prod --dir=previous-build

# Git 기반 롤백
git revert HEAD
git push origin main
```

## 📊 **모니터링 설정**

### 기본 모니터링
```javascript
// src/utils/analytics.ts
export const trackPageView = (page: string) => {
  if (import.meta.env.PROD) {
    // Google Analytics 또는 다른 분석 도구
    console.log(`Page view: ${page}`);
  }
};

export const trackError = (error: Error) => {
  if (import.meta.env.PROD) {
    // 에러 추적 서비스 (Sentry 등)
    console.error('Tracked error:', error);
  }
};
```

### 업타임 모니터링
```bash
서비스 추천:
- UptimeRobot (무료)
- Pingdom
- StatusCake

모니터링 URL:
- 메인 페이지: https://your-app.com
- Health Check: https://your-app.com/health (구현 시)
```

## 📚 **추가 리소스**

### 배포 플랫폼 문서
- [Vercel 문서](https://vercel.com/docs)
- [Netlify 문서](https://docs.netlify.com/)
- [GitHub Pages 문서](https://pages.github.com/)

### 관련 프로젝트 문서
- [환경 설정 가이드](environment-setup.md)
- [시스템 아키텍처](architecture.md)
- [API 통합 가이드](../api/README.md)

---

**🚀 배포 가이드 정보**
- **작성일**: 2025-09-22
- **테스트 완료 플랫폼**: Vercel, Netlify, GitHub Pages
- **권장 플랫폼**: Vercel (최적 성능 및 사용 편의성)
- **문서 버전**: v1.0