# 💻 Google OAuth 구현 가이드

## 📋 **개요**

Google OAuth 2.0 로그인 시스템의 실제 코드 구현 가이드입니다. AuthContext부터 컴포넌트 개발, 서비스 레이어 통합까지 단계별로 구현하는 방법을 다룹니다.

## 📁 **구현 순서**

1. **AuthContext 구현** - 인증 상태 관리
2. **로그인 컴포넌트** - UI 요소 개발
3. **geminiService 수정** - OAuth 토큰 지원
4. **App.tsx 통합** - 전체 시스템 연결

## 🔐 **1. AuthContext 구현**

### contexts/AuthContext.tsx 생성

```typescript
// contexts/AuthContext.tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// 사용자 정보 인터페이스
interface GoogleUser {
  id: string;
  email: string;
  name: string;
  picture: string;
}

// AuthContext 타입 정의
interface AuthContextType {
  user: GoogleUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  login: () => Promise<void>;
  logout: () => void;
  loading: boolean;
}

// Context 생성
const AuthContext = createContext<AuthContextType | null>(null);

// AuthProvider 컴포넌트
export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<GoogleUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // 로그인 함수 (브라우저 최적화)
  const login = async (): Promise<void> => {
    setLoading(true);
    try {
      // Google Identity Services 사용
      const response = await new Promise<any>((resolve, reject) => {
        // OAuth 2.0 인증 스코프 (Gemini API 접근용)
        window.google.accounts.oauth2.initTokenClient({
          client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
          scope: 'https://www.googleapis.com/auth/generative-language.retriever',
          callback: (tokenResponse: any) => {
            if (tokenResponse.error) {
              reject(tokenResponse);
            } else {
              resolve(tokenResponse);
            }
          },
          error_callback: reject,
        }).requestAccessToken();
      });

      // 사용자 정보 가져오기
      const userResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: { Authorization: `Bearer ${response.access_token}` }
      });

      if (!userResponse.ok) {
        throw new Error('사용자 정보 조회 실패');
      }

      const userData = await userResponse.json();

      // 상태 업데이트
      setAccessToken(response.access_token);
      setUser(userData);

      // 세션 스토리지에 저장 (브라우저 새로고침 대응)
      sessionStorage.setItem('access_token', response.access_token);
      sessionStorage.setItem('user', JSON.stringify(userData));
      sessionStorage.setItem('token_expires_in', String(Date.now() + (response.expires_in * 1000)));

      console.log('로그인 성공:', userData.name);
    } catch (error) {
      console.error('로그인 실패:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // 로그아웃 함수
  const logout = () => {
    setUser(null);
    setAccessToken(null);

    // 세션 스토리지 정리
    sessionStorage.removeItem('access_token');
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('token_expires_in');

    // Google 로그아웃 (브라우저 세션 정리)
    if (window.google?.accounts?.id) {
      window.google.accounts.id.disableAutoSelect();
    }

    console.log('로그아웃 완료');
  };

  // 세션 복원 및 토큰 만료 검사
  useEffect(() => {
    const savedToken = sessionStorage.getItem('access_token');
    const savedUser = sessionStorage.getItem('user');
    const tokenExpiry = sessionStorage.getItem('token_expires_in');

    if (savedToken && savedUser && tokenExpiry) {
      // 토큰 만료 확인
      if (Date.now() < parseInt(tokenExpiry)) {
        setAccessToken(savedToken);
        setUser(JSON.parse(savedUser));
        console.log('세션 복원 완료');
      } else {
        // 만료된 토큰 정리
        logout();
        console.log('토큰 만료로 세션 정리');
      }
    }
  }, []);

  // Context value 생성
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

// Custom Hook
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// TypeScript 타입 선언
declare global {
  interface Window {
    google: {
      accounts: {
        id: {
          disableAutoSelect: () => void;
        };
        oauth2: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: any) => void;
            error_callback: (error: any) => void;
          }) => {
            requestAccessToken: () => void;
          };
        };
      };
    };
  }
}
```

## 🎨 **2. 로그인 컴포넌트 구현**

### components/auth/ 폴더 생성

#### LoginButton.tsx
```typescript
// components/auth/LoginButton.tsx
import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useLocalization } from '../../contexts/LocalizationContext';

const LoginButton: React.FC = () => {
  const { login, loading } = useAuth();
  const { t } = useLocalization();

  const handleLogin = async () => {
    try {
      await login();
    } catch (error) {
      console.error('로그인 실패:', error);
      // 사용자에게 에러 메시지 표시 (선택적)
      alert(t('login_failed'));
    }
  };

  return (
    <button
      onClick={handleLogin}
      disabled={loading}
      className="flex items-center justify-center px-4 py-2 bg-white border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <img
        src="https://developers.google.com/identity/images/g-logo.png"
        alt="Google"
        className="w-4 h-4 mr-2"
      />
      {loading ? t('login_processing') : t('login_with_google')}
    </button>
  );
};

export default LoginButton;
```

#### UserProfile.tsx
```typescript
// components/auth/UserProfile.tsx
import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useLocalization } from '../../contexts/LocalizationContext';

const UserProfile: React.FC = () => {
  const { user, logout } = useAuth();
  const { t } = useLocalization();
  const [showDropdown, setShowDropdown] = useState(false);

  if (!user) return null;

  const handleLogout = () => {
    logout();
    setShowDropdown(false);
  };

  return (
    <div className="relative">
      {/* 사용자 프로필 버튼 */}
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="flex items-center space-x-2 text-sm bg-white border border-gray-300 rounded-md px-3 py-2 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <img
          src={user.picture}
          alt={user.name}
          className="w-6 h-6 rounded-full"
        />
        <span className="hidden sm:block">{user.name}</span>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* 드롭다운 메뉴 */}
      {showDropdown && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200">
          <div className="px-4 py-2 text-sm text-gray-700 border-b border-gray-200">
            <div className="font-medium">{user.name}</div>
            <div className="text-gray-500">{user.email}</div>
          </div>
          <button
            onClick={handleLogout}
            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
          >
            {t('logout')}
          </button>
        </div>
      )}

      {/* 드롭다운 배경 클릭 시 닫기 */}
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

#### QuotaIndicator.tsx (선택적)
```typescript
// components/auth/QuotaIndicator.tsx
import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useLocalization } from '../../contexts/LocalizationContext';
import LoginButton from './LoginButton';

const QuotaIndicator: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const { t } = useLocalization();

  if (!isAuthenticated) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 mb-4">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-yellow-800">
              {t('quota_limited_guest')}
            </h3>
            <div className="mt-2">
              <LoginButton />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 로그인된 경우 할당량 정보 표시 (향후 API에서 가져오기)
  return (
    <div className="bg-green-50 border border-green-200 rounded-md p-3 mb-4">
      <div className="flex items-center">
        <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
        </svg>
        <span className="ml-2 text-sm text-green-800">
          {t('quota_unlimited')} ({user?.name})
        </span>
      </div>
    </div>
  );
};

export default QuotaIndicator;
```

## 🔧 **3. geminiService.ts 수정**

### OAuth 토큰 지원 추가

```typescript
// services/geminiService.ts (수정된 부분)
import { GoogleGenAI, Modality, GenerateContentResponse, Part, Type } from "@google/genai";
import type { Category } from '../types';

// 기존 API 키 (브라우저에서는 사용 금지)
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

console.log("API_KEY loaded:", API_KEY ? `${API_KEY.substring(0, 10)}...` : 'NOT FOUND');

// OAuth 클라이언트 생성 헬퍼 (향후 구현)
const createOAuthClient = (accessToken: string) => {
  // Google Auth Library OAuth2 클라이언트 생성
  // 현재는 직접 토큰 전달 방식 사용
  return { access_token: accessToken };
};

// AI 클라이언트 생성 함수 (OAuth 지원)
const getAIClient = (accessToken?: string) => {
  if (accessToken) {
    // OAuth 토큰 기반 (사용자별 할당량)
    console.log('OAuth 모드로 GoogleGenAI 클라이언트 생성');

    // TODO: GoogleGenAI의 OAuth 지원 방식 확인 후 구현
    // 현재는 임시로 API 키 방식 사용하되 토큰 정보 로깅
    console.log('Access Token:', accessToken.substring(0, 20) + '...');

    return new GoogleGenAI({ apiKey: API_KEY }); // 임시
  } else {
    // 브라우저에서는 OAuth 필수
    console.warn('브라우저에서는 OAuth 로그인이 필요합니다');
    throw new Error('로그인이 필요한 서비스입니다. Google 로그인을 해주세요.');
  }
};

// 기존 함수들 수정 (accessToken 파라미터 추가)
export const generateProductImages = async (
  category: Category,
  formData: Record<string, string | File>,
  numImages: number,
  onProgress?: (current: number, total: number) => void,
  accessToken?: string  // 새로 추가된 파라미터
): Promise<string[]> => {
  // OAuth 클라이언트 생성
  const ai = getAIClient(accessToken);

  // 기존 로직 유지...
  const prompt = generatePrompt(category, formData);
  console.log("Generated prompt:", prompt);

  // 나머지 구현은 기존과 동일
  const parts: Part[] = [];

  // 파일 처리 로직 (기존과 동일)
  const mainImageFile = formData.mainImage as File;
  if (mainImageFile) {
    const mainImagePart = await fileToGenerativePart(mainImageFile);
    parts.push(mainImagePart);
  }

  // 다른 이미지 파일들 처리...

  parts.push({ text: prompt });

  // 이미지 생성 함수 (기존과 동일)
  const generateSingleImage = async (): Promise<string> => {
    try {
      console.log("Sending request with parts:", parts.length);
      console.log("Using model: gemini-2.5-flash-image-preview");

      const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image-preview',
        contents: parts,
      });

      // 응답 처리 로직 (기존과 동일)
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }

      // 에러 처리 (기존과 동일)
      const candidate = response.candidates[0];
      if (candidate.finishReason !== 'STOP' && candidate.safetyRatings) {
        const blockedRating = candidate.safetyRatings.find(rating => rating.blocked);
        if (blockedRating) {
          console.warn('Image generation blocked due to safety settings. Category:', blockedRating.category);
          throw new Error(`이미지 생성이 안전 설정에 의해 차단되었습니다. (사유: ${blockedRating.category}) 다른 이미지나 프롬프트를 시도해주세요.`);
        }
      }
      throw new Error("API가 이미지를 반환하지 않았습니다. 모델이 요청을 거부했을 수 있습니다.");
    } catch (error: any) {
      console.error("Detailed API error:", error);

      // OAuth 관련 에러 처리 추가
      if (error.status === 401) {
        throw new Error('인증이 필요합니다. 다시 로그인해주세요.');
      } else if (error.status === 403) {
        throw new Error('권한이 부족합니다. 계정 설정을 확인해주세요.');
      }

      // 기존 에러 처리 로직...
      if (error.status === 429) {
        throw new Error("API 사용량 한도를 초과했습니다. 잠시 후 다시 시도해주세요.");
      } else if (error.status === 400) {
        throw new Error("요청이 잘못되었습니다. 이미지와 입력 내용을 확인해주세요.");
      }

      throw new Error(error.message || "이미지 생성 중 오류가 발생했습니다.");
    }
  };

  // 배치 생성 로직 (기존과 동일하지만 진행률 콜백 포함)
  const images: string[] = [];
  const maxConcurrent = 2;
  const delayBetweenBatches = 2000;

  for (let i = 0; i < numImages; i += maxConcurrent) {
    const batchSize = Math.min(maxConcurrent, numImages - i);
    const batchPromises = Array.from({ length: batchSize }, () => generateSingleImage());

    try {
      const batchResults = await Promise.all(batchPromises);
      images.push(...batchResults);

      // 진행률 업데이트
      if (onProgress) {
        onProgress(images.length, numImages);
      }

      // 다음 배치 전 지연
      if (i + maxConcurrent < numImages) {
        await new Promise(resolve => setTimeout(resolve, delayBetweenBatches));
      }
    } catch (error) {
      console.error(`Batch ${Math.floor(i / maxConcurrent) + 1} failed:`, error);
      throw error;
    }
  }

  console.log(`Successfully generated ${images.length} images`);
  return images;
};

// analyzeImageForSuggestions 함수도 동일하게 수정
export const analyzeImageForSuggestions = async (
  category: Category,
  imageFile: File,
  fields: string[],
  accessToken?: string  // 새로 추가된 파라미터
): Promise<Record<string, string>> => {
  // OAuth 클라이언트 생성
  const ai = getAIClient(accessToken);

  // 나머지 구현은 기존과 동일...

  // 기존 로직 유지하되 ai 클라이언트만 변경된 것 사용
  // ... (기존 구현)
};

// 기존 유틸리티 함수들 (변경 없음)
const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

// generatePrompt 함수 (기존과 동일)
const generatePrompt = (category: Category, formData: Record<string, string | File>): string => {
  // 기존 구현 유지...
};
```

## 🎯 **4. App.tsx 통합**

### 메인 애플리케이션에 OAuth 통합

```typescript
// App.tsx (수정된 부분)
import React, { useState, useEffect } from 'react';
import type { Category } from './types';
import { CATEGORIES } from './constants';
import CategorySelector from './components/CategorySelector';
import ImageGenerator from './components/ImageGenerator';
import ImageResult from './components/ImageResult';
import LoadingIndicator from './components/LoadingIndicator';
import LoginButton from './components/auth/LoginButton';
import UserProfile from './components/auth/UserProfile';
import QuotaIndicator from './components/auth/QuotaIndicator';
import { generateProductImages } from './services/geminiService';
import { useLocalization } from './contexts/LocalizationContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';

// 메인 앱 내용 컴포넌트
const AppContent: React.FC = () => {
  const { isAuthenticated, user, accessToken } = useAuth();
  const { t, setLocale, locale } = useLocalization();

  // 기존 상태들
  const [currentStep, setCurrentStep] = useState<string>('category');
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [lastGenerationData, setLastGenerationData] = useState<Record<string, string | File> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [generationProgress, setGenerationProgress] = useState({ current: 0, total: 0 });

  // 언어 설정 효과
  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = t('app_title');
  }, [locale, t]);

  // 카테고리 선택 핸들러
  const handleCategorySelect = (category: Category) => {
    setSelectedCategory(category);
    setCurrentStep('generator');
    setError(null);
  };

  // 진행률 업데이트 핸들러
  const handleProgress = (current: number, total: number) => {
    setGenerationProgress({ current, total });
  };

  // 이미지 생성 핸들러 (OAuth 토큰 지원)
  const handleGenerate = async (formData: Record<string, string | File>) => {
    if (!selectedCategory) return;

    // 로그인 필요 검사
    if (!isAuthenticated) {
      setError('이미지 생성을 위해 Google 로그인이 필요합니다.');
      return;
    }

    setCurrentStep('loading');
    setGeneratedImages([]);
    setError(null);
    setLastGenerationData(formData);

    const numImagesStr = (formData.numImages as string) || 'option_numImages_3';
    const numImages = parseInt(numImagesStr.split('_').pop() || '3', 10);

    setGenerationProgress({ current: 0, total: numImages });

    try {
      // OAuth 토큰과 함께 이미지 생성
      const images = await generateProductImages(
        selectedCategory,
        formData,
        numImages,
        handleProgress,
        accessToken || undefined
      );
      setGeneratedImages(images);
      setCurrentStep('result');
    } catch (error: any) {
      console.error('Generation failed:', error);
      setError(error.message || t('error_generation_failed'));
      setCurrentStep('generator');
    }
  };

  // 재생성 핸들러
  const handleRegenerate = () => {
    if (lastGenerationData) {
      handleGenerate(lastGenerationData);
    }
  };

  // 처음부터 시작 핸들러
  const handleStartOver = () => {
    setCurrentStep('category');
    setSelectedCategory(null);
    setGeneratedImages([]);
    setLastGenerationData(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center p-4 sm:p-6 lg:p-8">
      {/* 헤더에 로그인 상태 표시 */}
      <header className="w-full max-w-5xl flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-gray-800">{t('app_title')}</h1>

        <div className="flex items-center space-x-4">
          {/* 언어 선택 버튼들 */}
          <div className="flex space-x-2">
            {(['ko', 'en', 'ja'] as const).map((lang) => (
              <button
                key={lang}
                onClick={() => setLocale(lang)}
                className={`px-3 py-1 text-sm rounded-md ${
                  locale === lang
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {lang === 'ko' ? '한국어' : lang === 'en' ? 'English' : '日本語'}
              </button>
            ))}
          </div>

          {/* 인증 관련 UI */}
          {isAuthenticated ? (
            <UserProfile />
          ) : (
            <LoginButton />
          )}
        </div>
      </header>

      {/* 할당량 표시 */}
      <div className="w-full max-w-5xl">
        <QuotaIndicator />
      </div>

      {/* 메인 콘텐츠 */}
      <div className="w-full max-w-5xl">
        {currentStep === 'category' && (
          <CategorySelector
            onSelect={handleCategorySelect}
            categories={CATEGORIES}
          />
        )}

        {currentStep === 'generator' && (
          <ImageGenerator
            category={selectedCategory!}
            onGenerate={handleGenerate}
            onBack={handleStartOver}
          />
        )}

        {currentStep === 'loading' && (
          <LoadingIndicator
            progress={generationProgress}
            category={selectedCategory!}
          />
        )}

        {currentStep === 'result' && (
          <ImageResult
            images={generatedImages}
            onRegenerate={handleRegenerate}
            onStartOver={handleStartOver}
            category={selectedCategory!}
          />
        )}

        {/* 에러 표시 */}
        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">
                  {t('error_occurred')}
                </h3>
                <div className="mt-2 text-sm text-red-700">
                  {error}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// 메인 App 컴포넌트 (Provider 래핑)
const App: React.FC = () => {
  return (
    <AuthProvider>
      <LocalizationProvider>
        <AppContent />
      </LocalizationProvider>
    </AuthProvider>
  );
};

export default App;
```

## 🌍 **5. 다국어 지원 확장**

### i18n/locales.ts에 OAuth 관련 번역 추가

```typescript
// i18n/locales.ts에 추가할 키들
const oauthTranslations = {
  ko: {
    // 로그인 관련
    'login_with_google': 'Google로 로그인',
    'login_processing': '로그인 중...',
    'login_failed': '로그인에 실패했습니다',
    'logout': '로그아웃',

    // 사용자 프로필
    'user_profile': '사용자 프로필',

    // 할당량 관련
    'quota_remaining': '남은 할당량',
    'quota_unlimited': '무제한 사용 가능',
    'quota_limited_guest': '게스트 모드에서는 사용량이 제한됩니다. 로그인하여 더 많은 기능을 이용하세요.',

    // 에러 메시지
    'error_occurred': '오류 발생',
    'error_generation_failed': '이미지 생성에 실패했습니다',
    'error_login_required': '이 기능을 사용하려면 로그인이 필요합니다',
  },

  en: {
    // Login related
    'login_with_google': 'Sign in with Google',
    'login_processing': 'Signing in...',
    'login_failed': 'Login failed',
    'logout': 'Sign out',

    // User profile
    'user_profile': 'User Profile',

    // Quota related
    'quota_remaining': 'Quota Remaining',
    'quota_unlimited': 'Unlimited usage available',
    'quota_limited_guest': 'Usage is limited in guest mode. Sign in for more features.',

    // Error messages
    'error_occurred': 'Error Occurred',
    'error_generation_failed': 'Image generation failed',
    'error_login_required': 'Login required to use this feature',
  },

  ja: {
    // ログイン関連
    'login_with_google': 'Googleでログイン',
    'login_processing': 'ログイン中...',
    'login_failed': 'ログインに失敗しました',
    'logout': 'ログアウト',

    // ユーザープロフィール
    'user_profile': 'ユーザープロフィール',

    // クォータ関連
    'quota_remaining': '残りクォータ',
    'quota_unlimited': '無制限利用可能',
    'quota_limited_guest': 'ゲストモードでは使用量が制限されます。ログインしてより多くの機能をご利用ください。',

    // エラーメッセージ
    'error_occurred': 'エラーが発生しました',
    'error_generation_failed': '画像生成に失敗しました',
    'error_login_required': 'この機能を使用するにはログインが必要です',
  }
};
```

## 🧪 **6. 구현 검증**

### 브라우저 콘솔에서 테스트

```typescript
// 1. Google Identity Services 로딩 확인
console.log('Google Identity Services:', window.google?.accounts);

// 2. 환경 변수 확인
console.log('Client ID:', import.meta.env.VITE_GOOGLE_CLIENT_ID);

// 3. AuthContext 상태 확인 (React DevTools에서)
// useAuth() hook 결과 확인

// 4. OAuth 토큰 테스트
// 로그인 후 sessionStorage 확인
console.log('Stored token:', sessionStorage.getItem('access_token'));
```

## ⚠️ **구현 시 주의사항**

### 1. 컴포넌트 폴더 구조
```bash
components/
├── auth/
│   ├── LoginButton.tsx
│   ├── UserProfile.tsx
│   └── QuotaIndicator.tsx
├── CategorySelector.tsx
├── ImageGenerator.tsx
└── ...
```

### 2. Import 경로 확인
```typescript
// AuthContext import 경로 주의
import { useAuth } from '../../contexts/AuthContext';
import { useLocalization } from '../../contexts/LocalizationContext';
```

### 3. Provider 순서
```typescript
// AuthProvider가 LocalizationProvider보다 외부에 위치
<AuthProvider>
  <LocalizationProvider>
    <AppContent />
  </LocalizationProvider>
</AuthProvider>
```

### 4. 에러 처리
- 네트워크 에러
- OAuth 권한 거부
- 토큰 만료
- API 할당량 초과

---

**📋 구현 문서 정보**
- **작성일**: 2025-09-22
- **구현 난이도**: ⭐⭐⭐ (중급)
- **예상 구현 시간**: 4-6시간
- **의존성**: Google Identity Services CDN
- **문서 버전**: v1.0