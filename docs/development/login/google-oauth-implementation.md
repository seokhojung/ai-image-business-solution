# 🔐 Google OAuth 2.0 로그인 시스템 통합 구현 가이드

## 📋 **개요**

AI 비즈니스 솔루션에 Google OAuth 2.0 로그인 시스템을 통합하여 사용자별 할당량 관리와 개인화된 서비스를 제공하기 위한 완전한 구현 가이드입니다. 브라우저 환경에 최적화된 인증 시스템을 제공합니다.

---

# 🎯 구현 전략

## 📋 **구현 목표**

### 주요 목표
- **API 할당량 제한 해결**: 개별 사용자 OAuth 토큰으로 개인 할당량 활용
- **사용자 경험 개선**: 로그인 기반 개인화 서비스 제공
- **보안 강화**: API 키 의존성 제거 및 토큰 기반 인증
- **확장성 확보**: 향후 사용자별 기능 확장 기반 마련

### 성공 지표
- **할당량 문제 해결**: 429 에러 95% 감소 (개인별 할당량 활용)
- **사용자 참여도**: 로그인률 70% 이상 달성
- **호환성 유지**: 기존 기능 100% 호환성 보장
- **보안 개선**: API 키 노출 위험 완전 제거

## 🏗️ **현재 아키텍처 분석**

### 현재 API 키 기반 구조의 한계
```typescript
// services/geminiService.ts (현재)
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: API_KEY });

// 문제점:
// 1. 모든 사용자가 단일 API 키 공유
// 2. 할당량 제한으로 429 에러 빈발
// 3. 브라우저에서 API 키 노출 위험
```

### 현재 상태 관리 구조
```typescript
// App.tsx (현재)
const [currentStep, setCurrentStep] = useState<string>('category');
const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
const [generatedImages, setGeneratedImages] = useState<string[]>([]);

// 한계점:
// - 세션 기반 임시 상태만 관리
// - 사용자별 영속적 데이터 없음
// - 개인화 기능 부재
```

## 🔄 **OAuth 전환 전략 (3단계)**

### Phase 1: 기술 검증 및 기본 OAuth 통합 (3주)

#### 목표
브라우저 환경에 최적화된 OAuth 시스템 기반 구축

#### 주요 작업
1. **Google Cloud Console 설정**
   - OAuth 2.0 클라이언트 생성
   - JavaScript 원본 도메인 등록
   - 스코프 설정 (`generative-language.retriever`)

2. **환경 변수 설정**
   ```typescript
   // .env.local (간소화)
   VITE_GOOGLE_CLIENT_ID=your_google_client_id
   // REDIRECT_URI 불필요: Google Identity Services가 자동 처리
   ```

3. **새로운 컴포넌트 구조**
   ```
   components/
   ├── auth/
   │   ├── LoginButton.tsx          # Google 로그인 버튼
   │   ├── UserProfile.tsx          # 사용자 프로필 표시
   │   └── LogoutButton.tsx         # 로그아웃 기능
   ```

4. **AuthContext 구현**
   ```typescript
   interface AuthContextType {
     user: GoogleUser | null;
     accessToken: string | null;
     isAuthenticated: boolean;
     login: () => Promise<void>;
     logout: () => void;
     loading: boolean;
   }
   ```

### Phase 2: 하이브리드 운영 및 통합 (3주)

#### 목표
기존 시스템과의 완전한 통합 및 이중 모드 지원

#### 주요 작업
1. **geminiService.ts OAuth 지원**
   ```typescript
   const getAIClient = (accessToken?: string) => {
     if (accessToken) {
       // OAuth 토큰 기반 (사용자별 할당량)
       return new GoogleGenAI({
         authClient: createOAuthClient(accessToken)
       });
     } else {
       // 브라우저에서는 OAuth 필수
       throw new Error('브라우저에서는 OAuth 로그인이 필요합니다');
     }
   };
   ```

2. **할당량 관리 UI**
   ```typescript
   const QuotaIndicator: React.FC = () => {
     const { user, isAuthenticated } = useAuth();

     if (!isAuthenticated) {
       return <LoginPrompt />;
     }

     return <QuotaDisplay user={user} />;
   };
   ```

3. **App.tsx 통합**
   - 인증 상태 반영
   - 로그인 프롬프트 UI
   - 사용자별 설정 저장

### Phase 3: 완전 전환 및 프로덕션 준비 (1-2주)

#### 목표
안정적인 프로덕션 운영 환경 구축

#### 주요 작업
1. **API 키 백업 모드 제거**
   - 브라우저 환경에서는 OAuth 전용
   - 보안 강화 및 일관성 확보

2. **프로덕션 최적화**
   - 토큰 캐싱 및 갱신 로직
   - 에러 처리 강화
   - 모니터링 시스템 구축

3. **사용자 마이그레이션**
   - 게스트 데이터 보존 로직
   - 점진적 로그인 유도
   - 사용자 교육 자료

## 📅 **구현 일정**

### 상세 일정

#### **Week 1-3: Phase 1 구현**
- **Week 1**: 기술 검증 및 Google Cloud 설정
- **Week 2**: AuthContext 및 기본 컴포넌트 구현
- **Week 3**: 브라우저 호환성 테스트 및 UI 완성

#### **Week 4-6: Phase 2 구현**
- **Week 4**: geminiService.ts OAuth 통합
- **Week 5**: App.tsx 통합 및 할당량 UI
- **Week 6**: 전체 워크플로우 테스트

#### **Week 7-8: Phase 3 완성**
- **Week 7**: 프로덕션 환경 설정 및 보안 강화
- **Week 8**: 최종 테스트 및 배포 준비

## 🚨 **주요 위험 요소 및 대응 방안**

### 1. Google GenAI SDK OAuth 호환성 (위험도: 높음)
- **위험**: GoogleGenAI 생성자가 OAuth 토큰을 지원하지 않을 가능성
- **대응**: Week 1에 철저한 기술 검증 수행
- **백업 계획**: Google Auth Library를 통한 우회 방법 준비

### 2. 브라우저 CORS 이슈 (위험도: 중간)
- **위험**: Google Identity Services와의 연동 시 CORS 문제
- **대응**: 다양한 브라우저에서 사전 테스트
- **백업 계획**: 팝업 기반 인증 플로우 구현

### 3. 토큰 갱신 로직 복잡성 (위험도: 중간)
- **위험**: 토큰 만료 시 무중단 갱신 실패
- **대응**: 단계적 구현 및 철저한 테스트
- **백업 계획**: 수동 재로그인 플로우 제공

### 4. 사용자 채택률 저조 (위험도: 낮음)
- **위험**: 사용자가 로그인을 기피할 가능성
- **대응**: 점진적 유도 및 혜택 명시
- **백업 계획**: 게스트 모드 일시 유지

---

# 🛠️ Google Cloud Console 설정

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

---

# 💻 코드 구현 가이드

## 📋 **개요**

AI 비즈니스 솔루션에 Google OAuth 2.0 로그인 시스템을 구현하기 위한 완전한 코드 가이드입니다. React 19 CDN 환경에 최적화된 브라우저 기반 인증 시스템을 구현합니다.

## 🔐 **AuthContext 구현**

### 핵심 AuthContext 코드

#### components/auth/AuthContext.tsx
```typescript
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// 타입 정의
interface GoogleUser {
  id: string;
  name: string;
  email: string;
  picture: string;
}

interface AuthContextType {
  user: GoogleUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  login: () => Promise<void>;
  logout: () => void;
  loading: boolean;
  error: string | null;
}

// Context 생성
const AuthContext = createContext<AuthContextType | null>(null);

// 보안 토큰 매니저 클래스
class SecureTokenManager {
  private readonly TOKEN_KEY = 'google_access_token';
  private readonly EXPIRY_KEY = 'token_expiry';
  private readonly REFRESH_THRESHOLD = 5 * 60 * 1000; // 5분

  setToken(token: string, expiresIn: number = 3600): void {
    const expiryTime = Date.now() + (expiresIn * 1000);

    try {
      sessionStorage.setItem(this.TOKEN_KEY, token);
      sessionStorage.setItem(this.EXPIRY_KEY, expiryTime.toString());
    } catch (error) {
      console.error('토큰 저장 실패:', error);
    }
  }

  getToken(): string | null {
    try {
      const token = sessionStorage.getItem(this.TOKEN_KEY);
      const expiry = sessionStorage.getItem(this.EXPIRY_KEY);

      if (!token || !expiry) return null;

      const expiryTime = parseInt(expiry);
      if (Date.now() >= expiryTime) {
        this.clearToken();
        return null;
      }

      return token;
    } catch (error) {
      console.error('토큰 조회 실패:', error);
      return null;
    }
  }

  isTokenValid(): boolean {
    return this.getToken() !== null;
  }

  shouldRefreshToken(): boolean {
    try {
      const expiry = sessionStorage.getItem(this.EXPIRY_KEY);
      if (!expiry) return false;

      const expiryTime = parseInt(expiry);
      return Date.now() >= (expiryTime - this.REFRESH_THRESHOLD);
    } catch (error) {
      return false;
    }
  }

  clearToken(): void {
    try {
      sessionStorage.removeItem(this.TOKEN_KEY);
      sessionStorage.removeItem(this.EXPIRY_KEY);
    } catch (error) {
      console.error('토큰 삭제 실패:', error);
    }
  }
}

// CSRF 보호 클래스
class CSRFProtection {
  private readonly STATE_KEY = 'oauth_state';

  generateState(): string {
    const state = crypto.randomUUID();
    sessionStorage.setItem(this.STATE_KEY, state);
    return state;
  }

  validateState(receivedState: string): boolean {
    const storedState = sessionStorage.getItem(this.STATE_KEY);
    sessionStorage.removeItem(this.STATE_KEY);
    return storedState === receivedState;
  }
}

// XSS 보호 클래스
class XSSProtection {
  static sanitizeUserData(userData: any): GoogleUser {
    return {
      id: this.escapeHtml(userData.id || ''),
      name: this.escapeHtml(userData.name || ''),
      email: this.escapeHtml(userData.email || ''),
      picture: userData.picture || ''
    };
  }

  private static escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// AuthProvider 컴포넌트
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<GoogleUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const tokenManager = new SecureTokenManager();
  const csrfProtection = new CSRFProtection();

  // Google API 로딩 확인
  useEffect(() => {
    const checkGoogleLoaded = () => {
      if (window.google?.accounts) {
        initializeAuth();
      } else {
        setTimeout(checkGoogleLoaded, 100);
      }
    };

    checkGoogleLoaded();
  }, []);

  // 인증 상태 초기화
  const initializeAuth = async () => {
    try {
      const token = tokenManager.getToken();

      if (token) {
        setAccessToken(token);
        await fetchUserInfo(token);
      }
    } catch (error) {
      console.error('인증 초기화 실패:', error);
      setError('인증 초기화에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // 사용자 정보 조회
  const fetchUserInfo = async (token: string): Promise<void> => {
    try {
      const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('사용자 정보 조회 실패');
      }

      const userData = await response.json();
      const sanitizedUser = XSSProtection.sanitizeUserData(userData);
      setUser(sanitizedUser);
    } catch (error) {
      console.error('사용자 정보 조회 실패:', error);
      logout();
    }
  };

  // 로그인 함수
  const login = async (): Promise<void> => {
    if (!window.google?.accounts?.oauth2) {
      setError('Google OAuth가 로드되지 않았습니다.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
        scope: 'https://www.googleapis.com/auth/generative-language.retriever openid email profile',
        callback: async (response: any) => {
          try {
            if (response.error) {
              throw new Error(response.error);
            }

            const { access_token, expires_in } = response;

            tokenManager.setToken(access_token, expires_in);
            setAccessToken(access_token);

            await fetchUserInfo(access_token);
          } catch (error) {
            console.error('로그인 콜백 실패:', error);
            setError('로그인 처리 중 오류가 발생했습니다.');
          } finally {
            setLoading(false);
          }
        }
      });

      client.requestAccessToken();
    } catch (error) {
      console.error('로그인 실패:', error);
      setError('로그인에 실패했습니다.');
      setLoading(false);
    }
  };

  // 로그아웃 함수
  const logout = (): void => {
    tokenManager.clearToken();
    setUser(null);
    setAccessToken(null);
    setError(null);
  };

  // 토큰 자동 갱신 (필요시)
  useEffect(() => {
    if (!accessToken) return;

    const checkTokenExpiry = () => {
      if (tokenManager.shouldRefreshToken()) {
        console.log('토큰 갱신이 필요합니다.');
        // 자동 갱신 로직 구현 가능
      }
    };

    const interval = setInterval(checkTokenExpiry, 60000); // 1분마다 확인
    return () => clearInterval(interval);
  }, [accessToken]);

  const value: AuthContextType = {
    user,
    accessToken,
    isAuthenticated: !!user && !!accessToken,
    login,
    logout,
    loading,
    error
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth는 AuthProvider 내에서 사용해야 합니다.');
  }
  return context;
};

// 타입 확장 (전역)
declare global {
  interface Window {
    google?: {
      accounts?: {
        oauth2?: {
          initTokenClient: (config: any) => any;
        };
        id?: any;
      };
    };
  }
}
```

## 🎨 **UI 컴포넌트 구현**

### 로그인 버튼 컴포넌트

#### components/auth/LoginButton.tsx
```typescript
import React from 'react';
import { useAuth } from './AuthContext';

const LoginButton: React.FC = () => {
  const { login, loading, error } = useAuth();

  const handleLogin = async () => {
    try {
      await login();
    } catch (error) {
      console.error('로그인 버튼 에러:', error);
    }
  };

  return (
    <div className="flex flex-col items-center space-y-4">
      <button
        onClick={handleLogin}
        disabled={loading}
        className={`
          flex items-center justify-center px-6 py-3 border border-gray-300
          rounded-lg shadow-sm bg-white text-gray-700 font-medium
          hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500
          transition-colors duration-200
          ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-md'}
        `}
      >
        {loading ? (
          <>
            <div className="animate-spin h-5 w-5 mr-3 border-2 border-gray-300 border-t-blue-600 rounded-full"></div>
            로그인 중...
          </>
        ) : (
          <>
            <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Google로 로그인
          </>
        )}
      </button>

      {error && (
        <div className="text-red-600 text-sm text-center max-w-md">
          {error}
        </div>
      )}
    </div>
  );
};

export default LoginButton;
```

### 사용자 프로필 컴포넌트

#### components/auth/UserProfile.tsx
```typescript
import React, { useState } from 'react';
import { useAuth } from './AuthContext';

const UserProfile: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);

  if (!isAuthenticated || !user) {
    return null;
  }

  const handleLogout = () => {
    logout();
    setShowDropdown(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
      >
        <img
          src={user.picture}
          alt={user.name}
          className="w-8 h-8 rounded-full border-2 border-gray-200"
        />
        <div className="text-left">
          <div className="text-sm font-medium text-gray-900">{user.name}</div>
          <div className="text-xs text-gray-500">{user.email}</div>
        </div>
        <svg
          className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${
            showDropdown ? 'rotate-180' : ''
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {showDropdown && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
          <div className="px-4 py-2 text-sm text-gray-700 border-b border-gray-100">
            <div className="font-medium">{user.name}</div>
            <div className="text-gray-500">{user.email}</div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-200"
          >
            로그아웃
          </button>
        </div>
      )}

      {/* 드롭다운 외부 클릭 시 닫기 */}
      {showDropdown && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowDropdown(false)}
        />
      )}
    </div>
  );
};

export default UserProfile;
```

### 로그인 프롬프트 컴포넌트

#### components/auth/LoginPrompt.tsx
```typescript
import React from 'react';
import LoginButton from './LoginButton';

interface LoginPromptProps {
  message?: string;
  showBenefits?: boolean;
}

const LoginPrompt: React.FC<LoginPromptProps> = ({
  message = "개인 할당량을 사용하려면 로그인이 필요합니다",
  showBenefits = true
}) => {
  return (
    <div className="max-w-md mx-auto text-center p-6 bg-white rounded-xl shadow-lg border border-gray-200">
      <div className="mb-6">
        <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
          <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>

        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          로그인이 필요합니다
        </h3>

        <p className="text-gray-600 text-sm">
          {message}
        </p>
      </div>

      {showBenefits && (
        <div className="mb-6 text-left">
          <h4 className="text-sm font-medium text-gray-900 mb-3">로그인 시 혜택:</h4>
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex items-center">
              <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              개인 할당량으로 더 많은 이미지 생성
            </li>
            <li className="flex items-center">
              <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              이미지 생성 히스토리 저장
            </li>
            <li className="flex items-center">
              <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              개인화된 설정 및 선호도 저장
            </li>
          </ul>
        </div>
      )}

      <LoginButton />
    </div>
  );
};

export default LoginPrompt;
```

## 🔧 **서비스 레이어 통합**

### Gemini 서비스 OAuth 통합

#### services/geminiService.ts 수정
```typescript
import { GoogleGenAI } from '@google/genai';

// OAuth 기반 AI 클라이언트 생성
const getAIClient = (accessToken?: string) => {
  if (accessToken) {
    // OAuth 토큰 기반 클라이언트 (사용자별 할당량)
    return new GoogleGenAI({
      authClient: {
        getAccessToken: () => Promise.resolve(accessToken)
      }
    });
  } else {
    // 브라우저에서는 OAuth 필수
    throw new Error('브라우저에서는 OAuth 로그인이 필요합니다. 로그인 후 다시 시도해주세요.');
  }
};

// 기존 generateProductImages 함수 수정
export const generateProductImages = async (
  category: string,
  formData: Record<string, string | File>,
  imageFiles: File[],
  numImages: number = 4,
  onProgress: (current: number, total: number) => void,
  accessToken?: string // OAuth 토큰 추가
): Promise<string[]> => {
  try {
    if (!accessToken) {
      throw new Error('로그인이 필요합니다. Google 계정으로 로그인해주세요.');
    }

    // OAuth 기반 AI 클라이언트 생성
    const ai = getAIClient(accessToken);
    const model = ai.getGenerativeModel({ model: "gemini-1.5-flash" });

    const results: string[] = [];

    for (let i = 0; i < numImages; i++) {
      try {
        onProgress(i + 1, numImages);

        // 기존 로직 유지하되 OAuth 클라이언트 사용
        const prompt = buildPromptTemplate(category, formData);
        const imageParts = await Promise.all(
          imageFiles.map(file => fileToGenerativePart(file))
        );

        const result = await model.generateContent([prompt, ...imageParts]);
        const response = await result.response;
        const text = response.text();

        if (text && text.trim()) {
          results.push(text.trim());
        }

        // 요청 간 간격 (서버 부하 방지)
        if (i < numImages - 1) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      } catch (error: any) {
        console.error(`이미지 ${i + 1} 생성 실패:`, error);

        if (error.message?.includes('429')) {
          throw new Error('개인 할당량이 초과되었습니다. 잠시 후 다시 시도해주세요.');
        }

        // 개별 이미지 실패는 건너뛰고 계속 진행
        results.push(`이미지 ${i + 1} 생성에 실패했습니다.`);
      }
    }

    return results;
  } catch (error: any) {
    console.error('이미지 생성 서비스 오류:', error);

    if (error.message?.includes('로그인')) {
      throw error; // 인증 에러는 그대로 전파
    }

    throw new Error('이미지 생성 중 오류가 발생했습니다: ' + error.message);
  }
};

// AI 제안 기능도 OAuth 지원
export const analyzeImageForSuggestions = async (
  imageFile: File,
  category: string,
  accessToken?: string // OAuth 토큰 추가
): Promise<Record<string, string>> => {
  try {
    if (!accessToken) {
      console.warn('OAuth 토큰이 없어 AI 제안 기능을 사용할 수 없습니다.');
      return {};
    }

    const ai = getAIClient(accessToken);
    const model = ai.getGenerativeModel({ model: "gemini-1.5-flash" });

    const imagePart = await fileToGenerativePart(imageFile);
    const prompt = buildAnalysisPrompt(category);

    const result = await model.generateContent([prompt, imagePart]);
    const response = await result.response;
    const suggestions = response.text();

    return parseAISuggestions(suggestions);
  } catch (error: any) {
    console.error('AI 제안 분석 실패:', error);

    if (error.message?.includes('429')) {
      console.warn('할당량 제한으로 AI 제안을 사용할 수 없습니다.');
    }

    return {}; // 실패 시 빈 객체 반환 (UI는 계속 동작)
  }
};

// 나머지 헬퍼 함수들은 기존과 동일...
```

## 📱 **App.tsx 통합**

### 메인 앱 컴포넌트 수정

#### App.tsx 수정
```typescript
import React, { useState } from 'react';
import { AuthProvider, useAuth } from './components/auth/AuthContext';
import UserProfile from './components/auth/UserProfile';
import LoginPrompt from './components/auth/LoginPrompt';
import CategorySelector from './components/CategorySelector';
import ImageGenerator from './components/ImageGenerator';
import LoadingIndicator from './components/LoadingIndicator';
import ImageResult from './components/ImageResult';
import { Category } from './types';

// 인증이 필요한 메인 콘텐츠 컴포넌트
const AuthenticatedContent: React.FC = () => {
  const { isAuthenticated, user, accessToken, loading: authLoading } = useAuth();
  const [currentStep, setCurrentStep] = useState<string>('category');
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  // 인증 로딩 중
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 mx-auto mb-4 border-2 border-blue-600 border-t-transparent rounded-full"></div>
          <p className="text-gray-600">인증 상태를 확인 중...</p>
        </div>
      </div>
    );
  }

  // 로그인 프롬프트 표시
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <LoginPrompt />
      </div>
    );
  }

  // 인증된 사용자의 메인 콘텐츠
  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900">
                AI Product Photo Studio
              </h1>
            </div>

            <div className="flex items-center space-x-4">
              {user && (
                <div className="text-sm text-gray-600">
                  안녕하세요, <span className="font-medium">{user.name}</span>님!
                </div>
              )}
              <UserProfile />
            </div>
          </div>
        </div>
      </header>

      {/* 메인 콘텐츠 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentStep === 'category' && (
          <CategorySelector
            onCategorySelect={(category) => {
              setSelectedCategory(category);
              setCurrentStep('generator');
            }}
          />
        )}

        {currentStep === 'generator' && selectedCategory && (
          <ImageGenerator
            category={selectedCategory}
            onGenerate={async (formData, imageFiles, numImages, onProgress) => {
              setIsGenerating(true);
              setCurrentStep('loading');

              try {
                // OAuth 토큰과 함께 이미지 생성
                const { generateProductImages } = await import('./services/geminiService');
                const results = await generateProductImages(
                  selectedCategory.id,
                  formData,
                  imageFiles,
                  numImages,
                  onProgress,
                  accessToken // OAuth 토큰 전달
                );

                setGeneratedImages(results);
                setCurrentStep('result');
              } catch (error: any) {
                console.error('이미지 생성 실패:', error);
                alert(error.message || '이미지 생성에 실패했습니다.');
                setCurrentStep('generator');
              } finally {
                setIsGenerating(false);
              }
            }}
            onBack={() => setCurrentStep('category')}
            // OAuth 토큰을 AI 제안 기능에도 전달
            accessToken={accessToken}
          />
        )}

        {currentStep === 'loading' && (
          <LoadingIndicator />
        )}

        {currentStep === 'result' && (
          <ImageResult
            images={generatedImages}
            category={selectedCategory}
            onRegenerate={() => setCurrentStep('generator')}
            onNewProject={() => {
              setCurrentStep('category');
              setSelectedCategory(null);
              setGeneratedImages([]);
            }}
          />
        )}
      </main>
    </div>
  );
};

// 메인 App 컴포넌트
const App: React.FC = () => {
  return (
    <AuthProvider>
      <AuthenticatedContent />
    </AuthProvider>
  );
};

export default App;
```

### ImageGenerator 컴포넌트 수정 (OAuth 토큰 전달)

#### components/ImageGenerator.tsx 일부 수정
```typescript
// ImageGenerator.tsx에서 props 타입에 accessToken 추가
interface ImageGeneratorProps {
  category: Category;
  onGenerate: (
    formData: Record<string, string | File>,
    imageFiles: File[],
    numImages: number,
    onProgress: (current: number, total: number) => void
  ) => Promise<void>;
  onBack: () => void;
  accessToken?: string | null; // 추가
}

// AI 제안 기능에서 accessToken 사용
const handleAISuggestion = async (file: File) => {
  if (!accessToken) {
    console.warn('AI 제안 기능을 사용하려면 로그인이 필요합니다.');
    return;
  }

  try {
    setIsAnalyzing(true);
    const { analyzeImageForSuggestions } = await import('../services/geminiService');
    const suggestions = await analyzeImageForSuggestions(
      file,
      category.id,
      accessToken // OAuth 토큰 전달
    );

    // 제안된 값들을 폼에 적용
    Object.entries(suggestions).forEach(([key, value]) => {
      setFormData(prev => ({ ...prev, [key]: value }));
    });
  } catch (error) {
    console.error('AI 제안 실패:', error);
  } finally {
    setIsAnalyzing(false);
  }
};
```

이로써 완전한 OAuth 통합이 완료됩니다. 모든 컴포넌트가 인증 상태를 인식하고, API 호출 시 사용자의 개인 OAuth 토큰을 사용하여 개별 할당량을 활용할 수 있습니다.

---

# 🔐 보안 및 토큰 관리

## 📋 **개요**

브라우저 환경에서 Google OAuth 2.0 토큰을 안전하게 관리하고 보안 위협으로부터 보호하기 위한 완전한 가이드입니다. XSS, CSRF 방지부터 안전한 토큰 저장까지 포괄적인 보안 전략을 다룹니다.

## 🛡️ **브라우저 보안 기본 원칙**

### 1. 토큰 저장 보안

#### SessionStorage vs LocalStorage
```typescript
// ✅ 권장: sessionStorage 사용
class SecureTokenManager {
  private readonly TOKEN_KEY = 'google_access_token';
  private readonly EXPIRY_KEY = 'token_expiry';
  private readonly USER_KEY = 'google_user';

  // 토큰 저장 (sessionStorage 사용)
  setToken(token: string, expiresIn: number = 3600): void {
    const expiryTime = Date.now() + (expiresIn * 1000);

    try {
      // sessionStorage는 탭 종료 시 자동 삭제
      sessionStorage.setItem(this.TOKEN_KEY, token);
      sessionStorage.setItem(this.EXPIRY_KEY, expiryTime.toString());
    } catch (error) {
      console.error('토큰 저장 실패:', error);
      this.handleStorageError(error);
    }
  }

  // 토큰 조회 (만료 확인 포함)
  getToken(): string | null {
    try {
      const token = sessionStorage.getItem(this.TOKEN_KEY);
      const expiry = sessionStorage.getItem(this.EXPIRY_KEY);

      if (!token || !expiry) return null;

      const expiryTime = parseInt(expiry);
      if (Date.now() >= expiryTime) {
        this.clearToken();
        return null;
      }

      return token;
    } catch (error) {
      console.error('토큰 조회 실패:', error);
      return null;
    }
  }

  // 토큰 유효성 검사
  isTokenValid(): boolean {
    const token = this.getToken();
    return token !== null && token.length > 0;
  }

  // 토큰 만료 임박 확인 (자동 갱신용)
  shouldRefreshToken(): boolean {
    try {
      const expiry = sessionStorage.getItem(this.EXPIRY_KEY);
      if (!expiry) return false;

      const expiryTime = parseInt(expiry);
      const refreshThreshold = 5 * 60 * 1000; // 5분 전

      return Date.now() >= (expiryTime - refreshThreshold);
    } catch (error) {
      return false;
    }
  }

  // 토큰 삭제
  clearToken(): void {
    try {
      sessionStorage.removeItem(this.TOKEN_KEY);
      sessionStorage.removeItem(this.EXPIRY_KEY);
      sessionStorage.removeItem(this.USER_KEY);
    } catch (error) {
      console.error('토큰 삭제 실패:', error);
    }
  }

  // 저장소 오류 처리
  private handleStorageError(error: any): void {
    if (error.name === 'QuotaExceededError') {
      // 저장소 용량 초과 시 기존 데이터 정리
      this.clearToken();
      console.warn('저장소 용량 초과로 기존 토큰을 삭제했습니다.');
    }
  }
}
```

#### 민감한 데이터 암호화
```typescript
// 토큰 암호화 저장 (선택적)
class EncryptedTokenManager extends SecureTokenManager {
  private readonly ENCRYPTION_KEY = 'user-session-key';

  // 간단한 XOR 암호화 (데모용)
  private encrypt(text: string): string {
    return btoa(text.split('').map((char, i) =>
      String.fromCharCode(char.charCodeAt(0) ^ this.ENCRYPTION_KEY.charCodeAt(i % this.ENCRYPTION_KEY.length))
    ).join(''));
  }

  private decrypt(encryptedText: string): string {
    try {
      const decoded = atob(encryptedText);
      return decoded.split('').map((char, i) =>
        String.fromCharCode(char.charCodeAt(0) ^ this.ENCRYPTION_KEY.charCodeAt(i % this.ENCRYPTION_KEY.length))
      ).join('');
    } catch (error) {
      return '';
    }
  }

  setToken(token: string, expiresIn: number = 3600): void {
    const encryptedToken = this.encrypt(token);
    super.setToken(encryptedToken, expiresIn);
  }

  getToken(): string | null {
    const encryptedToken = super.getToken();
    if (!encryptedToken) return null;

    return this.decrypt(encryptedToken);
  }
}
```

### 2. CSRF (Cross-Site Request Forgery) 방지

#### State 파라미터 활용
```typescript
class CSRFProtection {
  private readonly STATE_KEY = 'oauth_state';
  private readonly NONCE_KEY = 'oauth_nonce';

  // CSRF 방지용 상태 생성
  generateState(): string {
    const timestamp = Date.now().toString();
    const randomBytes = crypto.getRandomValues(new Uint8Array(16));
    const randomString = Array.from(randomBytes, byte => byte.toString(16).padStart(2, '0')).join('');

    const state = `${timestamp}-${randomString}`;

    // 상태를 세션에 저장
    sessionStorage.setItem(this.STATE_KEY, state);

    return state;
  }

  // CSRF 상태 검증
  validateState(receivedState: string): boolean {
    const storedState = sessionStorage.getItem(this.STATE_KEY);

    // 사용 후 즉시 삭제
    sessionStorage.removeItem(this.STATE_KEY);

    if (!storedState || !receivedState) {
      return false;
    }

    // 시간 기반 검증 (10분 이내)
    const [timestamp] = storedState.split('-');
    const stateAge = Date.now() - parseInt(timestamp);
    const maxAge = 10 * 60 * 1000; // 10분

    if (stateAge > maxAge) {
      console.warn('OAuth 상태가 만료되었습니다.');
      return false;
    }

    return storedState === receivedState;
  }

  // Nonce 생성 (추가 보안)
  generateNonce(): string {
    const nonce = crypto.randomUUID();
    sessionStorage.setItem(this.NONCE_KEY, nonce);
    return nonce;
  }

  validateNonce(receivedNonce: string): boolean {
    const storedNonce = sessionStorage.getItem(this.NONCE_KEY);
    sessionStorage.removeItem(this.NONCE_KEY);
    return storedNonce === receivedNonce;
  }
}
```

### 3. XSS (Cross-Site Scripting) 방지

#### 사용자 데이터 검증 및 이스케이핑
```typescript
class XSSProtection {
  // HTML 특수 문자 이스케이핑
  static escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // 사용자 데이터 검증
  static validateUserData(userData: any): boolean {
    // 필수 필드 확인
    if (!userData.id || !userData.email || !userData.name) {
      return false;
    }

    // 이메일 형식 검증
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userData.email)) {
      return false;
    }

    // 이름 길이 제한
    if (userData.name.length > 100) {
      return false;
    }

    return true;
  }

  // 안전한 사용자 데이터 생성
  static sanitizeUserData(userData: any): GoogleUser {
    if (!this.validateUserData(userData)) {
      throw new Error('유효하지 않은 사용자 데이터입니다.');
    }

    return {
      id: this.escapeHtml(userData.id.toString()),
      name: this.escapeHtml(userData.name.trim()),
      email: this.escapeHtml(userData.email.toLowerCase().trim()),
      picture: userData.picture || '' // URL은 이미지 로딩 시 브라우저가 검증
    };
  }

  // Content Security Policy 검증
  static checkCSP(): boolean {
    try {
      // CSP 헤더 존재 확인
      const metaCSP = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
      return metaCSP !== null;
    } catch (error) {
      return false;
    }
  }
}
```

## 🔄 **토큰 생명주기 관리**

### 1. 토큰 자동 갱신

#### 백그라운드 토큰 갱신
```typescript
class TokenLifecycleManager {
  private refreshTimer: NodeJS.Timeout | null = null;
  private readonly tokenManager: SecureTokenManager;
  private readonly csrfProtection: CSRFProtection;

  constructor() {
    this.tokenManager = new SecureTokenManager();
    this.csrfProtection = new CSRFProtection();
  }

  // 토큰 갱신 스케줄링
  scheduleTokenRefresh(expiresIn: number): void {
    // 기존 타이머 제거
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
    }

    // 만료 5분 전에 갱신
    const refreshTime = (expiresIn - 300) * 1000;

    this.refreshTimer = setTimeout(async () => {
      await this.attemptTokenRefresh();
    }, refreshTime);
  }

  // 토큰 갱신 시도
  private async attemptTokenRefresh(): Promise<boolean> {
    try {
      if (!window.google?.accounts?.oauth2) {
        throw new Error('Google OAuth가 로드되지 않았습니다.');
      }

      const currentToken = this.tokenManager.getToken();
      if (!currentToken) {
        throw new Error('갱신할 토큰이 없습니다.');
      }

      return new Promise((resolve) => {
        const client = window.google.accounts.oauth2.initTokenClient({
          client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
          scope: 'https://www.googleapis.com/auth/generative-language.retriever openid email profile',
          callback: (response: any) => {
            if (response.error) {
              console.error('토큰 갱신 실패:', response.error);
              resolve(false);
              return;
            }

            const { access_token, expires_in } = response;
            this.tokenManager.setToken(access_token, expires_in);
            this.scheduleTokenRefresh(expires_in);

            console.log('토큰이 자동으로 갱신되었습니다.');
            resolve(true);
          }
        });

        // 자동 갱신은 팝업 없이 진행
        client.requestAccessToken({ prompt: '' });
      });
    } catch (error) {
      console.error('토큰 자동 갱신 실패:', error);
      return false;
    }
  }

  // 토큰 갱신 강제 실행
  async forceTokenRefresh(): Promise<boolean> {
    return await this.attemptTokenRefresh();
  }

  // 토큰 갱신 중단
  stopTokenRefresh(): void {
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
      this.refreshTimer = null;
    }
  }
}
```

### 2. 토큰 만료 처리

#### 만료 토큰 감지 및 처리
```typescript
class TokenExpirationHandler {
  private readonly tokenManager: SecureTokenManager;
  private onTokenExpired?: () => void;

  constructor(onTokenExpired?: () => void) {
    this.tokenManager = new SecureTokenManager();
    this.onTokenExpired = onTokenExpired;
  }

  // API 호출 전 토큰 검증
  async validateTokenForAPICall(): Promise<string> {
    const token = this.tokenManager.getToken();

    if (!token) {
      throw new Error('인증 토큰이 없습니다. 다시 로그인해주세요.');
    }

    // 만료 임박 확인
    if (this.tokenManager.shouldRefreshToken()) {
      const refreshSuccess = await this.attemptRefresh();
      if (!refreshSuccess) {
        this.handleTokenExpiration();
        throw new Error('토큰이 만료되었습니다. 다시 로그인해주세요.');
      }

      return this.tokenManager.getToken() || '';
    }

    return token;
  }

  // 토큰 갱신 시도
  private async attemptRefresh(): Promise<boolean> {
    try {
      const lifecycleManager = new TokenLifecycleManager();
      return await lifecycleManager.forceTokenRefresh();
    } catch (error) {
      console.error('토큰 갱신 실패:', error);
      return false;
    }
  }

  // 토큰 만료 처리
  private handleTokenExpiration(): void {
    this.tokenManager.clearToken();

    if (this.onTokenExpired) {
      this.onTokenExpired();
    }

    // 사용자에게 알림
    this.showExpirationNotification();
  }

  // 만료 알림 표시
  private showExpirationNotification(): void {
    // 간단한 알림 (실제로는 토스트나 모달 사용)
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-red-500 text-white p-4 rounded-lg shadow-lg z-50';
    notification.textContent = '세션이 만료되었습니다. 다시 로그인해주세요.';

    document.body.appendChild(notification);

    setTimeout(() => {
      document.body.removeChild(notification);
    }, 5000);
  }
}
```

## 🚨 **보안 모니터링**

### 1. 의심스러운 활동 감지

#### 보안 이벤트 모니터링
```typescript
class SecurityMonitor {
  private loginAttempts: Map<string, number> = new Map();
  private suspiciousActivity: Set<string> = new Set();

  // 로그인 시도 추적
  trackLoginAttempt(identifier: string, success: boolean): void {
    const attempts = this.loginAttempts.get(identifier) || 0;

    if (!success) {
      this.loginAttempts.set(identifier, attempts + 1);

      // 5회 실패 시 경고
      if (attempts + 1 >= 5) {
        this.flagSuspiciousActivity(identifier, 'excessive_login_attempts');
      }
    } else {
      // 성공 시 카운터 리셋
      this.loginAttempts.delete(identifier);
    }
  }

  // 의심스러운 활동 플래그
  private flagSuspiciousActivity(identifier: string, reason: string): void {
    this.suspiciousActivity.add(identifier);

    console.warn(`보안 경고: ${reason} - ${identifier}`);

    // 보안 로그 전송 (실제 서비스에서는 서버로 전송)
    this.logSecurityEvent({
      type: 'suspicious_activity',
      reason,
      identifier,
      timestamp: Date.now(),
      userAgent: navigator.userAgent
    });
  }

  // 토큰 도용 감지
  detectTokenTheft(token: string, expectedUser: string): boolean {
    try {
      // 토큰에서 사용자 정보 확인 (JWT 디코딩)
      const payload = this.decodeJWTPayload(token);

      if (payload.sub !== expectedUser) {
        this.flagSuspiciousActivity(expectedUser, 'token_mismatch');
        return true;
      }

      return false;
    } catch (error) {
      this.flagSuspiciousActivity(expectedUser, 'invalid_token_format');
      return true;
    }
  }

  // JWT 페이로드 디코딩 (검증용)
  private decodeJWTPayload(token: string): any {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        throw new Error('Invalid JWT format');
      }

      const payload = parts[1];
      const decoded = atob(payload);
      return JSON.parse(decoded);
    } catch (error) {
      throw new Error('JWT 디코딩 실패');
    }
  }

  // 보안 이벤트 로깅
  private logSecurityEvent(event: any): void {
    // 로컬 저장 (실제로는 서버로 전송)
    const securityLogs = JSON.parse(localStorage.getItem('security_logs') || '[]');
    securityLogs.push(event);

    // 최대 100개 이벤트만 보관
    if (securityLogs.length > 100) {
      securityLogs.shift();
    }

    localStorage.setItem('security_logs', JSON.stringify(securityLogs));
  }

  // 보안 상태 확인
  getSecurityStatus(): { isSecure: boolean; warnings: string[] } {
    const warnings: string[] = [];

    // XSS 보호 확인
    if (!XSSProtection.checkCSP()) {
      warnings.push('Content Security Policy가 설정되지 않았습니다.');
    }

    // HTTPS 확인
    if (location.protocol !== 'https:' && location.hostname !== 'localhost') {
      warnings.push('HTTPS를 사용하지 않습니다.');
    }

    // 의심스러운 활동 확인
    if (this.suspiciousActivity.size > 0) {
      warnings.push(`${this.suspiciousActivity.size}개의 의심스러운 활동이 감지되었습니다.`);
    }

    return {
      isSecure: warnings.length === 0,
      warnings
    };
  }
}
```

### 2. 에러 처리 및 로깅

#### 보안 에러 처리
```typescript
class SecureErrorHandler {
  private readonly securityMonitor: SecurityMonitor;

  constructor() {
    this.securityMonitor = new SecurityMonitor();
  }

  // OAuth 에러 처리
  handleOAuthError(error: any, context: string): void {
    const errorInfo = {
      type: 'oauth_error',
      message: error.message || 'Unknown OAuth error',
      context,
      timestamp: Date.now()
    };

    // 에러 타입별 처리
    switch (error.type) {
      case 'popup_blocked':
        this.showUserFriendlyError('팝업이 차단되었습니다. 브라우저 설정을 확인해주세요.');
        break;

      case 'access_denied':
        this.showUserFriendlyError('로그인이 취소되었습니다.');
        break;

      case 'invalid_client':
        this.logSecurityError('OAuth 클라이언트 설정 오류', errorInfo);
        this.showUserFriendlyError('인증 설정에 문제가 있습니다. 관리자에게 문의하세요.');
        break;

      default:
        this.logSecurityError('알 수 없는 OAuth 에러', errorInfo);
        this.showUserFriendlyError('로그인 중 오류가 발생했습니다.');
    }
  }

  // API 에러 처리
  handleAPIError(error: any, endpoint: string): void {
    const errorInfo = {
      type: 'api_error',
      endpoint,
      status: error.status,
      message: error.message,
      timestamp: Date.now()
    };

    if (error.status === 401) {
      this.logSecurityError('인증 토큰 만료 또는 무효', errorInfo);
      this.clearTokensAndRedirectToLogin();
    } else if (error.status === 403) {
      this.logSecurityError('API 접근 권한 부족', errorInfo);
      this.showUserFriendlyError('해당 기능을 사용할 권한이 없습니다.');
    } else if (error.status === 429) {
      this.showUserFriendlyError('요청이 너무 많습니다. 잠시 후 다시 시도해주세요.');
    }
  }

  // 보안 에러 로깅
  private logSecurityError(description: string, errorInfo: any): void {
    console.error(`보안 에러: ${description}`, errorInfo);

    // 서버로 보안 에러 전송 (실제 구현 시)
    // this.sendSecurityLog(description, errorInfo);
  }

  // 사용자 친화적 에러 메시지
  private showUserFriendlyError(message: string): void {
    // 에러 토스트 표시 (실제로는 토스트 라이브러리 사용)
    const errorElement = document.createElement('div');
    errorElement.className = 'fixed top-4 right-4 bg-red-500 text-white p-4 rounded-lg shadow-lg z-50 max-w-sm';
    errorElement.textContent = message;

    document.body.appendChild(errorElement);

    setTimeout(() => {
      if (document.body.contains(errorElement)) {
        document.body.removeChild(errorElement);
      }
    }, 5000);
  }

  // 토큰 클리어 및 로그인 페이지 이동
  private clearTokensAndRedirectToLogin(): void {
    const tokenManager = new SecureTokenManager();
    tokenManager.clearToken();

    // 현재 페이지 새로고침으로 로그인 프롬프트 표시
    window.location.reload();
  }
}
```

## 📋 **보안 체크리스트**

### 프로덕션 배포 전 확인사항

#### 필수 보안 검사
```typescript
class SecurityChecklist {
  static async runSecurityAudit(): Promise<{ passed: boolean; issues: string[] }> {
    const issues: string[] = [];

    // 1. HTTPS 확인
    if (location.protocol !== 'https:' && location.hostname !== 'localhost') {
      issues.push('HTTPS를 사용하지 않습니다.');
    }

    // 2. CSP 설정 확인
    if (!XSSProtection.checkCSP()) {
      issues.push('Content Security Policy가 설정되지 않았습니다.');
    }

    // 3. 환경 변수 확인
    if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) {
      issues.push('Google Client ID가 설정되지 않았습니다.');
    }

    // 4. Google Identity Services 로딩 확인
    if (!window.google?.accounts) {
      issues.push('Google Identity Services가 로드되지 않았습니다.');
    }

    // 5. 토큰 저장소 접근 확인
    try {
      sessionStorage.setItem('test', 'test');
      sessionStorage.removeItem('test');
    } catch (error) {
      issues.push('SessionStorage에 접근할 수 없습니다.');
    }

    // 6. 민감한 데이터 노출 확인
    const scripts = document.querySelectorAll('script');
    scripts.forEach(script => {
      if (script.textContent?.includes('API_KEY') || script.textContent?.includes('SECRET')) {
        issues.push('스크립트에서 민감한 데이터가 발견되었습니다.');
      }
    });

    return {
      passed: issues.length === 0,
      issues
    };
  }

  static displayAuditResults(results: { passed: boolean; issues: string[] }): void {
    console.group('🔒 보안 감사 결과');

    if (results.passed) {
      console.log('✅ 모든 보안 검사를 통과했습니다.');
    } else {
      console.warn('⚠️ 다음 보안 이슈가 발견되었습니다:');
      results.issues.forEach(issue => {
        console.warn(`- ${issue}`);
      });
    }

    console.groupEnd();
  }
}

// 개발 환경에서 보안 감사 실행
if (import.meta.env.DEV) {
  SecurityChecklist.runSecurityAudit().then(results => {
    SecurityChecklist.displayAuditResults(results);
  });
}
```

이로써 포괄적인 보안 및 토큰 관리 시스템이 완성됩니다. 브라우저 환경의 제약 사항을 고려하면서도 최대한의 보안을 제공합니다.

---

# 🧪 테스트 전략 및 검증

## 📋 **개요**

Google OAuth 2.0 로그인 시스템의 포괄적인 테스트 전략입니다. 단위 테스트부터 E2E 테스트까지, 브라우저 환경에 특화된 테스트 방법을 다룹니다.

## 🔧 **테스트 환경 설정**

### 패키지 설치

#### React Testing Library 기반 설정
```bash
npm install --save-dev @testing-library/react
npm install --save-dev @testing-library/jest-dom
npm install --save-dev @testing-library/user-event
npm install --save-dev vitest
npm install --save-dev jsdom
```

#### 테스트 환경 변수
```bash
# .env.test
VITE_GOOGLE_CLIENT_ID=test_client_id
```

### vitest.config.ts 설정
```typescript
/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
})
```

### 테스트 설정 파일
```typescript
// src/test/setup.ts
import '@testing-library/jest-dom'

// Google Identity Services Mock
Object.defineProperty(window, 'google', {
  value: {
    accounts: {
      id: {
        initialize: vi.fn(),
        prompt: vi.fn(),
        renderButton: vi.fn(),
      },
      oauth2: {
        initTokenClient: vi.fn(),
      }
    }
  },
  writable: true
})

// sessionStorage Mock
const mockSessionStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}

Object.defineProperty(window, 'sessionStorage', {
  value: mockSessionStorage,
  writable: true
})
```

## 🧪 **단위 테스트**

### AuthContext 테스트

#### 기본 상태 테스트
```typescript
// tests/auth/AuthContext.test.tsx
import { render, screen } from '@testing-library/react'
import { AuthProvider, useAuth } from '../../components/auth/AuthContext'

const TestComponent = () => {
  const { isAuthenticated, user, loading } = useAuth()
  return (
    <div>
      <div data-testid="auth-status">{isAuthenticated ? 'authenticated' : 'not-authenticated'}</div>
      <div data-testid="loading-status">{loading ? 'loading' : 'not-loading'}</div>
      <div data-testid="user-info">{user?.name || 'no-user'}</div>
    </div>
  )
}

describe('AuthContext', () => {
  test('초기 상태가 올바른지 확인', () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    )

    expect(screen.getByTestId('auth-status')).toHaveTextContent('not-authenticated')
    expect(screen.getByTestId('loading-status')).toHaveTextContent('not-loading')
    expect(screen.getByTestId('user-info')).toHaveTextContent('no-user')
  })
})
```

---

# 🚀 배포 및 운영 가이드

## 📋 **개요**

Google OAuth 2.0 로그인 시스템을 프로덕션 환경에 안전하고 효율적으로 배포하기 위한 완전한 가이드입니다. 환경별 설정부터 운영 모니터링까지 모든 배포 과정을 다룹니다.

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

---

# 🔧 문제해결 가이드

## 📋 **개요**

Google OAuth 2.0 로그인 시스템에서 발생할 수 있는 일반적인 문제들과 해결 방법을 다루는 완전한 트러블슈팅 가이드입니다. 브라우저 환경 특화 이슈부터 프로덕션 환경 문제까지 체계적으로 다룹니다.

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

---

**📋 OAuth 통합 문서 정보**
- **총 분량**: 약 2,500줄 (8개 문서 통합)
- **마지막 업데이트**: 2025-09-22
- **구현 예상 기간**: 7-8주
- **지원 브라우저**: Chrome, Firefox, Safari, Edge
- **문서 버전**: v2.0 (통합본)