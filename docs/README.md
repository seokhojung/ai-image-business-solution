# 📚 AI 비즈니스 솔루션 문서 센터

**한국의 자영업자를 위한 AI 기반 이미지 생성 플랫폼**

이 문서 센터는 개발자가 AI 비즈니스 솔루션을 이해하고, 개발하고, 배포하고, 유지보수하는 데 필요한 모든 정보를 제공합니다.

## 🗂 **문서 구조**

```
docs/
├── README.md                    # 📍 현재 문서 (메인 네비게이션 허브)
├── development/                 # 🔧 개발 가이드
│   ├── architecture.md          # 시스템 아키텍처
│   ├── environment-setup.md     # 개발 환경 설정
│   ├── deployment.md           # 배포 가이드
│   └── login/                  # 🔐 OAuth 로그인 시스템
│       ├── README.md           # OAuth 문서 네비게이션
│       ├── google-oauth-implementation.md # 완전한 통합 구현 가이드 (원본)
│       └── split/              # 📄 분할 문서 관리 폴더
│           ├── strategy.md         # 구현 전략 및 계획
│           ├── setup.md            # Google Cloud Console 설정
│           ├── implementation.md   # 코드 구현 가이드
│           ├── security.md         # 보안 및 토큰 관리
│           ├── testing.md          # OAuth 테스트 가이드
│           ├── deployment.md       # OAuth 배포 가이드
│           └── troubleshooting.md  # 문제해결 가이드
├── api/                        # 🔌 API 통합
│   ├── gemini-integration.md   # Gemini API 상세 구현
│   └── error-handling.md       # 에러 처리 가이드
└── design/                     # 🎨 UI/UX 디자인
    ├── design-system.md        # 디자인 시스템
    ├── component-library.md    # 컴포넌트 라이브러리
    ├── tailwind-config.md      # Tailwind 설정
    ├── user-flows.md          # 사용자 플로우
    ├── responsive-design.md    # 반응형 디자인
    └── accessibility.md        # 접근성 가이드
```

## 🚀 **빠른 시작**

### 새로운 개발자
프로젝트에 처음 참여하는 개발자라면 다음 순서로 시작하세요:

1. **[환경 설정](development/environment-setup.md)** - 개발 환경 구축 및 의존성 설치
2. **[시스템 아키텍처](development/architecture.md)** - 전체 시스템 구조 이해
3. **[Gemini API 통합](api/gemini-integration.md)** - 핵심 API 사용법
4. **[디자인 시스템](design/design-system.md)** - UI 개발을 위한 스타일 가이드

### 기능 개발자
새로운 기능을 개발하거나 기존 기능을 개선하는 개발자:

1. **[컴포넌트 라이브러리](design/component-library.md)** - 재사용 가능한 UI 컴포넌트
2. **[사용자 플로우](design/user-flows.md)** - 사용자 경험 설계
3. **[에러 처리 가이드](api/error-handling.md)** - 안정적인 에러 처리

### UI/UX 개발자
디자인 시스템 및 사용자 경험 개선:

1. **[반응형 디자인](design/responsive-design.md)** - 다양한 디바이스 대응
2. **[접근성 가이드](design/accessibility.md)** - 웹 접근성 구현
3. **[Tailwind 설정](design/tailwind-config.md)** - CSS 프레임워크 활용

## 📋 **문서 카테고리**

### 🔧 **개발 가이드 (Development)**
시스템 구조부터 배포까지 개발 전 과정을 다루는 핵심 문서들:

| 문서 | 설명 | 난이도 |
|------|------|--------|
| [시스템 아키텍처](development/architecture.md) | React + TypeScript + Vite 아키텍처 상세 분석 | ⭐⭐ |
| [환경 설정](development/environment-setup.md) | 개발 환경 구축 및 의존성 설치 | ⭐ |
| [배포 가이드](development/deployment.md) | Vercel 배포 및 CI/CD 파이프라인 | ⭐⭐⭐ |
| **[OAuth 로그인 시스템](development/login/README.md)** | **Google OAuth 2.0 통합 완벽 가이드** | **⭐⭐⭐** |

### 🔌 **API 통합 (API)**
Google Gemini API 활용 및 에러 처리 전문 가이드:

| 문서 | 설명 | 난이도 |
|------|------|--------|
| [Gemini API 통합](api/gemini-integration.md) | geminiService.ts 상세 분석 및 구현 가이드 | ⭐⭐ |
| [에러 처리 가이드](api/error-handling.md) | API 에러 처리 및 사용자 경험 최적화 | ⭐⭐⭐ |

### 🎨 **UI/UX 디자인 (Design)**
사용자 인터페이스 및 경험 설계 완벽 가이드:

| 문서 | 설명 | 난이도 |
|------|------|--------|
| [디자인 시스템](design/design-system.md) | 색상, 타이포그래피, 브랜딩 가이드 | ⭐ |
| [컴포넌트 라이브러리](design/component-library.md) | React 컴포넌트 설계 및 구현 | ⭐⭐ |
| [Tailwind 설정](design/tailwind-config.md) | CSS 프레임워크 커스터마이징 | ⭐⭐ |
| [사용자 플로우](design/user-flows.md) | 사용자 여정 및 상호작용 패턴 | ⭐ |
| [반응형 디자인](design/responsive-design.md) | 다양한 디바이스 대응 전략 | ⭐⭐ |
| [접근성 가이드](design/accessibility.md) | 웹 접근성 구현 및 WCAG 준수 | ⭐⭐⭐ |

## 🎯 **사용 사례별 가이드**

### 👨‍💻 **새로운 개발자 온보딩**
프로젝트에 처음 참여하는 개발자를 위한 단계별 가이드:
```
1단계: 환경 설정 [environment-setup.md]
2단계: 아키텍처 이해 [architecture.md]
3단계: 첫 기능 개발 [component-library.md]
4단계: 테스트 및 배포 [deployment.md]
```

### 🔧 **기능 개발**
새로운 기능을 개발하거나 기존 기능을 개선할 때:
```
1단계: 디자인 시스템 확인 [design-system.md]
2단계: 컴포넌트 설계 [component-library.md]
3단계: API 통합 [gemini-integration.md]
4단계: 에러 처리 [error-handling.md]
```

### 🎨 **UI/UX 개선**
사용자 인터페이스 및 경험을 개선할 때:
```
1단계: 사용자 플로우 분석 [user-flows.md]
2단계: 컴포넌트 라이브러리 활용 [component-library.md]
3단계: 반응형 최적화 [responsive-design.md]
4단계: 접근성 검증 [accessibility.md]
```

### 🚀 **배포 및 운영**
프로덕션 환경 배포 및 운영 관리:
```
1단계: 배포 가이드 [deployment.md]
2단계: 에러 모니터링 [error-handling.md]
3단계: 성능 최적화 [responsive-design.md]
4단계: 보안 강화 [API 키 관리 섹션]
```

## 🔍 **문제 해결 빠른 참조**

### API 관련 문제
| 문제 | 해결책 문서 | 상세 내용 |
|------|-------------|-----------|
| 429 에러 (할당량 초과) | [error-handling.md](api/error-handling.md) | 할당량 관리 및 대체 방안 |
| 400 에러 (잘못된 요청) | [gemini-integration.md](api/gemini-integration.md) | API 호출 구조 검증 |
| 네트워크 연결 오류 | [error-handling.md](api/error-handling.md) | 네트워크 에러 처리 |

### 개발 환경 문제
| 문제 | 해결책 문서 | 상세 내용 |
|------|-------------|-----------|
| 의존성 설치 실패 | [environment-setup.md](development/environment-setup.md) | Node.js 및 npm 설정 |
| 타입 에러 | [architecture.md](development/architecture.md) | TypeScript 설정 확인 |
| 빌드 실패 | [deployment.md](development/deployment.md) | 빌드 프로세스 트러블슈팅 |

### UI/UX 문제
| 문제 | 해결책 문서 | 상세 내용 |
|------|-------------|-----------|
| 모바일 레이아웃 깨짐 | [responsive-design.md](design/responsive-design.md) | 반응형 디자인 구현 |
| 접근성 문제 | [accessibility.md](design/accessibility.md) | WCAG 준수 가이드 |
| 디자인 일관성 | [design-system.md](design/design-system.md) | 컬러 및 타이포그래피 |

## 📊 **프로젝트 현황**

### 현재 버전: v1.0.0
- **출시일**: 2025-09-22
- **주요 기능**: 21개 비즈니스 카테고리, AI 이미지 생성, 다국어 지원
- **기술 스택**: React 19 (CDN), TypeScript, Vite, Tailwind CSS (CDN), Gemini API

### 다음 마일스톤: v2.0.0 (2025 Q1)
- **[Google OAuth 2.0 인증 시스템](development/login/google-oauth-implementation.md)** - 완전한 구현 가이드 제공
- 사용자별 할당량 관리
- 이미지 생성 히스토리

자세한 로드맵은 **[ROADMAP.md](../ROADMAP.md)**를 참조하세요.

## 📈 **문서 현황**

### 완료된 문서 (21개)
| 카테고리 | 문서 | 버전 | 작성일 | 상태 |
|----------|------|------|--------|------|
| **개발** | 시스템 아키텍처 | v1.0 | 2025-09-22 | ✅ 완료 |
| | 환경 설정 | v1.0 | 2025-09-22 | ✅ 완료 |
| | 배포 가이드 | v1.0 | 2025-09-22 | ✅ 완료 |
| **OAuth** | OAuth 네비게이션 | v1.0 | 2025-09-22 | ✅ 완료 |
| | 구현 전략 | v1.0 | 2025-09-22 | ✅ 완료 |
| | Google Cloud 설정 | v1.0 | 2025-09-22 | ✅ 완료 |
| | 코드 구현 가이드 | v1.0 | 2025-09-22 | ✅ 완료 |
| | 보안 및 토큰 관리 | v1.0 | 2025-09-22 | ✅ 완료 |
| | OAuth 테스트 가이드 | v1.0 | 2025-09-22 | ✅ 완료 |
| | OAuth 배포 가이드 | v1.0 | 2025-09-22 | ✅ 완료 |
| | 문제해결 가이드 | v1.0 | 2025-09-22 | ✅ 완료 |
| **API** | Gemini API 통합 | v1.0 | 2025-09-22 | ✅ 완료 |
| | 에러 처리 가이드 | v1.0 | 2025-09-22 | ✅ 완료 |
| **디자인** | 디자인 시스템 | v1.0 | 2025-09-22 | ✅ 완료 |
| | 컴포넌트 라이브러리 | v1.0 | 2025-09-22 | ✅ 완료 |
| | Tailwind 설정 | v1.0 | 2025-09-22 | ✅ 완료 |
| | 사용자 플로우 | v1.0 | 2025-09-22 | ✅ 완료 |
| | 반응형 디자인 | v1.0 | 2025-09-22 | ✅ 완료 |
| | 접근성 가이드 | v1.0 | 2025-09-22 | ✅ 완료 |
| **프로젝트** | 로드맵 | v1.0 | 2025-09-22 | ✅ 완료 |
| | 변경 이력 | v1.0 | 2025-09-22 | ✅ 완료 |

## 🛠️ **개발 도구 및 명령어**

### 기본 명령어
```bash
# 의존성 설치
npm install

# 개발 서버 시작
npm run dev

# 프로덕션 빌드
npm run build

# 타입 체크
npx tsc --noEmit
```

### 환경 설정
```bash
# .env.local 파일 생성
VITE_GEMINI_API_KEY=your_api_key_here
```

자세한 설정은 **[환경 설정 가이드](development/environment-setup.md)**를 참조하세요.

## 🤝 **기여 가이드**

### 문서 개선 참여
1. **이슈 리포팅**: 문서의 오류나 개선사항 제보
2. **Pull Request**: 직접적인 문서 개선 기여
3. **사용 사례 공유**: 실제 개발 경험 공유

### 코드 기여
1. **[개발 환경 설정](development/environment-setup.md)** 가이드 따라하기
2. **[시스템 아키텍처](development/architecture.md)** 이해하기
3. **[에러 처리](api/error-handling.md)** 규칙 준수하기

## 📞 **지원 및 커뮤니티**

### 기술 지원
- **GitHub Issues**: 버그 리포트 및 기능 요청
- **개발 문서**: 이 문서 센터의 가이드 활용
- **코드 리뷰**: Pull Request를 통한 코드 검토

### 커뮤니티
- **개발자 포럼**: 기술 토론 및 질의응답
- **사용자 피드백**: 실제 사용자 의견 수렴
- **베타 테스트**: 새 기능 사전 테스트 참여

## 🔄 **문서 업데이트 정보**

### 최근 업데이트
- **2025-09-22**: 전체 문서 시스템 재구성 완료
- **2025-09-22**: 13개 핵심 문서 작성 완료
- **2025-09-22**: 메인 네비게이션 허브 구축

### 다음 업데이트 계획
- **보안 가이드 강화**: API 키 관리 best practices
- **성능 최적화**: 측정 가능한 최적화 팁
- **트러블슈팅 확장**: 더 많은 실제 사례

### 문서 버전 관리
각 문서는 독립적으로 버전 관리되며, 코드 변경 시 관련 문서도 함께 업데이트됩니다.

---

**📚 문서 센터 정보**
- **총 문서 수**: 21개 핵심 문서 (OAuth 시스템 8개 추가)
- **마지막 업데이트**: 2025-09-22
- **다음 리뷰**: 2025-01-31
- **관리자**: 개발팀