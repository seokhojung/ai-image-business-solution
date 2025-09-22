# 시스템 아키텍처

## 📋 **개요**

AI 비즈니스 솔루션은 React + TypeScript + Vite를 기반으로 한 SPA(Single Page Application)로, Google Gemini API를 활용해 이미지를 전문적인 비즈니스 자산으로 변환하는 웹 애플리케이션입니다.

## 🏗️ **전체 아키텍처**

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React SPA)                     │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │    App.tsx  │  │ Components  │  │  Contexts   │        │
│  │ (Root State)│  │   Layer     │  │   Layer     │        │
│  └─────────────┘  └─────────────┘  └─────────────┘        │
├─────────────────────────────────────────────────────────────┤
│                    Services Layer                           │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │           geminiService.ts (API Client)                 │ │
│  └─────────────────────────────────────────────────────────┘ │
├─────────────────────────────────────────────────────────────┤
│                    External APIs                            │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │ Gemini API  │  │Google OAuth │  │  (Future)   │        │
│  │ (Images)    │  │    2.0      │  │   APIs      │        │
│  └─────────────┘  └─────────────┘  └─────────────┘        │
└─────────────────────────────────────────────────────────────┘
```

## 🔧 **기술 스택**

### Core Technologies
```typescript
Frontend Framework: React 19 (CDN 방식)
Language: TypeScript
Build Tool: Vite
Styling: Tailwind CSS (CDN 방식)
State Management: React Context API + useState/useReducer
```

### External Dependencies
```typescript
AI Service: Google Gemini API (@google/genai - CDN 방식)
React: react@^19.1.1 (CDN 방식)
React DOM: react-dom@^19.1.1 (CDN 방식)
File Processing: Browser FileReader API
Internationalization: Custom i18n system
```

## 📱 **애플리케이션 구조**

### 1. Root Level Architecture

```typescript
// App.tsx - 메인 애플리케이션 진입점
type AppStep = 'category' | 'generator' | 'loading' | 'result';

interface AppState {
  step: AppStep;
  selectedCategory: Category | null;
  generatedImages: string[];
  isLoading: boolean;
}
```

### 2. 단계별 컴포넌트 흐름

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│  CategorySelector │───▶│ ImageGenerator  │───▶│ LoadingIndicator│───▶│  ImageResult    │
│                 │    │                 │    │                 │    │                 │
│ • 카테고리 선택    │    │ • 이미지 업로드   │    │ • 진행률 표시     │    │ • 결과 표시      │
│ • 21개 비즈니스   │    │ • 폼 입력        │    │ • 동시 생성 관리  │    │ • 재생성 옵션    │
│   카테고리        │    │ • AI 제안 기능   │    │ • 에러 처리      │    │ • 다운로드       │
└─────────────────┘    └─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🗂 **폴더 구조**

```
project-root/               # 루트 기반 구조
├── App.tsx                # 메인 애플리케이션, 상태 관리
├── index.tsx              # React 애플리케이션 진입점
├── index.html             # HTML 진입점 (CDN 로딩)
├── types.ts               # TypeScript 타입 정의
├── constants.tsx          # 카테고리 정의 및 상수
├── components/            # React 컴포넌트들
│   ├── CategorySelector.tsx    # 카테고리 선택 UI
│   ├── ImageGenerator.tsx      # 이미지 업로드 및 폼
│   ├── ImageResult.tsx         # 결과 표시
│   └── LoadingIndicator.tsx    # 로딩 및 진행률
├── contexts/              # React Context
│   └── LocalizationContext.tsx # 다국어 지원
├── i18n/                  # 국제화 리소스
│   └── locales.ts         # 한국어, 영어, 일본어 번역
├── services/              # API 서비스
│   └── geminiService.ts   # Gemini API 클라이언트
├── package.json           # 프로젝트 설정 (의존성 최소화)
├── vite.config.ts         # Vite 설정
└── tsconfig.json          # TypeScript 설정

주요 특징:
- src/ 폴더 없는 루트 기반 구조
- CDN을 통한 React 19 및 Tailwind CSS 로딩
- 의존성 최소화 (package.json에 React 미포함)
```

## 🔄 **데이터 흐름**

### 1. 상태 관리 패턴

```typescript
// App.tsx에서 중앙 상태 관리
const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>('category');
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // 단계별 렌더링 로직
  const renderStep = () => {
    switch (step) {
      case 'category': return <CategorySelector onSelect={handleCategorySelect} />;
      case 'generator': return <ImageGenerator category={selectedCategory!} onGenerate={handleGenerate} />;
      case 'loading': return <LoadingIndicator />;
      case 'result': return <ImageResult images={generatedImages} onRegenerate={handleRegenerate} />;
    }
  };
};
```

### 2. API 호출 흐름

```typescript
// 이미지 생성 워크플로우
User Input → FormData → geminiService.generateProductImages() → API Response → UI Update

┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   User Upload   │───▶│  File Processing │───▶│  API Request    │───▶│   UI Update     │
│                 │    │                 │    │                 │    │                 │
│ • 이미지 파일     │    │ • Base64 인코딩   │    │ • Gemini API    │    │ • 진행률 업데이트 │
│ • 폼 데이터      │    │ • 프롬프트 생성   │    │ • 병렬 처리     │    │ • 결과 표시      │
│ • 설정 옵션      │    │ • 유효성 검사    │    │ • 에러 핸들링    │    │ • 상태 전환      │
└─────────────────┘    └─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🧩 **핵심 컴포넌트 상세**

### 1. App.tsx (Root Component)
```typescript
책임:
- 전체 애플리케이션 상태 관리
- 단계별 렌더링 로직
- 컴포넌트 간 데이터 전달
- 글로벌 에러 처리

주요 상태:
- step: 현재 워크플로우 단계
- selectedCategory: 선택된 비즈니스 카테고리
- generatedImages: 생성된 이미지 배열
- isLoading: 로딩 상태
```

### 2. CategorySelector.tsx
```typescript
책임:
- 21개 비즈니스 카테고리 표시
- 카테고리 선택 UI
- 반응형 그리드 레이아웃

Props:
- onSelect: (category: Category) => void

상태:
- selectedCategory: 현재 선택된 카테고리
```

### 3. ImageGenerator.tsx
```typescript
책임:
- 동적 폼 렌더링 (카테고리별 필드)
- 파일 업로드 처리
- AI 제안 기능 통합
- 폼 유효성 검사

Props:
- category: Category
- onGenerate: (formData: Record<string, string | File>, numImages: number) => void

주요 기능:
- 조건부 필드 렌더링
- 다중 파일 업로드
- 이미지 분석 기반 자동 완성
```

### 4. geminiService.ts (API Layer)
```typescript
책임:
- Gemini API 통신
- 파일을 Base64로 변환
- 에러 처리 및 재시도 로직
- 진행률 콜백 관리

주요 함수:
- generateProductImages(): 메인 이미지 생성
- analyzeImageForSuggestions(): AI 제안 생성
- fileToGenerativePart(): 파일 변환
```

## 🔐 **보안 아키텍처**

### 현재 구현
```typescript
Environment Variables:
- VITE_GEMINI_API_KEY: 클라이언트 사이드 API 키
- 보안 고려사항: API 키 브라우저 노출

Data Handling:
- 이미지: 브라우저 메모리에서만 처리
- 사용자 데이터: 서버 전송 없음
- 세션: 브라우저 세션 스토리지 활용
```

### OAuth 통합 후 계획
```typescript
Authentication:
- Google OAuth 2.0 토큰 기반 인증
- 세션 스토리지에 액세스 토큰 저장
- 자동 토큰 갱신 로직

Security Improvements:
- API 키 의존성 제거
- 사용자별 개인 할당량 활용
- 토큰 기반 세밀한 권한 제어
```

## 🌐 **국제화 아키텍처**

```typescript
// LocalizationContext.tsx
interface LocalizationContextType {
  currentLanguage: Language;
  setLanguage: (language: Language) => void;
  t: (key: string) => string;
}

// 지원 언어
type Language = 'ko' | 'en' | 'ja';

// 사용 패턴
const { t } = useLocalization();
return <h1>{t('category_cafe_title')}</h1>;
```

## 📊 **성능 최적화 전략**

### 현재 최적화
```typescript
API 호출:
- 동시 요청 제한 (maxConcurrent = 2)
- 배치 간 지연 (2초)
- Promise.all을 통한 병렬 처리

이미지 처리:
- 클라이언트 사이드 Base64 변환
- 파일 크기 제한 (10MB)
- 지원 형식 제한 (JPG, PNG, WebP)

UI 성능:
- React 기본 최적화 활용
- Vite의 빠른 HMR
- Tailwind CSS 퍼지 최적화
```

### 향후 최적화 계획
```typescript
React 최적화:
- React.memo 적용
- useMemo/useCallback 활용
- 컴포넌트 지연 로딩

번들 최적화:
- Code Splitting
- Tree Shaking
- 이미지 최적화 (WebP 변환)

캐싱 전략:
- API 응답 캐싱
- 이미지 결과 캐싱
- 브라우저 캐시 활용
```

## 🔄 **확장성 고려사항**

### 현재 확장 가능한 부분
```typescript
Categories:
- constants.tsx에서 쉬운 카테고리 추가
- 동적 폼 필드 지원
- 조건부 렌더링 로직

API Integration:
- 서비스 레이어 분리
- 다른 AI 모델 통합 가능
- 에러 처리 표준화

Internationalization:
- 새 언어 쉽게 추가 가능
- 번역 키 체계적 관리
- RTL 언어 지원 준비
```

### 향후 확장 계획
```typescript
Backend Integration:
- 사용자 계정 시스템
- 이미지 저장 및 관리
- 사용 통계 수집

Additional Features:
- 이미지 편집 기능
- 배치 처리
- 템플릿 시스템

Multi-tenancy:
- 기업용 버전
- 화이트라벨 솔루션
- API 제공
```

## 🧪 **테스트 아키텍처 (계획)**

```typescript
Unit Tests:
- 컴포넌트 렌더링 테스트
- 유틸리티 함수 테스트
- API 서비스 모킹 테스트

Integration Tests:
- 전체 워크플로우 테스트
- API 통합 테스트
- 다국어 기능 테스트

E2E Tests:
- 사용자 시나리오 테스트
- 크로스 브라우저 테스트
- 성능 테스트
```

---

**📋 아키텍처 정보**
- **작성일**: 2025-09-22
- **현재 버전**: MVP 1.0
- **다음 주요 업데이트**: OAuth 통합 완료 후
- **문서 버전**: v1.0