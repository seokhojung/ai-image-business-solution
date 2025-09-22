# 🚀 Google OAuth 배포 가이드

## 📋 **개요**

AI 비즈니스 솔루션의 Google OAuth 2.0 로그인 시스템을 프로덕션 환경에 안전하고 효율적으로 배포하기 위한 완전한 가이드입니다. 환경별 설정부터 운영 모니터링까지 모든 배포 과정을 다룹니다.

## 🌍 **배포 환경별 설정**

### 개발 환경 (Development)

#### 로컬 개발 설정
```bash
# .env.development
VITE_GOOGLE_CLIENT_ID=123456789-dev.apps.googleusercontent.com
VITE_API_URL=http://localhost:5173
VITE_ENVIRONMENT=development
```

#### 개발 서버 실행
```bash
# 개발 서버 시작
npm run dev

# 타입체크와 함께 실행
npx tsc --noEmit && npm run dev

# 네트워크 노출 (팀 테스트용)
npm run dev -- --host 0.0.0.0
```

#### Google Cloud Console 개발 설정
```bash
# JavaScript origins (개발용)
- http://localhost:5173
- http://127.0.0.1:5173
- http://192.168.1.100:5173  # 팀 테스트용 IP

# Authorized redirect URIs (선택적)
- http://localhost:5173/auth/callback
```

### 스테이징 환경 (Staging)

#### 스테이징 환경 변수
```bash
# .env.staging
VITE_GOOGLE_CLIENT_ID=123456789-staging.apps.googleusercontent.com
VITE_API_URL=https://staging.yourdomain.com
VITE_ENVIRONMENT=staging
```

#### 스테이징 배포 스크립트
```bash
#!/bin/bash
# deploy-staging.sh

echo "🚀 스테이징 환경 배포 시작..."

# 환경 설정
cp .env.staging .env.local

# 빌드
npm run build

# 배포 (Vercel 예시)
vercel --prod --env VITE_GOOGLE_CLIENT_ID=$STAGING_CLIENT_ID

echo "✅ 스테이징 배포 완료!"
```

### 프로덕션 환경 (Production)

#### 프로덕션 환경 변수
```bash
# .env.production
VITE_GOOGLE_CLIENT_ID=123456789-prod.apps.googleusercontent.com
VITE_API_URL=https://yourdomain.com
VITE_ENVIRONMENT=production
```

#### 프로덕션 보안 설정
```bash
# Google Cloud Console 프로덕션 설정
JavaScript origins:
- https://yourdomain.com
- https://www.yourdomain.com

# 개발용 origins 제거 필수
❌ http://localhost:5173  # 프로덕션에서 제거
❌ http://127.0.0.1:5173   # 프로덕션에서 제거
```

## 🌐 **플랫폼별 배포 가이드**

### Vercel 배포

#### vercel.json 설정
```json
{
  "version": 2,
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/static-build",
      "config": {
        "distDir": "dist"
      }
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "/index.html"
    }
  ],
  "env": {
    "VITE_GOOGLE_CLIENT_ID": "@google-client-id-prod"
  },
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
        },
        {
          "key": "Referrer-Policy",
          "value": "strict-origin-when-cross-origin"
        },
        {
          "key": "Content-Security-Policy",
          "value": "default-src 'self'; script-src 'self' 'unsafe-inline' https://accounts.google.com https://aistudiocdn.com https://cdn.tailwindcss.com; connect-src 'self' https://www.googleapis.com https://ai.google.dev; img-src 'self' https://developers.google.com data:; style-src 'self' 'unsafe-inline' https://rsms.me https://cdn.tailwindcss.com; font-src 'self' https://rsms.me;"
        }
      ]
    }
  ]
}
```

#### Vercel 환경 변수 설정
```bash
# Vercel CLI로 환경 변수 설정
vercel env add VITE_GOOGLE_CLIENT_ID production

# 또는 Vercel 대시보드에서 설정
# Settings > Environment Variables
Name: VITE_GOOGLE_CLIENT_ID
Value: your_production_client_id
Environment: Production, Preview, Development
```

#### Vercel 배포 스크립트
```bash
#!/bin/bash
# deploy-vercel.sh

echo "🚀 Vercel 프로덕션 배포 시작..."

# 빌드 테스트
npm run build

# 배포
vercel --prod

# 배포 URL 출력
echo "✅ 배포 완료! URL을 Google Cloud Console에 추가하세요."
```

### Netlify 배포

#### netlify.toml 설정
```toml
[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  VITE_GOOGLE_CLIENT_ID = "your_production_client_id"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"
    Content-Security-Policy = "default-src 'self'; script-src 'self' 'unsafe-inline' https://accounts.google.com https://aistudiocdn.com https://cdn.tailwindcss.com; connect-src 'self' https://www.googleapis.com https://ai.google.dev; img-src 'self' https://developers.google.com data:; style-src 'self' 'unsafe-inline' https://rsms.me https://cdn.tailwindcss.com; font-src 'self' https://rsms.me;"
```

#### Netlify 환경 변수 설정
```bash
# Netlify CLI
npm install -g netlify-cli
netlify login
netlify env:set VITE_GOOGLE_CLIENT_ID your_production_client_id

# 또는 Netlify 대시보드
# Site settings > Environment variables
```

### GitHub Pages 배포

#### GitHub Actions 워크플로우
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
    - name: Checkout
      uses: actions/checkout@v3

    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'

    - name: Install dependencies
      run: npm ci

    - name: Build
      run: npm run build
      env:
        VITE_GOOGLE_CLIENT_ID: ${{ secrets.VITE_GOOGLE_CLIENT_ID }}

    - name: Deploy to GitHub Pages
      uses: peaceiris/actions-gh-pages@v3
      with:
        github_token: ${{ secrets.GITHUB_TOKEN }}
        publish_dir: ./dist
```

#### GitHub Pages 설정
```bash
# GitHub Repository Settings
# Pages > Source: GitHub Actions

# Environment Variables
# Settings > Secrets and variables > Actions
# New repository secret:
Name: VITE_GOOGLE_CLIENT_ID
Value: your_production_client_id
```

## 🔧 **빌드 최적화**

### Vite 프로덕션 최적화

#### vite.config.ts 프로덕션 설정
```typescript
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')

  return {
    plugins: [react()],

    // 프로덕션 최적화
    build: {
      minify: 'terser',
      terserOptions: {
        compress: {
          drop_console: mode === 'production',
          drop_debugger: mode === 'production'
        }
      },
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ['react', 'react-dom'],
            auth: ['@google/genai']
          }
        }
      },
      sourcemap: mode !== 'production'
    },

    // 환경 변수 설정
    define: {
      'process.env.GOOGLE_CLIENT_ID': JSON.stringify(env.VITE_GOOGLE_CLIENT_ID),
      'process.env.ENVIRONMENT': JSON.stringify(mode)
    },

    // 프리뷰 서버 설정
    preview: {
      port: 4173,
      host: true
    }
  }
})
```

### 코드 분할 및 지연 로딩

#### 컴포넌트 지연 로딩
```typescript
// App.tsx 최적화
import { lazy, Suspense } from 'react'

// OAuth 관련 컴포넌트 지연 로딩
const LoginButton = lazy(() => import('./components/auth/LoginButton'))
const UserProfile = lazy(() => import('./components/auth/UserProfile'))

const App: React.FC = () => {
  return (
    <div>
      <Suspense fallback={<div>로딩 중...</div>}>
        <LoginButton />
        <UserProfile />
      </Suspense>
    </div>
  )
}
```

## 🔒 **프로덕션 보안 설정**

### HTTPS 강제 설정

#### Vercel HTTPS 리디렉션
```json
// vercel.json
{
  "routes": [
    {
      "src": "/(.*)",
      "headers": {
        "Strict-Transport-Security": "max-age=31536000; includeSubDomains"
      },
      "dest": "/index.html"
    }
  ]
}
```

#### Netlify HTTPS 리디렉션
```toml
# netlify.toml
[[redirects]]
  from = "http://yourdomain.com/*"
  to = "https://yourdomain.com/:splat"
  status = 301
  force = true
```

### 보안 헤더 설정

#### 고급 보안 헤더
```typescript
// 보안 헤더 설정 유틸리티
export const securityHeaders = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy': `
    default-src 'self';
    script-src 'self' 'unsafe-inline' https://accounts.google.com https://aistudiocdn.com;
    connect-src 'self' https://www.googleapis.com https://ai.google.dev;
    img-src 'self' https://developers.google.com data:;
    style-src 'self' 'unsafe-inline' https://rsms.me;
    font-src 'self' https://rsms.me;
  `.replace(/\s+/g, ' ').trim()
}
```

## 📊 **배포 모니터링**

### 배포 상태 확인 스크립트

#### 자동 배포 검증
```bash
#!/bin/bash
# verify-deployment.sh

DOMAIN="https://yourdomain.com"

echo "🔍 배포 검증 시작..."

# 1. 웹사이트 접근 확인
HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" $DOMAIN)
if [ $HTTP_STATUS -eq 200 ]; then
  echo "✅ 웹사이트 접근 성공 (HTTP $HTTP_STATUS)"
else
  echo "❌ 웹사이트 접근 실패 (HTTP $HTTP_STATUS)"
  exit 1
fi

# 2. Google Identity Services 로딩 확인
if curl -s $DOMAIN | grep -q "accounts.google.com/gsi/client"; then
  echo "✅ Google Identity Services CDN 로딩 확인"
else
  echo "❌ Google Identity Services CDN 누락"
fi

# 3. 환경 변수 확인 (브라우저에서)
echo "🔍 브라우저에서 다음 확인 필요:"
echo "- console.log('Client ID:', import.meta.env.VITE_GOOGLE_CLIENT_ID)"
echo "- Google 로그인 버튼 렌더링"
echo "- OAuth 팝업 동작"

echo "✅ 배포 검증 완료!"
```

### 성능 모니터링

#### Lighthouse 자동 검사
```bash
#!/bin/bash
# performance-check.sh

npm install -g lighthouse

echo "🔍 성능 검사 시작..."

lighthouse https://yourdomain.com \
  --output=html \
  --output-path=./lighthouse-report.html \
  --chrome-flags="--headless" \
  --only-categories=performance,accessibility,best-practices,seo

echo "📊 성능 리포트: lighthouse-report.html"
```

### 에러 모니터링 설정

#### Sentry 통합 (선택적)
```typescript
// main.tsx에 Sentry 추가
import * as Sentry from "@sentry/react"

if (import.meta.env.PROD) {
  Sentry.init({
    dsn: "your_sentry_dsn",
    integrations: [
      new Sentry.BrowserTracing(),
    ],
    tracesSampleRate: 1.0,
  })
}
```

## 🔄 **CI/CD 파이프라인**

### GitHub Actions 완전 파이프라인

#### 전체 배포 워크플로우
```yaml
# .github/workflows/deploy-production.yml
name: Production Deployment

on:
  push:
    branches: [ main ]
    tags: [ 'v*' ]

env:
  NODE_VERSION: '18'

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3

    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: ${{ env.NODE_VERSION }}
        cache: 'npm'

    - name: Install dependencies
      run: npm ci

    - name: Run tests
      run: npm run test
      env:
        VITE_GOOGLE_CLIENT_ID: ${{ secrets.TEST_GOOGLE_CLIENT_ID }}

    - name: Build test
      run: npm run build
      env:
        VITE_GOOGLE_CLIENT_ID: ${{ secrets.VITE_GOOGLE_CLIENT_ID }}

  security-scan:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3

    - name: Run security audit
      run: npm audit --audit-level high

    - name: Scan for secrets
      uses: trufflesecurity/trufflehog@main
      with:
        path: ./
        base: main
        head: HEAD

  deploy:
    needs: [test, security-scan]
    runs-on: ubuntu-latest
    if: success()

    steps:
    - uses: actions/checkout@v3

    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: ${{ env.NODE_VERSION }}
        cache: 'npm'

    - name: Install dependencies
      run: npm ci

    - name: Build for production
      run: npm run build
      env:
        VITE_GOOGLE_CLIENT_ID: ${{ secrets.VITE_GOOGLE_CLIENT_ID }}

    - name: Deploy to Vercel
      uses: amondnet/vercel-action@v25
      with:
        vercel-token: ${{ secrets.VERCEL_TOKEN }}
        vercel-org-id: ${{ secrets.ORG_ID }}
        vercel-project-id: ${{ secrets.PROJECT_ID }}
        vercel-args: '--prod'

    - name: Verify deployment
      run: |
        sleep 30
        curl -f https://yourdomain.com || exit 1

  notify:
    needs: [deploy]
    runs-on: ubuntu-latest
    if: always()

    steps:
    - name: Notify deployment status
      uses: 8398a7/action-slack@v3
      with:
        status: ${{ job.status }}
        text: 'OAuth 배포 ${{ job.status }}: https://yourdomain.com'
      env:
        SLACK_WEBHOOK_URL: ${{ secrets.SLACK_WEBHOOK }}
```

## 🚨 **배포 중 문제 해결**

### 일반적인 배포 오류

#### 1. 환경 변수 누락
```bash
# 증상: 빌드 성공, 런타임 오류
Error: Google Client ID not found

# 해결:
1. 배포 플랫폼에서 환경 변수 확인
2. VITE_ 접두사 확인
3. 빌드 로그에서 환경 변수 로딩 확인
```

#### 2. OAuth 도메인 미등록
```bash
# 증상: 로그인 시 도메인 오류
Error: redirect_uri_mismatch

# 해결:
1. Google Cloud Console > Credentials
2. JavaScript origins에 배포 도메인 추가
3. 캐시 클리어 및 재배포
```

#### 3. CSP 정책 오류
```bash
# 증상: Google 스크립트 로딩 실패
Content Security Policy directive violated

# 해결:
1. CSP 헤더에 accounts.google.com 추가
2. script-src에 'unsafe-inline' 추가 (필요시)
3. 브라우저 개발자 도구에서 오류 확인
```

### 롤백 절차

#### 긴급 롤백 스크립트
```bash
#!/bin/bash
# emergency-rollback.sh

echo "🚨 긴급 롤백 시작..."

# 이전 버전으로 롤백 (Vercel)
vercel rollback

# 또는 Git 태그 기반 롤백
LAST_GOOD_TAG=$(git tag --sort=-version:refname | head -1)
git checkout $LAST_GOOD_TAG
npm run build
vercel --prod

echo "✅ 롤백 완료: $LAST_GOOD_TAG"
```

## 📈 **배포 후 운영**

### 모니터링 대시보드

#### 핵심 메트릭
```typescript
// 모니터링할 주요 지표
const deploymentMetrics = {
  // 성능 지표
  loadTime: '<3초',
  timeToInteractive: '<5초',
  firstContentfulPaint: '<2초',

  // 기능 지표
  loginSuccessRate: '>95%',
  tokenRefreshRate: '>98%',
  apiCallSuccessRate: '>99%',

  // 사용자 지표
  bounceRate: '<30%',
  sessionDuration: '>5분',
  conversionRate: '>70%'
}
```

### 자동화된 헬스체크

#### 정기 상태 확인
```bash
#!/bin/bash
# health-check.sh (cron으로 매 15분 실행)

DOMAIN="https://yourdomain.com"
SLACK_WEBHOOK="your_slack_webhook_url"

# 웹사이트 응답 확인
if ! curl -f $DOMAIN > /dev/null 2>&1; then
  curl -X POST -H 'Content-type: application/json' \
    --data '{"text":"🚨 웹사이트 다운: '$DOMAIN'"}' \
    $SLACK_WEBHOOK
fi

# Google OAuth 테스트 (JavaScript 실행 필요)
# Playwright 또는 Puppeteer 사용 권장
```

### 업데이트 배포 절차

#### 단계별 업데이트
```bash
#!/bin/bash
# update-deployment.sh

echo "🔄 업데이트 배포 시작..."

# 1. 백업
git tag "backup-$(date +%Y%m%d-%H%M%S)"

# 2. 테스트
npm run test
npm run test:e2e

# 3. 스테이징 배포
./deploy-staging.sh

# 4. 스테이징 검증
sleep 60
./verify-deployment.sh staging

# 5. 프로덕션 배포
echo "스테이징 검증 완료. 프로덕션 배포를 진행하시겠습니까? (y/N)"
read -r CONFIRM

if [ "$CONFIRM" = "y" ]; then
  ./deploy-production.sh
  ./verify-deployment.sh production
else
  echo "배포 취소됨"
fi
```

## 📋 **배포 체크리스트**

### 배포 전 확인사항
- [ ] 모든 테스트 통과
- [ ] 보안 스캔 완료
- [ ] 환경 변수 설정 확인
- [ ] Google Cloud Console 도메인 등록
- [ ] CSP 정책 업데이트
- [ ] 백업 태그 생성

### 배포 중 모니터링
- [ ] 빌드 성공 확인
- [ ] 배포 플랫폼 상태 확인
- [ ] DNS 전파 확인
- [ ] SSL 인증서 확인

### 배포 후 검증
- [ ] 웹사이트 접근 테스트
- [ ] Google 로그인 기능 테스트
- [ ] API 호출 테스트
- [ ] 모바일 호환성 확인
- [ ] 성능 지표 확인
- [ ] 에러 로그 모니터링

---

**📋 배포 문서 정보**
- **작성일**: 2025-09-22
- **지원 플랫폼**: Vercel, Netlify, GitHub Pages
- **필요 도구**: Node.js 18+, npm, Git
- **배포 시간**: 5-15분 (플랫폼별)
- **문서 버전**: v1.0