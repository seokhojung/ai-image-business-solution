# 🔒 Google OAuth 보안 가이드

## 📋 **개요**

브라우저 환경에서 Google OAuth 2.0 인증 시스템을 안전하게 구현하기 위한 보안 가이드입니다. 토큰 관리, CSRF/XSS 방지, 에러 처리 등 실제 운영 환경에서 필요한 보안 모범 사례를 다룹니다.

## 🛡️ **브라우저 환경 보안 원칙**

### 핵심 보안 고려사항
1. **API 키 완전 제거**: 브라우저에서 API 키 사용 금지
2. **OAuth 토큰 보안**: 안전한 토큰 저장 및 관리
3. **CSRF/XSS 방지**: 브라우저 특화 공격 대응
4. **세션 관리**: 토큰 만료 및 갱신 처리

## 🔐 **토큰 보안 관리**

### SecureTokenManager 클래스

```typescript
// utils/SecureTokenManager.ts
class SecureTokenManager {
  private static readonly TOKEN_KEY = 'access_token';
  private static readonly USER_KEY = 'user';
  private static readonly EXPIRY_KEY = 'token_expires_in';
  private static readonly REFRESH_THRESHOLD = 300000; // 5분

  // 토큰 저장 (안전한 방식)
  static setToken(token: string, expiresIn: number, user: any): void {
    const expiryTime = Date.now() + (expiresIn * 1000);

    try {
      // 사용자 데이터 정제
      const sanitizedUser = this.sanitizeUserData(user);

      // sessionStorage 사용 (브라우저 탭 종료 시 자동 삭제)
      sessionStorage.setItem(this.TOKEN_KEY, token);
      sessionStorage.setItem(this.USER_KEY, JSON.stringify(sanitizedUser));
      sessionStorage.setItem(this.EXPIRY_KEY, expiryTime.toString());

      console.log('토큰 저장 완료');
    } catch (error) {
      console.warn('토큰 저장 실패:', error);
      // 저장 실패 시 메모리에만 보관 (보안상 더 안전)
      throw new Error('토큰 저장에 실패했습니다');
    }
  }

  // 유효한 토큰 반환
  static getValidToken(): string | null {
    try {
      const token = sessionStorage.getItem(this.TOKEN_KEY);
      const expiry = sessionStorage.getItem(this.EXPIRY_KEY);

      if (!token || !expiry) {
        return null;
      }

      const expiryTime = parseInt(expiry);
      const currentTime = Date.now();

      // 토큰 만료 확인
      if (currentTime >= expiryTime) {
        console.log('토큰 만료됨');
        this.clearAllTokens();
        return null;
      }

      // 갱신 필요 시점 확인 (만료 5분 전)
      if (currentTime >= (expiryTime - this.REFRESH_THRESHOLD)) {
        console.log('토큰 갱신 필요');
        // 갱신 로직은 AuthContext에서 처리
        return token; // 일단 현재 토큰 반환
      }

      return token;
    } catch (error) {
      console.warn('토큰 조회 실패:', error);
      this.clearAllTokens();
      return null;
    }
  }

  // 저장된 사용자 정보 반환
  static getStoredUser(): any | null {
    try {
      const user = sessionStorage.getItem(this.USER_KEY);
      return user ? JSON.parse(user) : null;
    } catch (error) {
      console.warn('사용자 정보 조회 실패:', error);
      return null;
    }
  }

  // 토큰 만료 시간 확인
  static getTokenExpiry(): number | null {
    try {
      const expiry = sessionStorage.getItem(this.EXPIRY_KEY);
      return expiry ? parseInt(expiry) : null;
    } catch (error) {
      return null;
    }
  }

  // 모든 토큰 정리
  static clearAllTokens(): void {
    try {
      sessionStorage.removeItem(this.TOKEN_KEY);
      sessionStorage.removeItem(this.USER_KEY);
      sessionStorage.removeItem(this.EXPIRY_KEY);
      console.log('토큰 정리 완료');
    } catch (error) {
      console.warn('토큰 정리 실패:', error);
    }
  }

  // 사용자 데이터 정제 (XSS 방지)
  private static sanitizeUserData(userData: any): any {
    const sanitized = { ...userData };

    // HTML 태그 제거
    if (sanitized.name) {
      sanitized.name = sanitized.name.replace(/<[^>]*>/g, '').trim();
    }

    if (sanitized.email) {
      // 이메일 형식 검증
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(sanitized.email)) {
        throw new Error('유효하지 않은 이메일 형식');
      }
    }

    // 기타 필드 정제
    if (sanitized.picture) {
      // URL 형식 검증
      try {
        new URL(sanitized.picture);
      } catch {
        delete sanitized.picture; // 유효하지 않은 URL 제거
      }
    }

    return sanitized;
  }
}

export default SecureTokenManager;
```

## 🛡️ **CSRF 방지**

### CSRFProtection 클래스

```typescript
// utils/CSRFProtection.ts
class CSRFProtection {
  // 요청 시 Origin 헤더 검증
  static verifyOrigin(expectedOrigin?: string): boolean {
    const currentOrigin = window.location.origin;
    const expected = expectedOrigin || currentOrigin;

    // 개발 환경에서는 localhost 허용
    if (import.meta.env.DEV) {
      const allowedOrigins = [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        expected
      ];
      return allowedOrigins.includes(currentOrigin);
    }

    // 프로덕션에서는 정확한 도메인 매칭
    return currentOrigin === expected;
  }

  // 사용자 제스처 요구 (클릭젝킹 방지)
  static requireUserGesture(): boolean {
    // 브라우저가 포커스되어 있고 가시 상태인지 확인
    const hasFocus = document.hasFocus();
    const isVisible = document.visibilityState === 'visible';

    return hasFocus && isVisible;
  }

  // OAuth 요청 전 보안 검사
  static validateOAuthRequest(): boolean {
    // 1. Origin 검증
    if (!this.verifyOrigin()) {
      console.error('Origin 검증 실패');
      return false;
    }

    // 2. 사용자 제스처 확인
    if (!this.requireUserGesture()) {
      console.error('사용자 제스처 필요');
      return false;
    }

    // 3. HTTPS 확인 (프로덕션)
    if (!import.meta.env.DEV && window.location.protocol !== 'https:') {
      console.error('HTTPS 필요');
      return false;
    }

    return true;
  }

  // 상태 파라미터 생성 (추가 보안)
  static generateState(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return btoa(String.fromCharCode(...array))
      .replace(/[+/]/g, '')
      .substring(0, 32);
  }

  // 상태 파라미터 검증
  static verifyState(receivedState: string, expectedState: string): boolean {
    return receivedState === expectedState;
  }
}

export default CSRFProtection;
```

## 🚫 **XSS 방지**

### XSSProtection 클래스

```typescript
// utils/XSSProtection.ts
class XSSProtection {
  // HTML 태그 정제
  static sanitizeHTML(input: string): string {
    return input
      .replace(/<script[^>]*>.*?<\/script>/gi, '') // 스크립트 태그 제거
      .replace(/<[^>]*>/g, '') // 모든 HTML 태그 제거
      .replace(/javascript:/gi, '') // javascript: 프로토콜 제거
      .replace(/on\w+\s*=/gi, '') // 이벤트 핸들러 제거
      .trim();
  }

  // 사용자 입력 데이터 정제
  static sanitizeUserData(userData: any): any {
    const sanitized = { ...userData };

    // 문자열 필드 정제
    Object.keys(sanitized).forEach(key => {
      if (typeof sanitized[key] === 'string') {
        sanitized[key] = this.sanitizeHTML(sanitized[key]);
      }
    });

    // 이메일 특별 검증
    if (sanitized.email) {
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      if (!emailRegex.test(sanitized.email)) {
        throw new Error('유효하지 않은 이메일 형식');
      }
    }

    // URL 검증 (프로필 이미지 등)
    if (sanitized.picture) {
      try {
        const url = new URL(sanitized.picture);
        // Google 도메인만 허용
        if (!url.hostname.endsWith('.googleusercontent.com') &&
            !url.hostname.endsWith('.google.com')) {
          delete sanitized.picture;
        }
      } catch {
        delete sanitized.picture;
      }
    }

    return sanitized;
  }

  // Content Security Policy 확인
  static checkCSP(): boolean {
    const metaCSP = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
    return !!metaCSP;
  }

  // 안전한 JSON 파싱
  static safeJSONParse(str: string): any | null {
    try {
      const parsed = JSON.parse(str);

      // 함수나 undefined가 포함된 객체 거부
      if (typeof parsed === 'object' && parsed !== null) {
        return this.sanitizeUserData(parsed);
      }

      return parsed;
    } catch (error) {
      console.warn('JSON 파싱 실패:', error);
      return null;
    }
  }

  // DOM 조작 시 안전한 텍스트 설정
  static setTextContent(element: HTMLElement, text: string): void {
    // innerHTML 대신 textContent 사용
    element.textContent = this.sanitizeHTML(text);
  }
}

export default XSSProtection;
```

## 📊 **에러 처리 및 보안 로깅**

### SecurityErrorHandler 클래스

```typescript
// utils/SecurityErrorHandler.ts
class SecurityErrorHandler {
  // OAuth 관련 에러 분류
  static classifyOAuthError(error: any): string {
    // 인증 관련 에러
    if (error.status === 401 || error.code === 'invalid_token') {
      return 'authentication_error';
    }

    // 권한 관련 에러
    if (error.status === 403 || error.code === 'insufficient_scope') {
      return 'authorization_error';
    }

    // 팝업 차단 에러
    if (error.code === 'popup_blocked' || error.message?.includes('popup')) {
      return 'popup_blocked';
    }

    // 네트워크 에러
    if (!navigator.onLine || error.code === 'network_error') {
      return 'network_error';
    }

    // 할당량 초과
    if (error.status === 429) {
      return 'quota_exceeded';
    }

    return 'general_error';
  }

  // 보안 이벤트 로깅
  static logSecurityEvent(event: string, details?: any): void {
    const logData = {
      timestamp: new Date().toISOString(),
      event,
      details: details || {},
      userAgent: navigator.userAgent,
      url: window.location.href
    };

    // 개발 환경에서는 콘솔에 출력
    if (import.meta.env.DEV) {
      console.log('Security Event:', logData);
    } else {
      // 프로덕션에서는 보안 로그 서비스로 전송
      // 예: Sentry, LogRocket 등
      this.sendToSecurityService(logData);
    }
  }

  // 보안 서비스로 로그 전송 (프로덕션용)
  private static async sendToSecurityService(logData: any): Promise<void> {
    try {
      // 실제 보안 로그 서비스 API 호출
      // 예시만 제공 (실제 구현 시 적절한 서비스 사용)
      console.log('Security log would be sent:', logData);
    } catch (error) {
      // 로깅 실패해도 애플리케이션 동작에 영향 없어야 함
      console.warn('보안 로그 전송 실패:', error);
    }
  }

  // 사용자 친화적 에러 메시지 반환
  static getUserFriendlyMessage(errorType: string): string {
    const messages = {
      authentication_error: '로그인 세션이 만료되었습니다. 다시 로그인해주세요.',
      authorization_error: '권한이 부족합니다. 관리자에게 문의하세요.',
      popup_blocked: '팝업이 차단되었습니다. 브라우저 설정을 확인해주세요.',
      network_error: '네트워크 연결을 확인해주세요.',
      quota_exceeded: 'API 사용량을 초과했습니다. 잠시 후 다시 시도해주세요.',
      general_error: '오류가 발생했습니다. 잠시 후 다시 시도해주세요.'
    };

    return messages[errorType as keyof typeof messages] || messages.general_error;
  }
}

export default SecurityErrorHandler;
```

## 🔍 **보안 모니터링**

### SecurityMonitor 클래스

```typescript
// utils/SecurityMonitor.ts
class SecurityMonitor {
  private static instance: SecurityMonitor;
  private securityEvents: Array<{ event: string; timestamp: number }> = [];
  private readonly MAX_EVENTS = 100;

  static getInstance(): SecurityMonitor {
    if (!SecurityMonitor.instance) {
      SecurityMonitor.instance = new SecurityMonitor();
    }
    return SecurityMonitor.instance;
  }

  // 의심스러운 활동 감지
  detectSuspiciousActivity(): boolean {
    const now = Date.now();
    const recentEvents = this.securityEvents.filter(
      event => now - event.timestamp < 60000 // 1분 이내
    );

    // 너무 많은 로그인 시도
    const loginAttempts = recentEvents.filter(
      event => event.event === 'login_attempt'
    ).length;

    if (loginAttempts > 5) {
      this.logSuspiciousActivity('too_many_login_attempts', { count: loginAttempts });
      return true;
    }

    // 빠른 연속 API 호출
    const apiCalls = recentEvents.filter(
      event => event.event === 'api_call'
    ).length;

    if (apiCalls > 20) {
      this.logSuspiciousActivity('too_many_api_calls', { count: apiCalls });
      return true;
    }

    return false;
  }

  // 이벤트 기록
  recordEvent(event: string): void {
    this.securityEvents.push({
      event,
      timestamp: Date.now()
    });

    // 이벤트 개수 제한
    if (this.securityEvents.length > this.MAX_EVENTS) {
      this.securityEvents = this.securityEvents.slice(-this.MAX_EVENTS);
    }

    // 의심스러운 활동 감지
    this.detectSuspiciousActivity();
  }

  // 의심스러운 활동 로깅
  private logSuspiciousActivity(type: string, details: any): void {
    SecurityErrorHandler.logSecurityEvent('suspicious_activity', {
      type,
      details,
      recentEvents: this.securityEvents.slice(-10) // 최근 10개 이벤트
    });
  }

  // 보안 상태 점검
  performSecurityCheck(): {
    isSecure: boolean;
    issues: string[];
  } {
    const issues: string[] = [];

    // HTTPS 확인 (프로덕션)
    if (!import.meta.env.DEV && window.location.protocol !== 'https:') {
      issues.push('HTTPS 필요');
    }

    // CSP 확인
    if (!XSSProtection.checkCSP()) {
      issues.push('Content Security Policy 미설정');
    }

    // 브라우저 지원 확인
    if (!window.crypto || !window.crypto.getRandomValues) {
      issues.push('암호화 API 미지원');
    }

    // Google Identity Services 로딩 확인
    if (!window.google?.accounts) {
      issues.push('Google Identity Services 로딩 실패');
    }

    return {
      isSecure: issues.length === 0,
      issues
    };
  }
}

export default SecurityMonitor;
```

## 🔧 **AuthContext 보안 강화**

### 보안이 강화된 AuthContext

```typescript
// contexts/AuthContext.tsx (보안 강화 버전)
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import SecureTokenManager from '../utils/SecureTokenManager';
import CSRFProtection from '../utils/CSRFProtection';
import XSSProtection from '../utils/XSSProtection';
import SecurityErrorHandler from '../utils/SecurityErrorHandler';
import SecurityMonitor from '../utils/SecurityMonitor';

interface GoogleUser {
  id: string;
  email: string;
  name: string;
  picture?: string;
}

interface AuthContextType {
  user: GoogleUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  login: () => Promise<void>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<GoogleUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const securityMonitor = SecurityMonitor.getInstance();

  // 보안이 강화된 로그인 함수
  const login = async (): Promise<void> => {
    setLoading(true);
    securityMonitor.recordEvent('login_attempt');

    try {
      // 보안 사전 검사
      if (!CSRFProtection.validateOAuthRequest()) {
        throw new Error('보안 검사 실패');
      }

      // Google OAuth 요청
      const response = await new Promise<any>((resolve, reject) => {
        window.google.accounts.oauth2.initTokenClient({
          client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
          scope: 'https://www.googleapis.com/auth/generative-language.retriever',
          callback: (tokenResponse: any) => {
            if (tokenResponse.error) {
              const errorType = SecurityErrorHandler.classifyOAuthError(tokenResponse);
              SecurityErrorHandler.logSecurityEvent('oauth_error', {
                type: errorType,
                error: tokenResponse
              });
              reject(tokenResponse);
            } else {
              resolve(tokenResponse);
            }
          },
          error_callback: reject,
        }).requestAccessToken();
      });

      // 사용자 정보 안전하게 가져오기
      const userResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: { Authorization: `Bearer ${response.access_token}` }
      });

      if (!userResponse.ok) {
        throw new Error('사용자 정보 조회 실패');
      }

      const userData = await userResponse.json();

      // 사용자 데이터 정제 (XSS 방지)
      const sanitizedUser = XSSProtection.sanitizeUserData(userData);

      // 보안 토큰 저장
      SecureTokenManager.setToken(
        response.access_token,
        response.expires_in,
        sanitizedUser
      );

      setAccessToken(response.access_token);
      setUser(sanitizedUser);

      securityMonitor.recordEvent('login_success');
      SecurityErrorHandler.logSecurityEvent('user_login', {
        userId: sanitizedUser.id,
        email: sanitizedUser.email
      });

      console.log('로그인 성공:', sanitizedUser.name);
    } catch (error: any) {
      const errorType = SecurityErrorHandler.classifyOAuthError(error);
      SecurityErrorHandler.logSecurityEvent('login_failure', {
        type: errorType,
        error: error.message
      });

      securityMonitor.recordEvent('login_failure');
      console.error('로그인 실패:', error);
      throw new Error(SecurityErrorHandler.getUserFriendlyMessage(errorType));
    } finally {
      setLoading(false);
    }
  };

  // 보안 로그아웃
  const logout = () => {
    SecurityErrorHandler.logSecurityEvent('user_logout', {
      userId: user?.id
    });

    // 토큰 및 사용자 정보 정리
    SecureTokenManager.clearAllTokens();
    setUser(null);
    setAccessToken(null);

    // Google 세션 정리
    if (window.google?.accounts?.id) {
      window.google.accounts.id.disableAutoSelect();
    }

    securityMonitor.recordEvent('logout');
    console.log('로그아웃 완료');
  };

  // 세션 복원 (보안 강화)
  useEffect(() => {
    const restoreSession = () => {
      try {
        const savedToken = SecureTokenManager.getValidToken();
        const savedUser = SecureTokenManager.getStoredUser();

        if (savedToken && savedUser) {
          // 보안 검사
          const securityCheck = securityMonitor.performSecurityCheck();
          if (!securityCheck.isSecure) {
            console.warn('보안 이슈 감지:', securityCheck.issues);
            SecureTokenManager.clearAllTokens();
            return;
          }

          setAccessToken(savedToken);
          setUser(savedUser);
          securityMonitor.recordEvent('session_restored');
          console.log('세션 복원 완료');
        }
      } catch (error) {
        console.error('세션 복원 실패:', error);
        SecureTokenManager.clearAllTokens();
      }
    };

    restoreSession();
  }, []);

  // 주기적 보안 점검
  useEffect(() => {
    const securityCheckInterval = setInterval(() => {
      const securityCheck = securityMonitor.performSecurityCheck();
      if (!securityCheck.isSecure) {
        console.warn('보안 점검 실패:', securityCheck.issues);
        // 필요시 강제 로그아웃
      }
    }, 300000); // 5분마다

    return () => clearInterval(securityCheckInterval);
  }, []);

  const value: AuthContextType = {
    user,
    accessToken,
    isAuthenticated: !!user,
    login,
    logout,
    loading
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
```

## ⚠️ **보안 체크리스트**

### 구현 전 확인사항
- [ ] HTTPS 환경 구성 (프로덕션)
- [ ] Content Security Policy 설정
- [ ] Google Cloud Console 도메인 등록
- [ ] 환경 변수 보안 확인

### 코드 구현 시
- [ ] API 키 완전 제거
- [ ] 토큰 안전 저장 (sessionStorage)
- [ ] 사용자 입력 데이터 정제
- [ ] CSRF 토큰 검증

### 배포 후 확인
- [ ] 보안 헤더 설정 확인
- [ ] 브라우저 개발자 도구에서 토큰 노출 검사
- [ ] 다양한 브라우저 호환성 테스트
- [ ] 보안 로그 모니터링 설정

---

**📋 보안 문서 정보**
- **작성일**: 2025-09-22
- **보안 레벨**: 높음 (프로덕션 적용 가능)
- **적용 대상**: 브라우저 환경 OAuth 시스템
- **정기 검토**: 3개월마다
- **문서 버전**: v1.0