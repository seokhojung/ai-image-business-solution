# 반응형 디자인 가이드

## 📋 **개요**

AI 비즈니스 솔루션의 반응형 디자인 원칙과 구현 가이드입니다. 다양한 디바이스와 화면 크기에서 최적의 사용자 경험을 제공하기 위한 Tailwind CSS 기반 반응형 시스템을 정의합니다.

## 📐 **브레이크포인트 시스템**

### 1. Tailwind CSS 기본 브레이크포인트

```css
/* 기본 브레이크포인트 */
sm: 640px   /* 태블릿 세로 */
md: 768px   /* 태블릿 가로 */
lg: 1024px  /* 노트북 */
xl: 1280px  /* 데스크톱 */
2xl: 1536px /* 대형 데스크톱 */
```

### 2. 커스텀 브레이크포인트 확장

```javascript
// tailwind.config.js
module.exports = {
  theme: {
    screens: {
      'xs': '475px',     // 대형 모바일
      'sm': '640px',     // 태블릿 세로
      'md': '768px',     // 태블릿 가로
      'lg': '1024px',    // 노트북
      'xl': '1280px',    // 데스크톱
      '2xl': '1536px',   // 대형 데스크톱
      '3xl': '1920px',   // 4K 디스플레이
    }
  }
}
```

### 3. 디바이스별 타겟 해상도

```typescript
디바이스 카테고리별 최적화:
├─ 모바일 (< 640px)
│  ├─ iPhone SE: 375×667
│  ├─ iPhone 13: 390×844
│  └─ Galaxy S21: 360×800
├─ 태블릿 (640px ~ 1024px)
│  ├─ iPad: 768×1024
│  ├─ iPad Pro: 834×1194
│  └─ Surface Pro: 912×1368
└─ 데스크톱 (> 1024px)
   ├─ 노트북: 1366×768
   ├─ 모니터: 1920×1080
   └─ 4K: 3840×2160
```

## 📱 **모바일 퍼스트 디자인**

### 1. 모바일 우선 접근법

```tsx
// 기본값은 모바일, 큰 화면으로 확장
<div className="
  w-full px-4           // 모바일: 전체 너비, 좌우 패딩
  sm:px-6              // 태블릿: 패딩 증가
  lg:px-8              // 데스크톱: 더 큰 패딩
  xl:max-w-7xl xl:mx-auto  // 대형 화면: 최대 너비 제한
">
```

### 2. 터치 친화적 인터페이스

```css
/* 터치 타겟 최소 크기 */
.touch-target {
  min-height: 44px;  /* iOS 권장 최소 크기 */
  min-width: 44px;
  padding: 12px;     /* 충분한 패딩 */
}

/* 터치 상호작용 최적화 */
.touch-interactive {
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
  user-select: none;
}
```

### 3. 모바일 네비게이션 패턴

```tsx
// 햄버거 메뉴 구현
const MobileNavigation = () => (
  <div className="
    block lg:hidden     // 모바일에서만 표시
    fixed inset-0 z-50  // 전체 화면 오버레이
    bg-black bg-opacity-50
  ">
    <div className="
      absolute right-0 top-0
      h-full w-64        // 고정 너비 사이드바
      bg-white shadow-xl
      transform transition-transform
      translate-x-0      // 슬라이드 인 상태
    ">
      {/* 네비게이션 메뉴 내용 */}
    </div>
  </div>
);
```

## 🖥️ **레이아웃 시스템**

### 1. 그리드 시스템

```tsx
// 반응형 그리드 레이아웃
<div className="
  grid gap-4
  grid-cols-1          // 모바일: 1열
  sm:grid-cols-2       // 태블릿: 2열
  lg:grid-cols-3       // 데스크톱: 3열
  xl:grid-cols-4       // 대형 화면: 4열
">
  {categories.map(category => (
    <CategoryCard key={category.id} {...category} />
  ))}
</div>
```

### 2. 플렉스박스 활용

```tsx
// 카테고리 선택 카드
<div className="
  flex flex-col        // 모바일: 세로 배치
  sm:flex-row         // 태블릿: 가로 배치
  items-start         // 시작점 정렬
  sm:items-center     // 태블릿: 중앙 정렬
  gap-4 sm:gap-6      // 반응형 간격
">
```

### 3. 컨테이너 시스템

```tsx
// 메인 컨테이너 레이아웃
<div className="
  container mx-auto    // 중앙 정렬 컨테이너
  px-4 sm:px-6 lg:px-8 // 반응형 패딩
  max-w-none          // 기본: 제한 없음
  sm:max-w-2xl        // 태블릿: 중간 크기
  lg:max-w-4xl        // 데스크톱: 큰 크기
  xl:max-w-6xl        // 대형: 최대 크기
">
```

## 🎨 **컴포넌트별 반응형 구현**

### 1. 카테고리 선택기

```tsx
const CategorySelector = () => (
  <div className="
    grid gap-3           // 기본 간격
    sm:gap-4            // 태블릿: 더 큰 간격
    lg:gap-6            // 데스크톱: 최대 간격
    grid-cols-1         // 모바일: 1열
    xs:grid-cols-2      // 대형 모바일: 2열
    sm:grid-cols-3      // 태블릿: 3열
    lg:grid-cols-4      // 데스크톱: 4열
    xl:grid-cols-5      // 대형: 5열
  ">
    {categories.map(category => (
      <div
        key={category.id}
        className="
          aspect-square      // 정사각형 비율
          sm:aspect-[4/3]   // 태블릿: 4:3 비율
          lg:aspect-square  // 데스크톱: 다시 정사각형
          p-4 sm:p-6        // 반응형 패딩
          text-sm sm:text-base lg:text-lg  // 반응형 텍스트
        "
      >
        {category.name}
      </div>
    ))}
  </div>
);
```

### 2. 이미지 업로드 영역

```tsx
const ImageUploadArea = () => (
  <div className="
    border-2 border-dashed border-gray-300
    rounded-lg
    p-6 sm:p-8 lg:p-12   // 반응형 패딩
    text-center
    min-h-[200px]        // 최소 높이
    sm:min-h-[250px]     // 태블릿: 더 큰 높이
    lg:min-h-[300px]     // 데스크톱: 최대 높이
    flex flex-col
    items-center justify-center
    gap-4 sm:gap-6       // 반응형 간격
  ">
    <div className="
      text-4xl sm:text-5xl lg:text-6xl  // 반응형 아이콘 크기
      text-gray-400
    ">
      📁
    </div>
    <div className="
      text-sm sm:text-base lg:text-lg   // 반응형 텍스트
      text-gray-600
      max-w-xs sm:max-w-sm lg:max-w-md  // 반응형 최대 너비
    ">
      이미지를 드래그하거나 클릭하여 업로드하세요
    </div>
  </div>
);
```

### 3. 폼 필드 레이아웃

```tsx
const FormField = ({ label, children, type = "default" }) => (
  <div className="
    space-y-2           // 기본 수직 간격
    sm:space-y-3        // 태블릿: 더 큰 간격
  ">
    <label className="
      block
      text-sm sm:text-base  // 반응형 레이블 크기
      font-medium
      text-gray-700
    ">
      {label}
    </label>
    <div className={`
      ${type === 'file' ? 'block' : 'block'}
      ${type === 'file' ? 'sm:flex sm:items-center sm:gap-4' : ''}
    `}>
      {children}
    </div>
  </div>
);
```

### 4. 결과 이미지 갤러리

```tsx
const ImageGallery = ({ images }) => (
  <div className="
    grid gap-4 sm:gap-6     // 반응형 간격
    grid-cols-1             // 모바일: 1열
    sm:grid-cols-2          // 태블릿: 2열
    lg:grid-cols-3          // 데스크톱: 3열
    xl:grid-cols-4          // 대형: 4열
  ">
    {images.map((image, index) => (
      <div
        key={index}
        className="
          relative
          aspect-square        // 정사각형 비율
          overflow-hidden
          rounded-lg
          shadow-md
          hover:shadow-lg      // 호버 효과
          transition-shadow
          cursor-pointer
        "
      >
        <img
          src={image.url}
          alt={`생성된 이미지 ${index + 1}`}
          className="
            w-full h-full
            object-cover
            transition-transform
            hover:scale-105     // 호버 시 확대
          "
        />
      </div>
    ))}
  </div>
);
```

## 📐 **타이포그래피 반응형 시스템**

### 1. 반응형 텍스트 크기

```css
/* Tailwind CSS 반응형 텍스트 클래스 */
.responsive-heading {
  @apply text-2xl sm:text-3xl lg:text-4xl xl:text-5xl;
}

.responsive-subheading {
  @apply text-lg sm:text-xl lg:text-2xl;
}

.responsive-body {
  @apply text-sm sm:text-base lg:text-lg;
}

.responsive-caption {
  @apply text-xs sm:text-sm;
}
```

### 2. 줄 간격 및 여백

```tsx
// 반응형 타이포그래피 컴포넌트
const ResponsiveText = ({ variant, children, className = "" }) => {
  const variants = {
    h1: "text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold leading-tight",
    h2: "text-xl sm:text-2xl lg:text-3xl font-semibold leading-tight",
    h3: "text-lg sm:text-xl lg:text-2xl font-medium leading-snug",
    body: "text-sm sm:text-base lg:text-lg leading-relaxed",
    caption: "text-xs sm:text-sm text-gray-600 leading-normal"
  };

  return (
    <div className={`${variants[variant]} ${className}`}>
      {children}
    </div>
  );
};
```

## 🖼️ **이미지 및 미디어 반응형**

### 1. 반응형 이미지

```tsx
// 반응형 이미지 컴포넌트
const ResponsiveImage = ({ src, alt, aspectRatio = "square" }) => {
  const aspectClasses = {
    square: "aspect-square",
    video: "aspect-video",
    photo: "aspect-[4/3]",
    wide: "aspect-[16/9]"
  };

  return (
    <div className={`
      ${aspectClasses[aspectRatio]}
      w-full
      overflow-hidden
      rounded-lg
    `}>
      <img
        src={src}
        alt={alt}
        className="
          w-full h-full
          object-cover
          transition-transform
          hover:scale-105
        "
        loading="lazy"
      />
    </div>
  );
};
```

### 2. 반응형 비디오

```tsx
// 반응형 비디오 임베드
<div className="
  relative
  aspect-video         // 16:9 비율
  w-full
  max-w-2xl           // 최대 너비 제한
  mx-auto             // 중앙 정렬
">
  <iframe
    className="absolute inset-0 w-full h-full"
    src="video-url"
    title="설명 비디오"
    allowFullScreen
  />
</div>
```

## 📏 **간격 및 패딩 시스템**

### 1. 반응형 간격

```css
/* 컴포넌트 간 간격 */
.section-spacing {
  @apply py-8 sm:py-12 lg:py-16 xl:py-20;
}

/* 요소 간 간격 */
.element-spacing {
  @apply space-y-4 sm:space-y-6 lg:space-y-8;
}

/* 인라인 요소 간격 */
.inline-spacing {
  @apply space-x-2 sm:space-x-3 lg:space-x-4;
}
```

### 2. 컨테이너 패딩

```tsx
// 메인 페이지 레이아웃
<main className="
  min-h-screen
  px-4 sm:px-6 lg:px-8  // 반응형 가로 패딩
  py-8 sm:py-12 lg:py-16 // 반응형 세로 패딩
">
  <div className="
    max-w-7xl mx-auto    // 최대 너비 및 중앙 정렬
    space-y-8 sm:space-y-12 lg:space-y-16  // 반응형 섹션 간격
  ">
    {/* 페이지 콘텐츠 */}
  </div>
</main>
```

## 🎛️ **인터랙션 최적화**

### 1. 터치 제스처 지원

```tsx
// 스와이프 가능한 이미지 갤러리
const SwipeableGallery = ({ images }) => {
  return (
    <div className="
      overflow-x-auto
      scrollbar-hide       // 스크롤바 숨김
      snap-x snap-mandatory // 스냅 스크롤
      flex gap-4
      pb-4                 // 하단 패딩 (스크롤바 공간)
      sm:grid sm:grid-cols-2 sm:overflow-visible  // 태블릿에서 그리드로 변경
      lg:grid-cols-3
    ">
      {images.map((image, index) => (
        <div
          key={index}
          className="
            flex-none           // 플렉스 축소 방지
            w-64 sm:w-auto     // 모바일: 고정 너비, 태블릿: 자동
            snap-start          // 스냅 지점
          "
        >
          <img src={image.url} alt={`이미지 ${index + 1}`} />
        </div>
      ))}
    </div>
  );
};
```

### 2. 호버 vs 터치 상태

```css
/* 호버는 데스크톱에서만 */
@media (hover: hover) {
  .hover-effect:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
  }
}

/* 터치 디바이스용 액티브 상태 */
.touch-effect:active {
  transform: scale(0.98);
  transition: transform 0.1s;
}
```

## 📊 **성능 최적화**

### 1. 이미지 최적화

```tsx
// 반응형 이미지 세트
const OptimizedImage = ({ src, alt }) => (
  <picture>
    <source
      media="(min-width: 1024px)"
      srcSet={`${src}?w=800&q=80 1x, ${src}?w=1600&q=80 2x`}
    />
    <source
      media="(min-width: 640px)"
      srcSet={`${src}?w=600&q=80 1x, ${src}?w=1200&q=80 2x`}
    />
    <img
      src={`${src}?w=400&q=80`}
      srcSet={`${src}?w=400&q=80 1x, ${src}?w=800&q=80 2x`}
      alt={alt}
      loading="lazy"
      className="w-full h-auto"
    />
  </picture>
);
```

### 2. 레이지 로딩

```tsx
// 교차 관찰자를 사용한 레이지 로딩
const LazyComponent = ({ children }) => {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef();

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref}>
      {isVisible ? children : <div className="h-64 bg-gray-200 animate-pulse" />}
    </div>
  );
};
```

## 🔧 **디버깅 및 테스트**

### 1. 반응형 디버깅 유틸리티

```tsx
// 개발 모드에서만 표시되는 브레이크포인트 인디케이터
const BreakpointIndicator = () => {
  if (process.env.NODE_ENV !== 'development') return null;

  return (
    <div className="
      fixed bottom-4 left-4
      px-2 py-1
      bg-black text-white text-xs
      rounded
      font-mono
      z-50
    ">
      <span className="sm:hidden">XS</span>
      <span className="hidden sm:inline md:hidden">SM</span>
      <span className="hidden md:inline lg:hidden">MD</span>
      <span className="hidden lg:inline xl:hidden">LG</span>
      <span className="hidden xl:inline 2xl:hidden">XL</span>
      <span className="hidden 2xl:inline">2XL</span>
    </div>
  );
};
```

### 2. 반응형 테스트 체크리스트

```markdown
## 반응형 테스트 체크리스트

### 📱 모바일 (< 640px)
- [ ] 터치 타겟 크기 44px 이상
- [ ] 가로 스크롤 없음
- [ ] 텍스트 가독성 확보
- [ ] 네비게이션 접근성

### 📟 태블릿 (640px ~ 1024px)
- [ ] 세로/가로 모드 대응
- [ ] 적절한 여백 및 간격
- [ ] 터치 및 마우스 지원

### 🖥️ 데스크톱 (> 1024px)
- [ ] 최대 너비 제한
- [ ] 호버 상호작용
- [ ] 키보드 네비게이션
- [ ] 고해상도 지원
```

## 📚 **관련 문서**

### 디자인 시스템
- [디자인 시스템](design-system.md) - 색상, 타이포그래피, 스타일 가이드
- [컴포넌트 라이브러리](component-library.md) - 재사용 가능한 UI 컴포넌트
- [사용자 플로우](user-flows.md) - 사용자 경험 및 상호작용 패턴

### 기술 문서
- [Tailwind 설정](tailwind-config.md) - Tailwind CSS 커스텀 설정
- [시스템 아키텍처](../development/architecture.md) - 기술적 구현 세부사항

---

**🔄 반응형 디자인 정보**
- **작성일**: 2025-09-22
- **주요 브레이크포인트**: 6개 (xs, sm, md, lg, xl, 2xl)
- **지원 디바이스**: 모바일, 태블릿, 데스크톱, 4K
- **문서 버전**: v1.0