# 디자인 시스템

## 📋 **개요**

AI 비즈니스 솔루션의 디자인 시스템은 일관성 있고 직관적인 사용자 경험을 제공하기 위한 체계적인 디자인 가이드라인입니다. 현재 Tailwind CSS를 기반으로 구축되어 있으며, 향후 개선 및 확장을 위한 기반을 제공합니다.

## 🎨 **브랜드 아이덴티티**

### 브랜드 컨셉
```
주요 가치: 전문성, 접근성, 혁신성
타겟 사용자: 한국의 자영업자 및 소상공인
사용 맥락: 비즈니스 이미지 생성 및 마케팅 자료 제작

디자인 철학:
- 간결함 (Simplicity): 복잡하지 않은 직관적 인터페이스
- 신뢰성 (Reliability): 안정적이고 전문적인 느낌
- 효율성 (Efficiency): 빠르고 쉬운 작업 흐름
```

### 비주얼 스타일
```
스타일: 모던 미니멀
특징: 깔끔한 라인, 충분한 여백, 명확한 계층구조
영감: 현대적인 SaaS 제품, 생산성 도구
```

## 🌈 **색상 시스템**

### 주요 색상 팔레트
```css
/* Primary Colors - 메인 브랜드 색상 */
--primary-50: #eff6ff;    /* 가장 밝은 파란색 */
--primary-100: #dbeafe;   /* 매우 밝은 파란색 */
--primary-500: #3b82f6;   /* 메인 파란색 */
--primary-600: #2563eb;   /* 진한 파란색 */
--primary-700: #1d4ed8;   /* 매우 진한 파란색 */

/* Neutral Colors - 텍스트 및 배경 */
--gray-50: #f9fafb;       /* 배경색 */
--gray-100: #f3f4f6;      /* 연한 배경 */
--gray-200: #e5e7eb;      /* 경계선 */
--gray-400: #9ca3af;      /* 보조 텍스트 */
--gray-600: #4b5563;      /* 일반 텍스트 */
--gray-900: #111827;      /* 제목 텍스트 */

/* Semantic Colors - 상태 표시 */
--success: #10b981;       /* 성공 (초록색) */
--warning: #f59e0b;       /* 경고 (주황색) */
--error: #ef4444;         /* 오류 (빨간색) */
--info: #3b82f6;          /* 정보 (파란색) */
```

### Tailwind CSS 매핑
```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
        gray: {
          50: '#f9fafb',
          100: '#f3f4f6',
          200: '#e5e7eb',
          400: '#9ca3af',
          600: '#4b5563',
          900: '#111827',
        }
      }
    }
  }
}
```

### 색상 사용 가이드라인
```typescript
// 사용 예시
Primary Blue (#3b82f6):
- 주요 액션 버튼 (이미지 생성, 카테고리 선택)
- 링크 및 상호작용 요소
- 진행률 표시

Gray Scale:
- gray-900: 제목 (h1, h2)
- gray-600: 본문 텍스트
- gray-400: 보조 텍스트, 플레이스홀더
- gray-200: 경계선, 구분선
- gray-50: 배경색

Semantic Colors:
- Success: 성공 메시지, 완료 상태
- Warning: 주의 사항, 할당량 경고
- Error: 오류 메시지, 실패 상태
```

## 📝 **타이포그래피**

### 폰트 스택
```css
/* 현재 사용 중인 폰트 */
font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto',
             'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans',
             'Helvetica Neue', sans-serif;

/* 한국어 폰트 고려사항 */
font-family: 'Pretendard', -apple-system, BlinkMacSystemFont,
             'Segoe UI', 'Malgun Gothic', '맑은 고딕', sans-serif;
```

### 폰트 크기 체계
```css
/* Tailwind CSS 기반 타이포그래피 스케일 */
--text-xs: 0.75rem;     /* 12px - 작은 라벨 */
--text-sm: 0.875rem;    /* 14px - 보조 텍스트 */
--text-base: 1rem;      /* 16px - 기본 텍스트 */
--text-lg: 1.125rem;    /* 18px - 강조 텍스트 */
--text-xl: 1.25rem;     /* 20px - 소제목 */
--text-2xl: 1.5rem;     /* 24px - 제목 */
--text-3xl: 1.875rem;   /* 30px - 대제목 */
--text-4xl: 2.25rem;    /* 36px - 페이지 제목 */
```

### 사용 가이드라인
```typescript
// 텍스트 계층구조
H1 (페이지 제목): text-4xl font-bold text-gray-900
H2 (섹션 제목): text-2xl font-semibold text-gray-900
H3 (하위 제목): text-xl font-medium text-gray-800
Body (본문): text-base text-gray-600
Small (보조): text-sm text-gray-400
Caption (캡션): text-xs text-gray-400

// 실제 사용 예시
<h1 className="text-4xl font-bold text-gray-900 mb-6">
  AI 비즈니스 솔루션
</h1>

<p className="text-base text-gray-600 leading-relaxed">
  업로드한 사진을 전문적인 비즈니스 이미지로 변환합니다.
</p>
```

### 행간 및 자간
```css
/* 권장 행간 */
--leading-tight: 1.25;    /* 제목용 */
--leading-normal: 1.5;    /* 본문용 */
--leading-relaxed: 1.625; /* 읽기 편한 본문 */

/* 자간 (Letter Spacing) */
--tracking-tight: -0.025em;  /* 큰 제목 */
--tracking-normal: 0em;      /* 기본값 */
--tracking-wide: 0.025em;    /* 작은 텍스트 */
```

## 📏 **간격 및 레이아웃**

### 간격 시스템 (Spacing)
```css
/* Tailwind CSS 간격 단위 (4px 기반) */
--space-1: 0.25rem;   /* 4px */
--space-2: 0.5rem;    /* 8px */
--space-3: 0.75rem;   /* 12px */
--space-4: 1rem;      /* 16px */
--space-6: 1.5rem;    /* 24px */
--space-8: 2rem;      /* 32px */
--space-12: 3rem;     /* 48px */
--space-16: 4rem;     /* 64px */
--space-20: 5rem;     /* 80px */
```

### 사용 가이드라인
```typescript
// 컴포넌트 간 간격
Large Gap (섹션 간): space-16 (64px)
Medium Gap (카드 간): space-8 (32px)
Small Gap (요소 간): space-4 (16px)
Tight Gap (관련 요소): space-2 (8px)

// 내부 패딩
Card Padding: p-6 (24px)
Button Padding: px-4 py-2 (16px, 8px)
Input Padding: px-3 py-2 (12px, 8px)

// 실제 사용 예시
<div className="space-y-8">  {/* 세로 간격 32px */}
  <div className="p-6 bg-white rounded-lg shadow"> {/* 내부 패딩 24px */}
    <h2 className="mb-4">제목</h2> {/* 하단 마진 16px */}
    <p className="text-gray-600">내용</p>
  </div>
</div>
```

### 그리드 시스템
```css
/* 반응형 그리드 */
.grid-responsive {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 2rem; /* 32px */
}

/* 카테고리 선택 그리드 */
.category-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1.5rem; /* 24px */
}
```

## 🎯 **상호작용 및 상태**

### 버튼 상태
```css
/* Primary Button States */
.btn-primary {
  /* Default */
  background: #3b82f6;
  color: white;

  /* Hover */
  &:hover { background: #2563eb; }

  /* Active */
  &:active { background: #1d4ed8; }

  /* Disabled */
  &:disabled {
    background: #9ca3af;
    cursor: not-allowed;
  }

  /* Focus */
  &:focus {
    outline: 2px solid #3b82f6;
    outline-offset: 2px;
  }
}

/* Secondary Button States */
.btn-secondary {
  background: white;
  color: #374151;
  border: 1px solid #d1d5db;

  &:hover { background: #f9fafb; }
  &:active { background: #f3f4f6; }
}
```

### 입력 필드 상태
```css
/* Input Field States */
.input-field {
  /* Default */
  border: 1px solid #d1d5db;
  background: white;

  /* Focus */
  &:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }

  /* Error */
  &.error {
    border-color: #ef4444;
    box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
  }

  /* Success */
  &.success {
    border-color: #10b981;
    box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
  }
}
```

### 카드 및 컨테이너
```css
/* Card Styles */
.card {
  background: white;
  border-radius: 0.5rem; /* 8px */
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);

  /* Hover Effect */
  &:hover {
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    transform: translateY(-1px);
  }
}

/* Category Card */
.category-card {
  border: 2px solid transparent;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: #3b82f6;
    box-shadow: 0 4px 6px rgba(59, 130, 246, 0.1);
  }

  &.selected {
    border-color: #3b82f6;
    background: #eff6ff;
  }
}
```

## 📱 **반응형 디자인 원칙**

### 브레이크포인트
```css
/* Tailwind CSS 브레이크포인트 */
sm: 640px    /* 작은 태블릿 */
md: 768px    /* 태블릿 */
lg: 1024px   /* 작은 데스크톱 */
xl: 1280px   /* 데스크톱 */
2xl: 1536px  /* 큰 데스크톱 */
```

### 반응형 간격
```typescript
// 모바일 우선 반응형 클래스 사용
<div className="px-4 md:px-6 lg:px-8">
  {/* 모바일: 16px, 태블릿: 24px, 데스크톱: 32px */}
</div>

<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
  {/* 모바일: 1열, 태블릿: 2열, 데스크톱: 3열 */}
</div>
```

### 모바일 최적화
```css
/* 터치 타겟 크기 */
.touch-target {
  min-height: 44px; /* iOS 권장 최소 크기 */
  min-width: 44px;
}

/* 스크롤 영역 */
.scroll-area {
  -webkit-overflow-scrolling: touch; /* iOS 부드러운 스크롤 */
  overscroll-behavior: contain;
}

/* 모바일 전용 숨김/표시 */
.mobile-only { display: block; }
.desktop-only { display: none; }

@media (min-width: 768px) {
  .mobile-only { display: none; }
  .desktop-only { display: block; }
}
```

## 🎭 **애니메이션 및 전환**

### 전환 효과
```css
/* 기본 전환 */
.transition-base {
  transition-property: color, background-color, border-color, transform, box-shadow;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 150ms;
}

/* 호버 전환 */
.transition-hover {
  transition: all 0.2s ease;
}

/* 페이드 인/아웃 */
.fade-enter {
  opacity: 0;
  transform: translateY(10px);
}

.fade-enter-active {
  opacity: 1;
  transform: translateY(0);
  transition: opacity 300ms ease, transform 300ms ease;
}
```

### 로딩 애니메이션
```css
/* 스피너 애니메이션 */
@keyframes spin {
  to { transform: rotate(360deg); }
}

.spinner {
  animation: spin 1s linear infinite;
}

/* 진행률 바 */
.progress-bar {
  transition: width 0.3s ease;
  background: linear-gradient(90deg, #3b82f6, #1d4ed8);
}

/* 펄스 효과 (로딩 상태) */
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
```

## 🔧 **구현 가이드라인**

### CSS 클래스 네이밍
```css
/* BEM 방법론 기반 */
.component-name { }           /* 블록 */
.component-name__element { }  /* 요소 */
.component-name--modifier { } /* 수정자 */

/* 예시 */
.category-card { }
.category-card__title { }
.category-card__description { }
.category-card--selected { }
.category-card--disabled { }
```

### Tailwind CSS 커스터마이징
```javascript
// tailwind.config.js 확장
module.exports = {
  theme: {
    extend: {
      // 커스텀 애니메이션
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },

      // 커스텀 키프레임
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },

      // 커스텀 그림자
      boxShadow: {
        'custom': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
      }
    }
  }
}
```

## 📚 **참고 자료**

### 디자인 시스템 참조
- [Tailwind CSS 공식 문서](https://tailwindcss.com/)
- [Material Design 3](https://m3.material.io/)
- [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/)

### 관련 프로젝트 문서
- [컴포넌트 라이브러리](component-library.md) - 재사용 가능한 컴포넌트
- [반응형 디자인 가이드](responsive-design.md) - 디바이스별 최적화
- [접근성 가이드](accessibility.md) - 웹 접근성 준수

---

**🎨 디자인 시스템 정보**
- **작성일**: 2025-09-22
- **기반 프레임워크**: Tailwind CSS
- **디자인 철학**: 모던 미니멀
- **문서 버전**: v1.0