# 🔧 Google OAuth 문제해결 가이드

## 📋 **개요**

AI 비즈니스 솔루션의 Google OAuth 2.0 로그인 시스템에서 발생할 수 있는 일반적인 문제들과 해결 방법을 다루는 완전한 트러블슈팅 가이드입니다. 브라우저 환경 특화 이슈부터 프로덕션 환경 문제까지 체계적으로 다룹니다.

## 🚨 **일반적인 문제와 해결방법**

### 1. Google Identity Services 로딩 실패

#### 증상
```bash
❌ 브라우저 콘솔 에러:
"google is not defined"
"Cannot read property 'accounts' of undefined"
```

#### 원인 분석
```typescript
// 체크 포인트
console.log('Google 객체:', window.google);
console.log('Accounts:', window.google?.accounts);
```

#### 해결 방법

**1) CDN 스크립트 확인**
```html
<!-- index.html에서 확인 -->
<script src="https://accounts.google.com/gsi/client" async defer></script>

<!-- ❌ 잘못된 순서 -->
<script type="module" src="/index.tsx"></script>
<script src="https://accounts.google.com/gsi/client" async defer></script>

<!-- ✅ 올바른 순서 -->
<script src="https://accounts.google.com/gsi/client" async defer></script>
<script type="module" src="/index.tsx"></script>
```

**2) 로딩 완료 대기**
```typescript
// AuthContext.tsx에서 Google API 로딩 대기
useEffect(() => {
  const checkGoogleLoaded = () => {
    if (window.google?.accounts) {
      setGoogleLoaded(true);
    } else {
      setTimeout(checkGoogleLoaded, 100);
    }
  };

  checkGoogleLoaded();
}, []);
```

**3) 네트워크 차단 확인**
```bash
# 브라우저 개발자 도구 > Network 탭
# accounts.google.com 요청 실패 시:
# - 방화벽/프록시 설정 확인
# - Ad-blocker 비활성화
# - CORS 정책 확인
```

### 2. Client ID 설정 오류

#### 증상
```bash
❌ OAuth 인증 실패:
"Invalid client ID"
"Client ID not found"
```

#### 해결 방법

**1) 환경 변수 확인**
```typescript
// 디버깅용 코드
console.log('Client ID:', import.meta.env.VITE_GOOGLE_CLIENT_ID);
console.log('Mode:', import.meta.env.MODE);

// 올바른 형식 확인
// ✅ 123456789-abcdefghijklmnop.apps.googleusercontent.com
// ❌ 123456789-abc (불완전)
// ❌ just-numbers-123456789 (잘못된 형식)
```

**2) .env 파일 확인**
```bash
# .env.local 파일 위치와 내용 확인
VITE_GOOGLE_CLIENT_ID=your_client_id_here

# 주의사항:
# - VITE_ 접두사 필수
# - 따옴표 없이 작성
# - 공백 없이 작성
```

**3) vite.config.ts 설정 확인**
```typescript
// vite.config.ts에서 환경 변수 전달 확인
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    define: {
      'process.env.GOOGLE_CLIENT_ID': JSON.stringify(env.VITE_GOOGLE_CLIENT_ID),
    }
  };
});
```

### 3. 도메인 인증 오류

#### 증상
```bash
❌ OAuth 리디렉션 오류:
"redirect_uri_mismatch"
"unauthorized_client"
"origin_mismatch"
```

#### 해결 방법

**1) Google Cloud Console 설정 확인**
```bash
# Google Cloud Console > APIs & Services > Credentials
# OAuth 2.0 Client IDs > 해당 클라이언트 편집

# Authorized JavaScript origins 확인:
개발 환경:
✅ http://localhost:5173
✅ http://127.0.0.1:5173

프로덕션 환경:
✅ https://yourdomain.com
✅ https://www.yourdomain.com

# 주의사항:
❌ 포트 번호 다름 (5174 등)
❌ HTTPS/HTTP 프로토콜 다름
❌ 서브도메인 누락
```

**2) 동적 포트 문제 해결**
```bash
# Vite 고정 포트 설정
npm run dev -- --port 5173

# vite.config.ts에서 고정
export default defineConfig({
  server: {
    port: 5173,
    strictPort: true
  }
});
```

**3) 배포 URL 등록**
```bash
# 배포 후 새 도메인을 Google Console에 즉시 추가
# 예: https://abc123.vercel.app
# 캐시 클리어: 최대 15분 소요
```

### 4. 토큰 관리 문제

#### 증상
```bash
❌ 토큰 관련 오류:
"Token expired"
"Invalid token"
"Token not found"
```

#### 해결 방법

**1) 토큰 만료 확인**
```typescript
// SecureTokenManager 디버깅
const tokenManager = new SecureTokenManager();

console.log('Token:', tokenManager.getToken());
console.log('Valid:', tokenManager.isTokenValid());
console.log('Expiry:', new Date(tokenManager.getTokenExpiry()));
```

**2) sessionStorage 확인**
```typescript
// 브라우저 개발자 도구 > Application > Session Storage
// 저장된 토큰 데이터 확인
console.log('Stored token:', sessionStorage.getItem('google_access_token'));
console.log('Token expiry:', sessionStorage.getItem('token_expiry'));
```

**3) 토큰 갱신 로직 테스트**
```typescript
// 수동 토큰 갱신 테스트
const refreshToken = async () => {
  try {
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
      scope: 'https://www.googleapis.com/auth/generative-language.retriever',
      callback: (response) => {
        console.log('New token:', response.access_token);
      }
    });
    client.requestAccessToken();
  } catch (error) {
    console.error('Token refresh failed:', error);
  }
};
```

### 5. API 호출 실패

#### 증상
```bash
❌ Gemini API 호출 오류:
"401 Unauthorized"
"403 Forbidden"
"Invalid authentication credentials"
```

#### 해결 방법

**1) 토큰 헤더 확인**
```typescript
// API 호출 시 헤더 디버깅
const makeAPICall = async (token: string) => {
  console.log('Using token:', token);

  const response = await fetch('https://ai.google.dev/api/generate', {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });

  console.log('Response status:', response.status);
  console.log('Response headers:', response.headers);
};
```

**2) 스코프 권한 확인**
```typescript
// OAuth 클라이언트 스코프 확인
const client = window.google.accounts.oauth2.initTokenClient({
  client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
  scope: 'https://www.googleapis.com/auth/generative-language.retriever',
  callback: (response) => {
    console.log('Granted scopes:', response.scope);
  }
});
```

**3) Gemini API 연동 테스트**
```typescript
// geminiService.ts 직접 테스트
import { GoogleGenAI } from '@google/genai';

const testGeminiConnection = async (accessToken: string) => {
  try {
    // OAuth 기반 클라이언트 생성 테스트
    const ai = new GoogleGenAI({
      authClient: {
        getAccessToken: () => Promise.resolve(accessToken)
      }
    });

    const model = ai.getGenerativeModel({ model: 'gemini-pro' });
    const result = await model.generateContent('Hello');

    console.log('Gemini test success:', result.response.text());
  } catch (error) {
    console.error('Gemini test failed:', error);
  }
};
```

## 🌐 **브라우저별 특이사항**

### Chrome 브라우저

#### 팝업 차단 문제
```typescript
// 팝업 차단 감지 및 처리
const handleLogin = () => {
  try {
    window.google.accounts.oauth2.initTokenClient({
      client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
      callback: handleAuthCallback
    }).requestAccessToken();
  } catch (error) {
    if (error.message.includes('popup')) {
      alert('팝업이 차단되었습니다. 브라우저 설정에서 팝업을 허용해주세요.');
    }
  }
};
```

#### 시크릿 모드 이슈
```bash
# Chrome 시크릿 모드에서의 제한사항
- sessionStorage 접근 제한 가능
- 타사 쿠키 차단
- 확장 프로그램 비활성화

# 해결 방법:
- 일반 모드에서 테스트
- localStorage 대신 sessionStorage 사용 확인
```

### Firefox 브라우저

#### Enhanced Tracking Protection
```typescript
// Firefox ETP로 인한 차단 감지
const detectFirefoxBlocking = () => {
  if (navigator.userAgent.includes('Firefox')) {
    console.warn('Firefox Enhanced Tracking Protection이 활성화된 경우 OAuth가 차단될 수 있습니다.');
    console.log('about:preferences#privacy에서 설정을 확인하세요.');
  }
};
```

### Safari 브라우저

#### ITP (Intelligent Tracking Prevention)
```typescript
// Safari ITP 대응
const safariCompatibilityCheck = () => {
  if (/^((?!chrome|android).)*safari/i.test(navigator.userAgent)) {
    // Safari에서는 sessionStorage 사용 권장
    console.log('Safari 감지: sessionStorage만 사용합니다.');
  }
};
```

#### 크로스 도메인 제한
```bash
# Safari에서 Google OAuth 문제
- 타사 쿠키 차단
- 크로스 도메인 요청 제한

# 해결 방법:
- 개발자 메뉴 > 개발자용 > 크로스 오리진 제한 해제
- 또는 사용자에게 설정 변경 안내
```

## 📱 **모바일 환경 문제**

### iOS Safari 이슈

#### 팝업 차단
```typescript
// iOS Safari 팝업 대체 방안
const isMobileSafari = /iPhone|iPad/.test(navigator.userAgent);

const handleMobileLogin = () => {
  if (isMobileSafari) {
    // 팝업 대신 리디렉션 방식 사용
    window.location.href = `https://accounts.google.com/oauth/authorize?...`;
  } else {
    // 일반 팝업 방식
    startOAuthFlow();
  }
};
```

#### viewport 문제
```css
/* iOS Safari viewport 버그 대응 */
@supports (-webkit-touch-callout: none) {
  .oauth-container {
    height: -webkit-fill-available;
  }
}
```

### Android Chrome 이슈

#### 터치 이벤트 최적화
```typescript
// Android에서 터치 응답성 개선
const LoginButton: React.FC = () => {
  return (
    <button
      onClick={handleLogin}
      onTouchStart={() => {}} // 터치 응답성 개선
      style={{ touchAction: 'manipulation' }} // 더블탭 줌 방지
    >
      Google로 로그인
    </button>
  );
};
```

## 🔧 **개발 환경 디버깅**

### 로그 레벨 설정

#### 개발용 디버깅 모드
```typescript
// AuthContext.tsx에 디버그 모드 추가
const DEBUG_MODE = import.meta.env.DEV;

const log = (message: string, data?: any) => {
  if (DEBUG_MODE) {
    console.log(`[OAuth Debug] ${message}`, data);
  }
};

// 사용 예시
log('Google API loaded', window.google?.accounts);
log('Token stored', tokenManager.getToken());
log('User authenticated', user);
```

#### 네트워크 요청 모니터링
```typescript
// API 호출 인터셉터
const originalFetch = window.fetch;
window.fetch = async (url, options) => {
  if (DEBUG_MODE && url.includes('googleapis.com')) {
    console.log('API Request:', { url, options });
  }

  const response = await originalFetch(url, options);

  if (DEBUG_MODE && url.includes('googleapis.com')) {
    console.log('API Response:', {
      status: response.status,
      headers: Object.fromEntries(response.headers.entries())
    });
  }

  return response;
};
```

### 테스트 도구

#### OAuth 플로우 테스트 함수
```typescript
// 개발자 콘솔에서 실행할 수 있는 테스트 함수
(window as any).testOAuth = async () => {
  console.log('=== OAuth 테스트 시작 ===');

  // 1. Google API 로딩 확인
  console.log('1. Google API:', !!window.google?.accounts);

  // 2. Client ID 확인
  console.log('2. Client ID:', import.meta.env.VITE_GOOGLE_CLIENT_ID);

  // 3. 토큰 상태 확인
  console.log('3. Current Token:', sessionStorage.getItem('google_access_token'));

  // 4. OAuth 플로우 테스트
  try {
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
      scope: 'https://www.googleapis.com/auth/generative-language.retriever',
      callback: (response) => {
        console.log('4. OAuth Success:', response);
      }
    });

    console.log('4. OAuth Client Created:', !!client);
  } catch (error) {
    console.error('4. OAuth Error:', error);
  }

  console.log('=== OAuth 테스트 완료 ===');
};
```

## 🚨 **프로덕션 환경 문제**

### 성능 문제

#### 초기 로딩 지연
```typescript
// Google Identity Services 사전 로딩
const preloadGoogleAPI = () => {
  const link = document.createElement('link');
  link.rel = 'preload';
  link.href = 'https://accounts.google.com/gsi/client';
  link.as = 'script';
  document.head.appendChild(link);
};

// App 시작 시 호출
preloadGoogleAPI();
```

#### 메모리 누수
```typescript
// 컴포넌트 언마운트 시 정리
useEffect(() => {
  return () => {
    // OAuth 클라이언트 정리
    if (oauthClientRef.current) {
      oauthClientRef.current = null;
    }

    // 이벤트 리스너 정리
    document.removeEventListener('visibilitychange', handleVisibilityChange);
  };
}, []);
```

### 보안 경고

#### Mixed Content 오류
```bash
# HTTPS에서 HTTP 리소스 로딩 시 오류
Mixed Content: The page at 'https://yourdomain.com' was loaded over HTTPS,
but requested an insecure resource 'http://...'. This request has been blocked.

# 해결 방법:
1. 모든 리소스를 HTTPS로 변경
2. CSP 헤더에서 upgrade-insecure-requests 설정
```

#### CSP 위반
```bash
# Content Security Policy 위반 해결
Refused to load the script 'https://accounts.google.com/gsi/client'
because it violates the following Content Security Policy directive

# CSP 헤더 수정:
Content-Security-Policy: script-src 'self' https://accounts.google.com
```

## 📊 **모니터링 및 알림**

### 에러 추적

#### Sentry 통합
```typescript
import * as Sentry from '@sentry/react';

// OAuth 에러 추적
const trackOAuthError = (error: Error, context: string) => {
  Sentry.captureException(error, {
    tags: {
      component: 'oauth',
      context: context
    },
    extra: {
      clientId: import.meta.env.VITE_GOOGLE_CLIENT_ID?.slice(-10), // 마지막 10자리만
      userAgent: navigator.userAgent,
      timestamp: new Date().toISOString()
    }
  });
};
```

#### 커스텀 에러 리포팅
```typescript
// 에러 발생 시 자동 리포트
const reportError = async (error: Error, metadata: any) => {
  if (import.meta.env.PROD) {
    await fetch('/api/error-report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        error: error.message,
        stack: error.stack,
        metadata,
        url: window.location.href,
        timestamp: Date.now()
      })
    });
  }
};
```

### 사용자 피드백

#### 에러 메시지 개선
```typescript
const getErrorMessage = (error: any): string => {
  const errorMessages = {
    'popup_blocked': '팝업이 차단되었습니다. 브라우저 설정을 확인해주세요.',
    'access_denied': '로그인이 취소되었습니다.',
    'invalid_client': '인증 설정에 문제가 있습니다. 관리자에게 문의하세요.',
    'network_error': '네트워크 연결을 확인해주세요.',
    'token_expired': '로그인이 만료되었습니다. 다시 로그인해주세요.'
  };

  return errorMessages[error.type] || '로그인 중 오류가 발생했습니다.';
};
```

## 🔍 **디버깅 체크리스트**

### 기본 환경 확인
- [ ] Google Identity Services CDN 로딩
- [ ] 환경 변수 설정 (VITE_GOOGLE_CLIENT_ID)
- [ ] 브라우저 콘솔 에러 없음
- [ ] 네트워크 요청 성공

### OAuth 설정 확인
- [ ] Google Cloud Console 클라이언트 ID 유효
- [ ] JavaScript origins 등록
- [ ] 스코프 권한 설정
- [ ] 도메인 인증 완료

### 브라우저 환경 확인
- [ ] 팝업 차단 해제
- [ ] 타사 쿠키 허용
- [ ] 시크릿/프라이빗 모드 비활성화
- [ ] Ad-blocker 비활성화

### 토큰 관리 확인
- [ ] sessionStorage 저장/조회 정상
- [ ] 토큰 만료 시간 올바름
- [ ] 자동 갱신 로직 동작
- [ ] 로그아웃 시 토큰 삭제

### API 연동 확인
- [ ] Bearer 토큰 헤더 포함
- [ ] Gemini API 응답 정상
- [ ] 에러 핸들링 적절
- [ ] 재시도 로직 동작

---

**📋 문제해결 문서 정보**
- **작성일**: 2025-09-22
- **대상 환경**: 브라우저 (Chrome, Firefox, Safari, Edge)
- **지원 플랫폼**: Windows, macOS, Linux, iOS, Android
- **업데이트 주기**: 분기별 또는 이슈 발생 시
- **문서 버전**: v1.0