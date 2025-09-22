# 접근성 가이드

## 📋 **개요**

AI 비즈니스 솔루션의 웹 접근성(Web Accessibility) 구현 가이드입니다. WCAG 2.1 AA 수준을 준수하여 모든 사용자가 동등하게 서비스를 이용할 수 있도록 보장합니다.

## 🎯 **접근성 원칙 (POUR)**

### 1. 인식 가능 (Perceivable)

#### 텍스트 대안 제공
```tsx
// 이미지에 적절한 alt 텍스트 제공
<img
  src="/category-cafe.jpg"
  alt="카페 카테고리 - 따뜻한 커피 한 잔이 있는 아늑한 카페 인테리어"
/>

// 장식용 이미지는 빈 alt 속성
<img src="/decoration.svg" alt="" role="presentation" />

// 복잡한 이미지는 상세 설명 제공
<figure>
  <img
    src="/chart.png"
    alt="2024년 카테고리별 이용률 차트"
    aria-describedby="chart-description"
  />
  <figcaption id="chart-description">
    카페 35%, 패션 28%, 뷰티 20%, 기타 17%로 구성된 원형 차트
  </figcaption>
</figure>
```

#### 색상 및 대비
```css
/* WCAG AA 기준 대비비 4.5:1 이상 */
.text-primary { color: #1e40af; }     /* 파란색 텍스트 */
.bg-primary { background: #ffffff; }   /* 흰색 배경 */
/* 대비비: 7.35:1 (AAA 수준) */

.text-secondary { color: #4b5563; }   /* 회색 텍스트 */
.bg-secondary { background: #f9fafb; } /* 연한 회색 배경 */
/* 대비비: 4.6:1 (AA 수준) */

/* 오류 상태 */
.text-error { color: #dc2626; }       /* 빨간색 텍스트 */
.bg-error { background: #fef2f2; }    /* 연한 빨강 배경 */
/* 대비비: 5.12:1 (AA 수준) */

/* 색상에만 의존하지 않는 정보 전달 */
.status-success::before {
  content: "✓ ";
  color: #059669;
}

.status-error::before {
  content: "⚠ ";
  color: #dc2626;
}
```

### 2. 운용 가능 (Operable)

#### 키보드 네비게이션
```tsx
// 키보드 접근 가능한 카테고리 선택
const CategoryCard = ({ category, isSelected, onClick }) => (
  <button
    className={`
      category-card
      ${isSelected ? 'ring-2 ring-blue-500' : ''}
      focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
      transition-all duration-200
    `}
    onClick={onClick}
    onKeyDown={(e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onClick();
      }
    }}
    aria-pressed={isSelected}
    aria-describedby={`${category.id}-description`}
  >
    <div className="category-icon" aria-hidden="true">
      {category.icon}
    </div>
    <h3>{category.name}</h3>
    <p id={`${category.id}-description`} className="sr-only">
      {category.description}
    </p>
  </button>
);

// 스킵 링크 구현
const SkipLink = () => (
  <a
    href="#main-content"
    className="
      sr-only focus:not-sr-only
      absolute top-4 left-4 z-50
      bg-blue-600 text-white
      px-4 py-2 rounded
      focus:outline-none focus:ring-2 focus:ring-white
    "
  >
    메인 콘텐츠로 바로가기
  </a>
);
```

#### 포커스 관리
```tsx
// 모달 열릴 때 포커스 트랩
const Modal = ({ isOpen, onClose, children }) => {
  const firstFocusableRef = useRef();
  const lastFocusableRef = useRef();

  useEffect(() => {
    if (isOpen) {
      firstFocusableRef.current?.focus();
    }
  }, [isOpen]);

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      onClose();
    }

    if (e.key === 'Tab') {
      if (e.shiftKey) {
        if (document.activeElement === firstFocusableRef.current) {
          e.preventDefault();
          lastFocusableRef.current?.focus();
        }
      } else {
        if (document.activeElement === lastFocusableRef.current) {
          e.preventDefault();
          firstFocusableRef.current?.focus();
        }
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black bg-opacity-50"
      onKeyDown={handleKeyDown}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="modal-content">
        <button
          ref={firstFocusableRef}
          onClick={onClose}
          aria-label="모달 닫기"
        >
          ×
        </button>
        {children}
        <button
          ref={lastFocusableRef}
          onClick={onClose}
        >
          닫기
        </button>
      </div>
    </div>
  );
};
```

### 3. 이해 가능 (Understandable)

#### 폼 레이블 및 오류 메시지
```tsx
// 접근 가능한 폼 필드
const FormField = ({
  id,
  label,
  value,
  onChange,
  error,
  required = false,
  type = "text",
  description
}) => (
  <div className="form-field">
    <label
      htmlFor={id}
      className="block text-sm font-medium text-gray-700"
    >
      {label}
      {required && (
        <span className="text-red-500 ml-1" aria-label="필수 입력">
          *
        </span>
      )}
    </label>

    {description && (
      <p id={`${id}-description`} className="text-sm text-gray-500 mt-1">
        {description}
      </p>
    )}

    <input
      id={id}
      type={type}
      value={value}
      onChange={onChange}
      required={required}
      aria-describedby={`
        ${description ? `${id}-description` : ''}
        ${error ? `${id}-error` : ''}
      `.trim()}
      aria-invalid={error ? 'true' : 'false'}
      className={`
        mt-1 block w-full rounded-md border
        ${error ? 'border-red-500' : 'border-gray-300'}
        focus:outline-none focus:ring-2 focus:ring-blue-500
      `}
    />

    {error && (
      <p
        id={`${id}-error`}
        className="text-red-600 text-sm mt-1"
        role="alert"
      >
        {error}
      </p>
    )}
  </div>
);

// 파일 업로드 접근성
const FileUpload = ({ onFileSelect, accept, multiple = false }) => {
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef();

  return (
    <div
      className={`
        border-2 border-dashed rounded-lg p-6
        ${dragOver ? 'border-blue-500 bg-blue-50' : 'border-gray-300'}
        transition-colors
      `}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        const files = Array.from(e.dataTransfer.files);
        onFileSelect(files);
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={(e) => onFileSelect(Array.from(e.target.files))}
        className="sr-only"
        id="file-upload"
      />

      <label
        htmlFor="file-upload"
        className="cursor-pointer block text-center"
      >
        <div className="text-4xl mb-4" aria-hidden="true">📁</div>
        <div className="text-lg font-medium text-gray-900">
          파일을 선택하거나 여기로 드래그하세요
        </div>
        <div className="text-sm text-gray-500 mt-2">
          {accept} 형식, 최대 10MB
        </div>
      </label>
    </div>
  );
};
```

### 4. 견고함 (Robust)

#### 시맨틱 HTML 및 ARIA
```tsx
// 의미론적 HTML 구조
const App = () => (
  <div className="min-h-screen bg-gray-50">
    <SkipLink />

    <header role="banner">
      <nav role="navigation" aria-label="메인 네비게이션">
        <h1>AI 비즈니스 솔루션</h1>
        {/* 네비게이션 메뉴 */}
      </nav>
    </header>

    <main id="main-content" role="main">
      <section aria-labelledby="category-section-title">
        <h2 id="category-section-title">카테고리 선택</h2>
        {/* 카테고리 선택 컨텐츠 */}
      </section>

      <section aria-labelledby="generator-section-title">
        <h2 id="generator-section-title">이미지 생성</h2>
        {/* 이미지 생성 폼 */}
      </section>
    </main>

    <footer role="contentinfo">
      {/* 푸터 콘텐츠 */}
    </footer>
  </div>
);

// 동적 콘텐츠 상태 표시
const LoadingIndicator = ({ progress, status }) => (
  <div
    role="status"
    aria-live="polite"
    aria-label={`이미지 생성 진행률 ${progress}%`}
  >
    <div className="progress-bar" aria-hidden="true">
      <div
        className="progress-fill"
        style={{ width: `${progress}%` }}
      />
    </div>
    <p className="sr-only">
      {status} - {progress}% 완료
    </p>
  </div>
);

// 에러 메시지 알림
const ErrorMessage = ({ message, onRetry }) => (
  <div
    role="alert"
    className="bg-red-50 border border-red-200 rounded-md p-4"
  >
    <div className="flex items-start">
      <div className="text-red-400" aria-hidden="true">⚠</div>
      <div className="ml-3 flex-1">
        <h3 className="text-red-800 font-medium">
          오류가 발생했습니다
        </h3>
        <p className="text-red-700 mt-1">
          {message}
        </p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="mt-3 text-sm bg-red-100 text-red-800 px-3 py-1 rounded"
          >
            다시 시도
          </button>
        )}
      </div>
    </div>
  </div>
);
```

## 🛠️ **실용적 구현 가이드**

### 1. 스크린 리더 지원

#### 보조 텍스트 클래스
```css
/* 스크린 리더 전용 텍스트 */
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

/* 포커스 시 보이는 텍스트 */
.sr-only.focus:focus {
  position: static;
  width: auto;
  height: auto;
  padding: inherit;
  margin: inherit;
  overflow: visible;
  clip: auto;
  white-space: normal;
}
```

#### 동적 콘텐츠 알림
```tsx
// 라이브 영역을 통한 동적 업데이트
const LiveRegion = () => {
  const [announcement, setAnnouncement] = useState('');

  const announce = (message) => {
    setAnnouncement(message);
    setTimeout(() => setAnnouncement(''), 1000);
  };

  return (
    <div
      aria-live="assertive"
      aria-atomic="true"
      className="sr-only"
    >
      {announcement}
    </div>
  );
};

// 이미지 생성 완료 시 알림
const handleGenerationComplete = (images) => {
  announce(`${images.length}개의 이미지가 성공적으로 생성되었습니다.`);
  setGeneratedImages(images);
};
```

### 2. 키보드 단축키

```tsx
// 키보드 단축키 구현
const useKeyboardShortcuts = () => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Alt + 1: 카테고리 선택으로 이동
      if (e.altKey && e.key === '1') {
        e.preventDefault();
        document.getElementById('category-section')?.focus();
      }

      // Alt + 2: 이미지 업로드로 이동
      if (e.altKey && e.key === '2') {
        e.preventDefault();
        document.getElementById('upload-section')?.focus();
      }

      // Alt + 3: 결과 섹션으로 이동
      if (e.altKey && e.key === '3') {
        e.preventDefault();
        document.getElementById('results-section')?.focus();
      }

      // Esc: 모달 닫기
      if (e.key === 'Escape') {
        const openModal = document.querySelector('[role="dialog"]');
        if (openModal) {
          const closeButton = openModal.querySelector('[aria-label*="닫기"]');
          closeButton?.click();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);
};

// 키보드 단축키 도움말
const KeyboardHelp = ({ isOpen, onClose }) => (
  <Modal isOpen={isOpen} onClose={onClose}>
    <div className="p-6">
      <h2 id="keyboard-help-title" className="text-xl font-bold mb-4">
        키보드 단축키
      </h2>
      <dl className="space-y-2">
        <div>
          <dt className="font-medium">Alt + 1</dt>
          <dd className="text-gray-600">카테고리 선택으로 이동</dd>
        </div>
        <div>
          <dt className="font-medium">Alt + 2</dt>
          <dd className="text-gray-600">이미지 업로드로 이동</dd>
        </div>
        <div>
          <dt className="font-medium">Alt + 3</dt>
          <dd className="text-gray-600">결과 섹션으로 이동</dd>
        </div>
        <div>
          <dt className="font-medium">Esc</dt>
          <dd className="text-gray-600">모달 창 닫기</dd>
        </div>
        <div>
          <dt className="font-medium">Tab / Shift + Tab</dt>
          <dd className="text-gray-600">포커스 이동</dd>
        </div>
        <div>
          <dt className="font-medium">Enter / Space</dt>
          <dd className="text-gray-600">버튼 활성화</dd>
        </div>
      </dl>
    </div>
  </Modal>
);
```

### 3. 모바일 접근성

```tsx
// 터치 접근성 최적화
const TouchOptimizedButton = ({ children, onClick, disabled = false }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`
      min-h-[44px] min-w-[44px]  // 최소 터치 타겟 크기
      px-4 py-2
      text-base                  // 충분한 텍스트 크기
      font-medium
      rounded-lg
      transition-all duration-200
      ${disabled
        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
        : 'bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800'
      }
      focus:outline-none
      focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
      active:scale-95            // 터치 피드백
    `}
    aria-disabled={disabled}
  >
    {children}
  </button>
);

// 모바일 네비게이션 접근성
const MobileMenu = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      // 첫 번째 메뉴 항목에 포커스
      setTimeout(() => {
        document.getElementById('mobile-menu-first-item')?.focus();
      }, 100);
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  return (
    <div
      className={`
        fixed inset-0 z-50
        transform transition-transform duration-300
        ${isOpen ? 'translate-x-0' : 'translate-x-full'}
      `}
      role="dialog"
      aria-modal="true"
      aria-labelledby="mobile-menu-title"
    >
      <div className="bg-white h-full w-full p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 id="mobile-menu-title" className="text-xl font-bold">
            메뉴
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-600"
            aria-label="메뉴 닫기"
          >
            ×
          </button>
        </div>

        <nav>
          <ul className="space-y-4">
            <li>
              <a
                id="mobile-menu-first-item"
                href="#home"
                className="block py-3 text-lg"
              >
                홈
              </a>
            </li>
            {/* 기타 메뉴 항목들 */}
          </ul>
        </nav>
      </div>
    </div>
  );
};
```

## 🧪 **접근성 테스트**

### 1. 자동화된 테스트

```bash
# axe-core를 사용한 접근성 테스트
npm install --save-dev @axe-core/react jest-axe

# 테스트 실행
npm test -- --testNamePattern="accessibility"
```

```javascript
// 접근성 테스트 예시
import { render } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import CategorySelector from '../components/CategorySelector';

expect.extend(toHaveNoViolations);

test('CategorySelector should be accessible', async () => {
  const { container } = render(<CategorySelector categories={mockCategories} />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});

test('Form fields should have proper labels', () => {
  const { getByLabelText } = render(<ImageGenerator />);

  expect(getByLabelText('제품명')).toBeInTheDocument();
  expect(getByLabelText('브랜드명')).toBeInTheDocument();
  expect(getByLabelText('이미지 업로드')).toBeInTheDocument();
});
```

### 2. 수동 테스트 체크리스트

```markdown
## 접근성 수동 테스트 체크리스트

### 키보드 네비게이션
- [ ] Tab키로 모든 상호작용 요소에 접근 가능
- [ ] 포커스 순서가 논리적
- [ ] 포커스가 시각적으로 명확히 표시됨
- [ ] 키보드 트랩이 없음

### 스크린 리더
- [ ] 모든 이미지에 적절한 alt 텍스트
- [ ] 헤딩 구조가 논리적 (h1 → h2 → h3)
- [ ] 폼 레이블이 올바르게 연결됨
- [ ] 동적 콘텐츠 변경이 알림됨

### 색상 및 대비
- [ ] 텍스트 대비비 4.5:1 이상
- [ ] 정보가 색상에만 의존하지 않음
- [ ] 링크가 색상 외에도 구분 가능

### 모바일 접근성
- [ ] 터치 타겟 44px 이상
- [ ] 가로 스크롤 없음
- [ ] 확대 시 콘텐츠가 깨지지 않음
```

### 3. 접근성 도구 및 확장

```javascript
// React 개발 시 접근성 린팅
// .eslintrc.js
module.exports = {
  extends: [
    'plugin:jsx-a11y/recommended'
  ],
  plugins: ['jsx-a11y'],
  rules: {
    'jsx-a11y/alt-text': 'error',
    'jsx-a11y/anchor-has-content': 'error',
    'jsx-a11y/aria-props': 'error',
    'jsx-a11y/aria-proptypes': 'error',
    'jsx-a11y/aria-unsupported-elements': 'error',
    'jsx-a11y/click-events-have-key-events': 'error',
    'jsx-a11y/heading-has-content': 'error',
    'jsx-a11y/label-has-associated-control': 'error'
  }
};
```

## 📊 **접근성 모니터링**

### 1. 접근성 메트릭 추적

```typescript
// 접근성 사용 패턴 분석
const trackAccessibilityUsage = () => {
  // 키보드 네비게이션 사용률
  const keyboardUsage = trackKeyboardNavigation();

  // 스크린 리더 사용 감지
  const screenReaderUsage = detectScreenReader();

  // 고대비 모드 사용
  const highContrastUsage = window.matchMedia('(prefers-contrast: high)').matches;

  // 움직임 감소 선호
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return {
    keyboardUsage,
    screenReaderUsage,
    highContrastUsage,
    reducedMotion
  };
};

// 사용자 선호도 적용
const applyUserPreferences = () => {
  // 움직임 감소 선호 시 애니메이션 비활성화
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.style.setProperty('--animation-duration', '0.01ms');
  }

  // 고대비 선호 시 추가 스타일 적용
  if (window.matchMedia('(prefers-contrast: high)').matches) {
    document.body.classList.add('high-contrast');
  }
};
```

### 2. 접근성 리포팅

```typescript
// 접근성 오류 추적 및 리포팅
const AccessibilityMonitor = {
  init() {
    // 주기적으로 접근성 검사 실행
    setInterval(this.runAccessibilityCheck, 30000);

    // 사용자 상호작용 시 검사
    document.addEventListener('click', this.checkClickTarget);
    document.addEventListener('keydown', this.checkKeyboardAccess);
  },

  runAccessibilityCheck() {
    axe.run().then(results => {
      if (results.violations.length > 0) {
        console.warn('접근성 문제 발견:', results.violations);
        // 개발 환경에서만 경고 표시
        if (process.env.NODE_ENV === 'development') {
          this.displayAccessibilityWarnings(results.violations);
        }
      }
    });
  },

  checkClickTarget(event) {
    const target = event.target;
    const rect = target.getBoundingClientRect();

    // 터치 타겟 크기 검사
    if (rect.width < 44 || rect.height < 44) {
      console.warn('터치 타겟 크기 부족:', target, `${rect.width}x${rect.height}`);
    }
  },

  displayAccessibilityWarnings(violations) {
    // 개발자 도구에 접근성 문제 표시
    violations.forEach(violation => {
      console.group(`🔴 ${violation.impact} - ${violation.help}`);
      console.log('설명:', violation.description);
      console.log('도움말:', violation.helpUrl);
      violation.nodes.forEach(node => {
        console.log('문제 요소:', node.target);
        console.log('HTML:', node.html);
      });
      console.groupEnd();
    });
  }
};
```

## 📚 **관련 문서**

### 디자인 시스템
- [디자인 시스템](design-system.md) - 색상 대비 및 스타일 가이드
- [컴포넌트 라이브러리](component-library.md) - 접근 가능한 컴포넌트 구현
- [반응형 디자인](responsive-design.md) - 모바일 접근성 최적화

### 개발 가이드
- [시스템 아키텍처](../development/architecture.md) - 기술적 구현 세부사항
- [환경 설정](../development/environment-setup.md) - 접근성 도구 설정

### 외부 리소스
- [WCAG 2.1 가이드라인](https://www.w3.org/WAI/WCAG21/quickref/)
- [ARIA 작성 관행](https://www.w3.org/WAI/ARIA/apg/)
- [WebAIM 대비 검사기](https://webaim.org/resources/contrastchecker/)

---

**♿ 접근성 가이드 정보**
- **작성일**: 2025-09-22
- **준수 기준**: WCAG 2.1 AA
- **주요 원칙**: POUR (인식가능, 운용가능, 이해가능, 견고함)
- **테스트 도구**: axe-core, ESLint jsx-a11y
- **문서 버전**: v1.0