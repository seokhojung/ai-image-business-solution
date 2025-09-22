# 개발 가이드

## 📋 **개요**

이 폴더는 AI 비즈니스 솔루션 개발에 필요한 모든 개발자 문서를 포함합니다. 아키텍처, 배포, 기여 가이드라인 등을 다룹니다.

## 🎯 **대상 독자**

- **신규 개발자**: 프로젝트 온보딩
- **기여자**: 오픈소스 기여 방법
- **데브옵스**: 배포 및 운영 가이드
- **아키텍트**: 시스템 설계 참조

## 📂 **문서 구조**

```
development/
├── README.md              # 📍 현재 문서 (개발 가이드 인덱스)
├── architecture.md        # 🏗️ 시스템 아키텍처
├── deployment.md          # 🚀 배포 가이드
├── contributing.md        # 🤝 기여 가이드라인
├── coding-standards.md    # 📏 코딩 표준
├── testing.md            # 🧪 테스트 가이드
└── login/                # 🔐 Google OAuth 로그인 시스템
    ├── README.md         # OAuth 문서 네비게이션
    ├── google-oauth-implementation.md # 완전한 통합 문서 (원본)
    └── split/            # 📄 분할 문서 관리 폴더
        ├── strategy.md       # 구현 전략 및 계획
        ├── setup.md          # Google Cloud Console 설정
        ├── implementation.md # 코드 구현 가이드
        ├── security.md       # 보안 및 토큰 관리
        ├── testing.md        # OAuth 테스트 가이드
        ├── deployment.md     # OAuth 배포 가이드
        └── troubleshooting.md # 문제해결 가이드
```

## 🚀 **빠른 시작**

### 새로운 개발자
1. **[시스템 아키텍처](architecture.md)** - 전체 구조 이해
2. **[코딩 표준](coding-standards.md)** - 프로젝트 규칙 숙지
3. **[테스트 가이드](testing.md)** - 테스트 방법 학습
4. **[기여 가이드라인](contributing.md)** - 개발 프로세스 이해
5. **[OAuth 로그인 가이드](login/README.md)** - 인증 시스템 구현

### 배포 담당자
1. **[배포 가이드](deployment.md)** - 환경별 배포 방법
2. **[OAuth 배포 가이드](login/split/deployment.md)** - 인증 환경 설정
3. **[시스템 아키텍처](architecture.md)** - 인프라 구조 이해

### OAuth 구현 담당자
1. **[OAuth 통합 가이드](login/google-oauth-implementation.md)** - 완전한 구현 가이드 (원본)
2. **[OAuth 전략](login/split/strategy.md)** - 구현 계획 및 목표
3. **[Google 설정](login/split/setup.md)** - Cloud Console 구성
4. **[코드 구현](login/split/implementation.md)** - 실제 개발 가이드
5. **[보안 가이드](login/split/security.md)** - 토큰 관리 및 보안

### 문서 관리자
1. **[OAuth 로그인 센터](login/README.md)** - 전체 OAuth 문서 네비게이션
2. **[분할 문서 폴더](login/split/)** - 세부 분할 문서 관리

## 🏗️ **시스템 개요**

### 기술 스택
```
Frontend:
├── React 18 + TypeScript
├── Vite (빌드 도구)
├── Tailwind CSS (스타일링)
└── Context API (상태 관리)

Backend Services:
├── Google Gemini API (이미지 생성)
├── Google OAuth 2.0 (인증)
└── Vite Dev Server (개발)

Deployment:
├── Static Site Hosting
├── Environment Variables
└── CDN (이미지 캐싱)
```

### 핵심 아키텍처 원칙
- **컴포넌트 기반**: 재사용 가능한 React 컴포넌트
- **타입 안전성**: TypeScript로 런타임 오류 방지
- **API 퍼스트**: 외부 API 의존성 명확한 추상화
- **반응형 디자인**: 모든 디바이스 지원

## 📁 **프로젝트 구조**

```
ai-business-solution/
├── public/                 # 정적 파일
├── src/                   # 소스 코드
│   ├── components/        # React 컴포넌트
│   ├── contexts/          # React Context
│   ├── i18n/             # 국제화 리소스
│   ├── types.ts          # TypeScript 타입 정의
│   └── constants.tsx     # 상수 및 카테고리 정의
├── services/             # API 서비스 (루트 레벨)
├── docs/                 # 문서화
│   ├── api/             # API 관련 문서
│   ├── user-guide/      # 사용자 가이드
│   └── development/     # 개발 문서 (현재 폴더)
│       └── login/       # OAuth 로그인 시스템
│           ├── google-oauth-implementation.md # 원본 통합 문서
│           └── split/   # 분할 문서 관리
├── package.json         # 프로젝트 의존성
├── vite.config.ts       # Vite 설정
├── tailwind.config.js   # Tailwind 설정
└── .env.local          # 환경 변수 (Git 제외)
```

## 🔧 **개발 환경 설정**

### 필수 요구사항
```bash
Node.js: >= 18.0.0
npm: >= 8.0.0
Git: 최신 버전
```

### 로컬 개발 환경
```bash
# 1. 저장소 클론
git clone [repository-url]
cd ai-business-solution-for-the-self-employed

# 2. 의존성 설치
npm install

# 3. 환경 변수 설정
cp .env.example .env.local
# .env.local에 VITE_GEMINI_API_KEY 설정

# 4. 개발 서버 시작
npm run dev
```

### 개발 도구
```bash
# 타입 체크
npx tsc --noEmit

# 프로덕션 빌드
npm run build

# 빌드 미리보기
npm run preview
```

## 🏗️ **아키텍처 하이라이트**

### 상태 관리 패턴
```typescript
// App.tsx에서 중앙 상태 관리
type AppStep = 'category' | 'generator' | 'loading' | 'result';

// 각 단계별 컴포넌트
CategorySelector → ImageGenerator → LoadingIndicator → ImageResult
```

### API 서비스 패턴
```typescript
// services/geminiService.ts
export const generateProductImages = async (
  category: Category,
  formData: Record<string, string | File>,
  numImages: number,
  onProgress: (current: number, total: number) => void
): Promise<string[]>
```

### 다국어 지원 패턴
```typescript
// contexts/LocalizationContext.tsx
const { t, currentLanguage, setLanguage } = useLocalization();

// 사용법
{t('category_cafe_title')}
```

## 🧪 **테스트 전략**

### 현재 테스트 상태
- **단위 테스트**: 미구현 (TODO)
- **통합 테스트**: 수동 테스트
- **E2E 테스트**: 미구현 (TODO)

### 테스트 계획
1. **API 연결 테스트**: Gemini API 호출 검증
2. **컴포넌트 테스트**: React 컴포넌트 렌더링
3. **국제화 테스트**: 다국어 번역 검증
4. **OAuth 플로우 테스트**: 인증 흐름 검증

## 🔄 **개발 워크플로우**

### Git 브랜치 전략
```
main: 프로덕션 배포 브랜치
develop: 개발 통합 브랜치
feature/*: 기능 개발 브랜치
hotfix/*: 긴급 수정 브랜치
```

### 커밋 메시지 규칙
```
feat: 새로운 기능 추가
fix: 버그 수정
docs: 문서 업데이트
style: 코드 포맷팅 (기능 변경 없음)
refactor: 코드 리팩토링
test: 테스트 추가/수정
chore: 빌드 프로세스 등 기타 변경
```

### 코드 리뷰 프로세스
1. Feature 브랜치에서 개발
2. Pull Request 생성
3. 최소 1명 이상 리뷰 완료
4. CI/CD 체크 통과
5. Develop 브랜치에 머지

## 📈 **성능 고려사항**

### 번들 크기 최적화
- **Lazy Loading**: 컴포넌트 지연 로딩
- **Tree Shaking**: 사용하지 않는 코드 제거
- **Code Splitting**: 청크 단위 분할

### 런타임 성능
- **React.memo**: 불필요한 리렌더링 방지
- **useMemo/useCallback**: 비싼 계산 캐싱
- **이미지 최적화**: WebP 형식, 압축

## 🔐 **보안 고려사항**

### 환경 변수 관리
- **API 키**: .env.local (Git 제외)
- **OAuth 설정**: 프로덕션/개발 분리
- **민감 정보**: 클라이언트 사이드 노출 방지

### 코드 보안
- **XSS 방지**: React의 기본 이스케이핑 활용
- **CSRF 방지**: OAuth 상태 파라미터 사용
- **의존성 보안**: npm audit 정기 실행

## 📊 **모니터링 및 로깅**

### 현재 로깅
```javascript
// API 호출 로깅
console.log("API_KEY loaded:", API_KEY ? `${API_KEY.substring(0, 10)}...` : 'NOT FOUND');

// 에러 로깅
console.error("Error generating images:", error);
```

### 개선 계획
- **구조화된 로깅**: 로그 레벨 및 형식 통일
- **에러 추적**: 사용자 행동 기반 에러 분석
- **성능 모니터링**: 이미지 생성 시간 추적

## 🎯 **향후 개발 계획**

### 단기 목표 (1개월)
- **[OAuth 2.0 통합 완료](login/google-oauth-implementation.md)** - 사용자 인증 시스템 구축
- 단위 테스트 도입
- 성능 모니터링 구축

### 중기 목표 (3개월)
- PWA 지원 추가
- 오프라인 기능 구현
- 자동화된 배포 파이프라인

### 장기 목표 (6개월)
- 마이크로서비스 아키텍처 검토
- 다른 AI 모델 통합
- 모바일 앱 개발 검토

---

**🛠️ 개발 문서 정보**
- **프로젝트 시작**: 2025년 초
- **현재 개발 단계**: MVP 완료, OAuth 통합 준비
- **개발팀 규모**: 소규모 팀 (1-3명)
- **문서 버전**: v1.0