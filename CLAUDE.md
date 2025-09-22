# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 명령어

### 개발 환경
- `npm install` - 의존성 설치 (TypeScript와 빌드 도구만 설치, React는 CDN 사용)
- `npm run dev` - 개발 서버 시작 (Vite)
- `npm run build` - 프로덕션 빌드
- `npm run preview` - 프로덕션 빌드 미리보기
- `npx tsc --noEmit` - TypeScript 타입 체크 (별도 명령어 없음)

### 환경 설정
- 실행하기 전에 `.env.local` 파일에 `VITE_GEMINI_API_KEY`를 설정해야 함
- API 키는 Google AI Studio (https://ai.google.dev/)에서 발급받을 수 있음
- 환경 변수는 `VITE_` 접두사가 필요함 (Vite 요구사항)

### CDN 기반 아키텍처
- React 19, @google/genai는 CDN을 통해 로드됨 (npm 패키지 설치 불필요)
- `index.html`의 importmap을 통해 aistudiocdn.com에서 라이브러리 로드
- 이 방식으로 번들 크기를 최소화하고 빠른 로딩 제공

## 아키텍처

이 프로젝트는 Vite로 구축된 React TypeScript 애플리케이션으로, 한국의 자영업자를 위한 AI 기반 비즈니스 솔루션을 제공합니다. 업로드한 사진을 Google의 Gemini AI를 사용해 전문적인 비즈니스 자산으로 변환합니다.

### 핵심 아키텍처 요소

**상태 관리**: 단계별 워크플로우를 갖춘 React 상태 (`category` → `generator` → `loading` → `result`)

**핵심 워크플로우**:
1. 미리 정의된 비즈니스 카테고리에서 선택
2. 폼 기반 이미지 업로드 및 매개변수 입력
3. Gemini API를 통한 AI 이미지 생성
4. 재생성 옵션과 함께 결과 표시

**주요 컴포넌트**:
- `App.tsx` - 단계 관리가 포함된 메인 애플리케이션 (루트 레벨)
- `components/CategorySelector.tsx` - 비즈니스 카테고리 선택 인터페이스
- `components/ImageGenerator.tsx` - 이미지 업로드 및 매개변수 폼 (AI 제안 기능 포함)
- `components/ImageResult.tsx` - 생성된 이미지 표시
- `components/LoadingIndicator.tsx` - 생성 중 진행률 추적

**서비스**:
- `services/geminiService.ts` - 모든 Gemini API 상호작용 처리
  - `generateProductImages()` - 메인 이미지 생성 함수
  - `analyzeImageForSuggestions()` - AI 기반 폼 필드 제안

**데이터 구조**:
- `types.ts` - `Category`, `FormField`의 핵심 타입들
- `constants.tsx` - 폼 필드와 프롬프트 템플릿이 포함된 카테고리 정의
- 카테고리는 프리셋 옵션과 커스텀 입력 필드를 포함

**국제화**:
- `contexts/LocalizationContext.tsx` - 언어 전환을 위한 React 컨텍스트
- `i18n/locales.ts` - 한국어, 영어, 일본어 번역 (매우 큰 파일)
- 언어: ko (기본값), en, ja
- 번역 함수: `useLocalization()` hook에서 `t(key)` 함수 사용

**이미지 처리**:
- 카테고리별 다중 이미지 업로드 지원 (메인 제품, 참조 배경, 모델 등)
- API 전송을 위한 Base64 인코딩
- 진행률 추적과 함께 동시 다중 이미지 생성
- 차단된 콘텐츠에 대한 안전 필터링 및 오류 처리

### 카테고리 시스템

카테고리는 `constants.tsx`에서 다음과 같이 정의됩니다:
- 폼 필드 정의 (텍스트, 선택, 파일 업로드)
- 선택에 따른 조건부 필드 렌더링
- 각 비즈니스 유형별 커스텀 프롬프트 템플릿
- 자동 필드 완성을 위한 AI 제안 프롬프트

비즈니스 카테고리 (21개): 카페, 패션, 뷰티, 수공예, 인테리어, 반려동물, 베이커리, 주얼리, 프로필, 라이프스타일, 이벤트, 사진 보정, 네일아트, 피트니스, 자동차, 숙박시설, 인플루언서, IT, 유튜버, 캠페인, 소방안전.

### 브라우저 환경 제약사항
- **브라우저 전용**: 서버 없이 정적 사이트로 배포 가능
- **HTTPS 필요**: 프로덕션에서 Gemini API 호출을 위해 HTTPS 환경 필수
- **API 키 노출**: 브라우저에서 API 키가 노출되므로 할당량 관리 중요
- **Google OAuth 계획**: 향후 개인별 할당량 사용을 위한 OAuth 로그인 도입 예정

### 이미지 생성 배치 처리
- 최대 동시 요청 2개로 제한 (Gemini API 무료 tier 고려)
- 배치 간 2초 지연으로 레이트 리밋 회피
- 진행률 추적과 함께 순차적 배치 처리

## 중요 개발 참고사항

### 번역 시스템
- 모든 UI 텍스트는 `i18n/locales.ts`에서 관리됨
- 새로운 옵션 키 추가 시 반드시 모든 언어(ko, en, ja)에 번역 추가
- 한국어 섹션에 일본어/중국어 문자가 섞이지 않도록 주의
- 번역 키는 `t(키)` 함수로 사용: `{t('option_concept_cafe_warm')}`

### API 할당량 관리
- Gemini API 무료 tier는 일일 요청 제한이 있음
- 429 오류 발생 시 할당량 초과를 의미
- `generateProductImages()` 함수에서 동시 생성 이미지 수를 조절 가능

### 이미지 처리 주의사항
- 모든 이미지는 Base64로 인코딩되어 API로 전송
- 파일 크기 제한: 최대 10MB (UI에 명시됨)
- 안전 필터링으로 인해 일부 이미지 생성이 차단될 수 있음
- AI 제안 기능: `analyzeImageForSuggestions()` 함수로 업로드된 이미지 기반 자동 폼 완성

## 문서화 구조

이 프로젝트는 포괄적인 문서화 시스템을 갖추고 있습니다:

### 핵심 문서 폴더
- `docs/api/` - Gemini API 통합, 에러 처리, 분석 가이드
- `docs/design/` - UI 컴포넌트, 디자인 시스템, 접근성 가이드
- `docs/development/` - 아키텍처, 환경 설정, 기여 가이드라인
- `docs/development/login/` - Google OAuth 2.0 구현 계획 (미래 기능)

### Google OAuth 로그인 계획
`docs/development/login/` 폴더에는 향후 구현 예정인 Google OAuth 2.0 시스템에 대한 완전한 가이드가 있습니다:
- **통합 가이드**: `google-oauth-implementation.md` (2,500줄 완전 구현 가이드)
- **분할 문서**: `split/` 폴더에 전략, 설정, 구현, 보안, 테스트, 배포, 문제해결 가이드
- **목적**: API 키 공유 문제 해결, 개인별 할당량 사용, 보안 강화

### 배포 및 호스팅
- **정적 사이트 호스팅**: Vercel, Netlify, GitHub Pages 지원
- **환경 변수**: 배포 플랫폼에서 `VITE_GEMINI_API_KEY` 설정 필요
- **HTTPS 필수**: Google APIs 사용을 위한 보안 요구사항