# 🛠️ Google OAuth 설정 가이드

## 📋 **개요**

Google OAuth 2.0 인증을 위한 Google Cloud Console 설정부터 프로젝트 환경 구성까지의 완전한 설정 가이드입니다. 브라우저 환경에 최적화된 설정 방법을 다룹니다.

## 🔧 **Google Cloud Console 설정**

### 1단계: 프로젝트 생성 및 API 활성화

#### 프로젝트 설정
```bash
1. Google Cloud Console 접속
   https://console.cloud.google.com

2. 새 프로젝트 생성 또는 기존 프로젝트 선택
   - 프로젝트 이름: ai-business-solution (또는 원하는 이름)
   - 결제 계정: 필요시 연결

3. 필수 API 활성화
   APIs & Services > Library 이동
   - Google Identity Services API (활성화)
   - Generative Language API (활성화)
```

#### API 활성화 확인
```bash
# 활성화되어야 할 API 목록
✅ Google Identity Services API
✅ Generative Language API
✅ People API (사용자 정보 조회용)
```

### 2단계: OAuth 동의 화면 구성

#### OAuth 동의 화면 설정
```bash
1. APIs & Services > OAuth consent screen 이동

2. User Type 선택
   - 내부용: 내부 사용자만 (G Suite 조직)
   - 외부용: 모든 사용자 (권장)

3. 앱 정보 입력
   - 앱 이름: AI Business Solution
   - 사용자 지원 이메일: your-email@example.com
   - 앱 로고: (선택적) 120x120px 이미지
   - 개발자 연락처 정보: your-email@example.com
```

#### 스코프 설정
```bash
4. 스코프 추가
   필수 스코프:
   - openid
   - email
   - profile
   - https://www.googleapis.com/auth/generative-language.retriever

5. 테스트 사용자 추가 (개발 단계)
   - 개발자 이메일 추가
   - 팀원 이메일 추가 (필요시)
```

### 3단계: OAuth 2.0 클라이언트 생성

#### 클라이언트 ID 생성
```bash
1. APIs & Services > Credentials 이동

2. Create Credentials > OAuth 2.0 Client IDs 선택

3. Application type: Web application

4. 이름: AI Business Solution Web Client

5. Authorized JavaScript origins 설정:
   개발 환경:
   - http://localhost:5173
   - http://127.0.0.1:5173

   프로덕션 환경:
   - https://yourdomain.com
   - https://www.yourdomain.com

6. Authorized redirect URIs (선택적):
   # Google Identity Services 사용 시 불필요
   # 하지만 백업용으로 설정 권장
   - http://localhost:5173/auth/callback
   - https://yourdomain.com/auth/callback
```

#### 클라이언트 정보 저장
```bash
7. 생성된 클라이언트 정보 복사
   Client ID: 123456789-abcdefghijk.apps.googleusercontent.com
   Client Secret: (브라우저에서는 사용 안함)

8. JSON 다운로드 (백업용)
   Download JSON 버튼으로 credential 파일 저장
```

## 🔑 **환경 변수 설정**

### 현재 프로젝트 구조에 맞는 설정

#### .env.local 파일 생성
```bash
# 프로젝트 루트에 .env.local 파일 생성
VITE_GOOGLE_CLIENT_ID=123456789-abcdefghijk.apps.googleusercontent.com

# 주의사항:
# - Client Secret은 브라우저에서 사용하지 않음
# - REDIRECT_URI는 Google Identity Services가 자동 처리
```

#### 환경별 설정 파일

**개발 환경 (.env.development)**
```bash
VITE_GOOGLE_CLIENT_ID=dev_client_id_here
```

**프로덕션 환경 (.env.production)**
```bash
VITE_GOOGLE_CLIENT_ID=prod_client_id_here
```

### vite.config.ts 수정
```typescript
// vite.config.ts (기존 설정에 추가)
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [react()],
    define: {
      // 기존 환경 변수 유지
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      // OAuth 설정 추가
      'process.env.GOOGLE_CLIENT_ID': JSON.stringify(env.VITE_GOOGLE_CLIENT_ID),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      }
    }
  };
});
```

## 📦 **CDN 라이브러리 통합**

### index.html 수정

#### Google Identity Services CDN 추가
```html
<!-- index.html의 <head> 태그에 추가 -->
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>AI Product Photo Studio</title>

    <!-- 기존 CDN -->
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="https://rsms.me/inter/inter.css">

    <!-- Google Identity Services 추가 -->
    <script src="https://accounts.google.com/gsi/client" async defer></script>

    <style>
      body {
        font-family: 'Inter', sans-serif;
      }
    </style>

    <!-- 기존 importmap 유지 -->
    <script type="importmap">
    {
      "imports": {
        "react": "https://aistudiocdn.com/react@^19.1.1",
        "react-dom/": "https://aistudiocdn.com/react-dom@^19.1.1/",
        "react/": "https://aistudiocdn.com/react@^19.1.1/",
        "@google/genai": "https://aistudiocdn.com/@google/genai@^1.17.0"
      }
    }
    </script>

    <link rel="stylesheet" href="/index.css">
  </head>
  <body class="bg-gray-50">
    <div id="root"></div>
    <script type="module" src="/index.tsx"></script>
  </body>
</html>
```

### 패키지 설치가 불필요한 이유
```bash
# 현재 프로젝트의 CDN 방식을 유지
# ✅ 장점:
# - 번들 크기 최소화
# - 의존성 관리 단순화
# - 빠른 로딩 속도
# - Google의 최신 버전 자동 적용

# ❌ 단점:
# - 네트워크 의존성
# - 오프라인 사용 불가
```

## 🔒 **보안 설정**

### Content Security Policy (CSP) 설정

#### meta 태그로 CSP 설정 (권장)
```html
<!-- index.html의 <head>에 추가 -->
<meta http-equiv="Content-Security-Policy" content="
  default-src 'self';
  script-src 'self' 'unsafe-inline' https://accounts.google.com https://aistudiocdn.com https://cdn.tailwindcss.com;
  connect-src 'self' https://www.googleapis.com https://ai.google.dev;
  img-src 'self' https://developers.google.com data:;
  style-src 'self' 'unsafe-inline' https://rsms.me https://cdn.tailwindcss.com;
  font-src 'self' https://rsms.me;
">
```

### HTTPS 설정 (프로덕션 필수)

#### 개발 환경
```bash
# localhost는 HTTP 허용 (개발용)
http://localhost:5173
```

#### 프로덕션 환경
```bash
# HTTPS 필수 (Google OAuth 요구사항)
https://yourdomain.com

# Vercel 배포 시 자동으로 HTTPS 적용됨
```

## 🧪 **설정 검증**

### 환경 변수 확인
```typescript
// App.tsx나 콘솔에서 확인
console.log('Google Client ID:', import.meta.env.VITE_GOOGLE_CLIENT_ID);

// 올바른 형식: 숫자-영문.apps.googleusercontent.com
// 예시: 123456789-abcdefghijk.apps.googleusercontent.com
```

### Google Identity Services 로딩 확인
```typescript
// 브라우저 콘솔에서 확인
console.log('Google Identity Services:', window.google?.accounts);

// 정상 로딩 시:
// {oauth2: {…}, id: {…}}
```

### OAuth 스코프 테스트
```typescript
// 개발자 도구에서 테스트
window.google.accounts.oauth2.initTokenClient({
  client_id: 'your_client_id',
  scope: 'https://www.googleapis.com/auth/generative-language.retriever',
  callback: (response) => console.log('Token:', response)
}).requestAccessToken();
```

## 🔄 **배포 환경별 설정**

### Vercel 배포 설정

#### vercel.json 환경 변수
```json
{
  "env": {
    "VITE_GOOGLE_CLIENT_ID": "@google-client-id"
  },
  "build": {
    "env": {
      "VITE_GOOGLE_CLIENT_ID": "@google-client-id"
    }
  }
}
```

#### Vercel 대시보드 설정
```bash
1. Vercel 프로젝트 > Settings > Environment Variables

2. 환경 변수 추가:
   Name: VITE_GOOGLE_CLIENT_ID
   Value: your_google_client_id_here
   Environment: Production, Preview, Development

3. 배포 URL을 Google Cloud Console에 추가:
   https://yourproject.vercel.app
```

### Netlify 배포 설정

#### netlify.toml 환경 변수
```toml
[build.environment]
  VITE_GOOGLE_CLIENT_ID = "your_google_client_id"
```

#### Netlify 대시보드 설정
```bash
1. Netlify 사이트 > Site settings > Environment variables

2. 환경 변수 추가:
   Key: VITE_GOOGLE_CLIENT_ID
   Value: your_google_client_id_here
```

## ⚠️ **일반적인 설정 문제**

### 1. Client ID 형식 오류
```bash
❌ 잘못된 형식:
- 숫자만: 123456789
- 불완전한 주소: 123456789-abc

✅ 올바른 형식:
- 123456789-abcdefghijklmnop.apps.googleusercontent.com
```

### 2. Authorized JavaScript origins 누락
```bash
❌ 문제: localhost 추가 안함
❌ 문제: 프로덕션 도메인 누락

✅ 해결: 모든 환경 도메인 추가
- http://localhost:5173
- https://yourdomain.com
```

### 3. 환경 변수 로딩 실패
```bash
❌ 문제: .env 파일명 오류 (.env vs .env.local)
❌ 문제: VITE_ 접두사 누락

✅ 해결: 정확한 파일명과 접두사 사용
- 파일: .env.local
- 변수: VITE_GOOGLE_CLIENT_ID
```

## 📋 **설정 완료 체크리스트**

### Google Cloud Console
- [ ] 프로젝트 생성 및 API 활성화
- [ ] OAuth 동의 화면 구성
- [ ] OAuth 2.0 클라이언트 생성
- [ ] JavaScript origins 설정

### 프로젝트 환경
- [ ] .env.local 파일 생성
- [ ] VITE_GOOGLE_CLIENT_ID 환경 변수 설정
- [ ] vite.config.ts 환경 변수 추가
- [ ] index.html Google Identity Services CDN 추가

### 보안 설정
- [ ] CSP 헤더 설정 (선택적)
- [ ] HTTPS 환경 준비 (프로덕션)
- [ ] API 키 보안 검토

### 배포 환경
- [ ] 배포 플랫폼 환경 변수 설정
- [ ] 프로덕션 도메인 OAuth 등록
- [ ] 배포 후 동작 확인

---

**📋 설정 문서 정보**
- **작성일**: 2025-09-22
- **대상 환경**: 브라우저 (CDN 방식)
- **필수 요구사항**: Google Cloud 계정, HTTPS (프로덕션)
- **예상 소요 시간**: 30-45분
- **문서 버전**: v1.0