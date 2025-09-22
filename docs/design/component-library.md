# 컴포넌트 라이브러리

## 📋 **개요**

AI 비즈니스 솔루션의 모든 UI 컴포넌트를 문서화한 라이브러리입니다. 일관성 있는 사용자 경험을 위해 재사용 가능한 컴포넌트들의 사용법, 변형, 상태를 정리합니다.

## 🏗️ **컴포넌트 계층구조**

```
Components/
├── Layout Components      # 레이아웃 구성 요소
│   ├── App.tsx           # 메인 컨테이너
│   └── Page Wrapper      # 페이지 래퍼
├── Navigation            # 네비게이션 요소
│   └── Language Selector # 언어 선택기
├── Content Components    # 콘텐츠 표시 요소
│   ├── CategorySelector  # 카테고리 선택
│   ├── ImageGenerator    # 이미지 생성 폼
│   ├── ImageResult       # 결과 표시
│   └── LoadingIndicator  # 로딩 표시
├── Form Components       # 폼 관련 요소
│   ├── Input Fields      # 입력 필드
│   ├── File Upload       # 파일 업로드
│   ├── Select Dropdown   # 선택 드롭다운
│   └── Buttons          # 버튼 컴포넌트
└── Feedback Components   # 피드백 요소
    ├── Progress Bar      # 진행률 표시
    ├── Error Messages    # 오류 메시지
    └── Success Messages  # 성공 메시지
```

## 🧱 **기본 컴포넌트**

### 1. Button 컴포넌트

#### 기본 구조
```tsx
interface ButtonProps {
  variant: 'primary' | 'secondary' | 'outline' | 'ghost';
  size: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
}

const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  children,
  className,
  ...props
}) => {
  const baseClasses = 'font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2';

  const variantClasses = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500',
    secondary: 'bg-gray-600 text-white hover:bg-gray-700 focus:ring-gray-500',
    outline: 'border-2 border-blue-600 text-blue-600 hover:bg-blue-50 focus:ring-blue-500',
    ghost: 'text-blue-600 hover:bg-blue-50 focus:ring-blue-500'
  };

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg'
  };

  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className} ${
        disabled || loading ? 'opacity-50 cursor-not-allowed' : ''
      }`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Spinner className="mr-2" />}
      {children}
    </button>
  );
};
```

#### 사용 예시
```tsx
// 기본 사용
<Button variant="primary" size="md" onClick={handleSubmit}>
  이미지 생성
</Button>

// 로딩 상태
<Button variant="primary" loading={isGenerating}>
  생성 중...
</Button>

// 비활성화 상태
<Button variant="secondary" disabled={!isFormValid}>
  다음 단계
</Button>
```

### 2. Input 컴포넌트

#### 기본 구조
```tsx
interface InputProps {
  type: 'text' | 'email' | 'password' | 'number';
  label?: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  success?: boolean;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

const Input: React.FC<InputProps> = ({
  type = 'text',
  label,
  placeholder,
  value,
  onChange,
  error,
  success,
  disabled,
  required,
  className
}) => {
  const baseClasses = 'w-full px-3 py-2 border rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1';

  const stateClasses = error
    ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
    : success
    ? 'border-green-300 focus:border-green-500 focus:ring-green-200'
    : 'border-gray-300 focus:border-blue-500 focus:ring-blue-200';

  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className={`${baseClasses} ${stateClasses} ${
          disabled ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
        }`}
      />

      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
};
```

### 3. File Upload 컴포넌트

#### 기본 구조
```tsx
interface FileUploadProps {
  accept: string;
  multiple?: boolean;
  maxSize?: number; // bytes
  onFileSelect: (files: File[]) => void;
  label?: string;
  error?: string;
  preview?: boolean;
  className?: string;
}

const FileUpload: React.FC<FileUploadProps> = ({
  accept,
  multiple = false,
  maxSize = 10 * 1024 * 1024, // 10MB
  onFileSelect,
  label,
  error,
  preview = true,
  className
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);

    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  };

  const handleFiles = (files: File[]) => {
    const validFiles = files.filter(file => {
      if (file.size > maxSize) {
        console.error(`File ${file.name} is too large`);
        return false;
      }
      return true;
    });

    setSelectedFiles(validFiles);
    onFileSelect(validFiles);
  };

  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
      )}

      <div
        className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
          dragActive
            ? 'border-blue-400 bg-blue-50'
            : error
            ? 'border-red-300 bg-red-50'
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDragEnter={() => setDragActive(true)}
        onDragLeave={() => setDragActive(false)}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
      >
        <input
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={(e) => handleFiles(Array.from(e.target.files || []))}
          className="hidden"
          id="file-upload"
        />

        <label htmlFor="file-upload" className="cursor-pointer">
          <div className="text-gray-600">
            <svg className="w-12 h-12 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <p className="text-lg font-medium">파일을 드래그하거나 클릭하여 선택</p>
            <p className="text-sm text-gray-500 mt-1">
              {accept.split(',').join(', ')} 파일 지원 (최대 {Math.round(maxSize / 1024 / 1024)}MB)
            </p>
          </div>
        </label>
      </div>

      {error && (
        <p className="mt-2 text-sm text-red-600">{error}</p>
      )}

      {preview && selectedFiles.length > 0 && (
        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
          {selectedFiles.map((file, index) => (
            <FilePreview key={index} file={file} />
          ))}
        </div>
      )}
    </div>
  );
};
```

## 📱 **레이아웃 컴포넌트**

### 1. CategorySelector 컴포넌트

#### 현재 구조
```tsx
interface CategorySelectorProps {
  onSelect: (category: Category) => void;
  categories: Category[];
  selectedCategory?: Category | null;
}

const CategorySelector: React.FC<CategorySelectorProps> = ({
  onSelect,
  categories,
  selectedCategory
}) => {
  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          AI 비즈니스 솔루션
        </h1>
        <p className="text-lg text-gray-600">
          업로드한 사진을 전문적인 비즈니스 이미지로 변환합니다
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {categories.map((category) => (
          <CategoryCard
            key={category.id}
            category={category}
            isSelected={selectedCategory?.id === category.id}
            onClick={() => onSelect(category)}
          />
        ))}
      </div>
    </div>
  );
};
```

#### CategoryCard 하위 컴포넌트
```tsx
interface CategoryCardProps {
  category: Category;
  isSelected: boolean;
  onClick: () => void;
}

const CategoryCard: React.FC<CategoryCardProps> = ({
  category,
  isSelected,
  onClick
}) => {
  return (
    <div
      className={`
        p-4 rounded-lg border-2 cursor-pointer transition-all duration-200
        ${isSelected
          ? 'border-blue-500 bg-blue-50 shadow-md'
          : 'border-gray-200 hover:border-blue-300 hover:shadow-sm'
        }
      `}
      onClick={onClick}
    >
      <div className="text-center">
        <div className="text-3xl mb-2">{category.icon}</div>
        <h3 className="font-semibold text-gray-900 mb-1">
          {category.name}
        </h3>
        <p className="text-sm text-gray-600">
          {category.description}
        </p>
      </div>
    </div>
  );
};
```

### 2. ImageGenerator 컴포넌트

#### 동적 폼 구조
```tsx
interface ImageGeneratorProps {
  category: Category;
  onGenerate: (formData: FormData, numImages: number) => void;
  isLoading: boolean;
}

const ImageGenerator: React.FC<ImageGeneratorProps> = ({
  category,
  onGenerate,
  isLoading
}) => {
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [numImages, setNumImages] = useState(1);

  const renderField = (field: FormField) => {
    switch (field.type) {
      case 'text':
        return (
          <Input
            key={field.id}
            label={field.label}
            value={formData[field.id] || ''}
            onChange={(value) => setFormData(prev => ({ ...prev, [field.id]: value }))}
            placeholder={field.placeholder}
            required={field.required}
          />
        );

      case 'select':
        return (
          <Select
            key={field.id}
            label={field.label}
            value={formData[field.id] || ''}
            onChange={(value) => setFormData(prev => ({ ...prev, [field.id]: value }))}
            options={field.options || []}
            required={field.required}
          />
        );

      case 'file':
        return (
          <FileUpload
            key={field.id}
            label={field.label}
            accept={field.accept || 'image/*'}
            onFileSelect={(files) => setFormData(prev => ({ ...prev, [field.id]: files[0] }))}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          {category.name} 이미지 생성
        </h2>

        <form className="space-y-6">
          {category.fields.map(field => {
            // 조건부 필드 렌더링 로직
            if (field.condition && !field.condition(formData)) {
              return null;
            }
            return renderField(field);
          })}

          <div className="flex items-center justify-between pt-6 border-t">
            <div className="flex items-center space-x-4">
              <label className="text-sm font-medium text-gray-700">
                생성할 이미지 수:
              </label>
              <select
                value={numImages}
                onChange={(e) => setNumImages(Number(e.target.value))}
                className="border border-gray-300 rounded px-3 py-1"
              >
                {[1, 2, 3, 4].map(num => (
                  <option key={num} value={num}>{num}개</option>
                ))}
              </select>
            </div>

            <Button
              variant="primary"
              size="lg"
              onClick={() => onGenerate(formData, numImages)}
              loading={isLoading}
              disabled={!isFormValid(formData, category.fields)}
            >
              이미지 생성
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
```

## 🔄 **상태 관리 컴포넌트**

### 1. LoadingIndicator 컴포넌트

```tsx
interface LoadingIndicatorProps {
  progress: number; // 0-100
  total: number;
  current: number;
  message?: string;
}

const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({
  progress,
  total,
  current,
  message = '이미지를 생성하고 있습니다...'
}) => {
  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg p-8 text-center">
        {/* 스피너 */}
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
        </div>

        {/* 메시지 */}
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          {message}
        </h2>

        <p className="text-gray-600 mb-6">
          {current} / {total} 이미지 생성 중
        </p>

        {/* 진행률 바 */}
        <div className="w-full bg-gray-200 rounded-full h-4 mb-4">
          <div
            className="bg-blue-600 h-4 rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          ></div>
        </div>

        <p className="text-sm text-gray-500">
          {Math.round(progress)}% 완료
        </p>
      </div>
    </div>
  );
};
```

### 2. ImageResult 컴포넌트

```tsx
interface ImageResultProps {
  images: string[];
  onRegenerate: () => void;
  onReset: () => void;
}

const ImageResult: React.FC<ImageResultProps> = ({
  images,
  onRegenerate,
  onReset
}) => {
  const downloadImage = (imageUrl: string, index: number) => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `generated-image-${index + 1}.png`;
    link.click();
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          생성 완료!
        </h2>
        <p className="text-lg text-gray-600">
          {images.length}개의 이미지가 성공적으로 생성되었습니다.
        </p>
      </div>

      {/* 이미지 그리드 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {images.map((imageUrl, index) => (
          <div key={index} className="bg-white rounded-lg shadow-lg overflow-hidden">
            <img
              src={imageUrl}
              alt={`Generated image ${index + 1}`}
              className="w-full h-64 object-cover"
            />
            <div className="p-4">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-gray-900">
                  이미지 {index + 1}
                </h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => downloadImage(imageUrl, index)}
                >
                  다운로드
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 액션 버튼 */}
      <div className="flex justify-center space-x-4">
        <Button
          variant="outline"
          size="lg"
          onClick={onRegenerate}
        >
          다시 생성
        </Button>
        <Button
          variant="secondary"
          size="lg"
          onClick={onReset}
        >
          처음부터
        </Button>
      </div>
    </div>
  );
};
```

## 🎨 **유틸리티 컴포넌트**

### 1. Spinner 컴포넌트

```tsx
interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  color?: 'blue' | 'gray' | 'white';
  className?: string;
}

const Spinner: React.FC<SpinnerProps> = ({
  size = 'md',
  color = 'blue',
  className = ''
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  };

  const colorClasses = {
    blue: 'border-blue-600',
    gray: 'border-gray-600',
    white: 'border-white'
  };

  return (
    <div
      className={`
        ${sizeClasses[size]}
        border-2 border-t-transparent ${colorClasses[color]}
        rounded-full animate-spin
        ${className}
      `}
    />
  );
};
```

### 2. Modal 컴포넌트

```tsx
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md'
}) => {
  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl'
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
        {/* 오버레이 */}
        <div
          className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"
          onClick={onClose}
        />

        {/* 모달 콘텐츠 */}
        <div className={`
          relative inline-block w-full ${sizeClasses[size]} p-6
          text-left align-bottom transition-all transform
          bg-white rounded-lg shadow-xl sm:align-middle
        `}>
          {/* 헤더 */}
          {title && (
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                {title}
              </h3>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}

          {/* 본문 */}
          <div className="mb-4">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
```

## 📱 **반응형 컴포넌트 패턴**

### 1. 그리드 시스템
```tsx
const ResponsiveGrid: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
      {children}
    </div>
  );
};
```

### 2. 반응형 네비게이션
```tsx
const ResponsiveNav: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <nav className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* 로고 */}
          <div className="flex-shrink-0">
            <h1 className="text-xl font-bold text-gray-900">
              AI 비즈니스 솔루션
            </h1>
          </div>

          {/* 데스크톱 메뉴 */}
          <div className="hidden md:block">
            <LanguageSelector />
          </div>

          {/* 모바일 메뉴 버튼 */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-gray-600 hover:text-gray-900"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* 모바일 메뉴 */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 py-4">
            <LanguageSelector />
          </div>
        )}
      </div>
    </nav>
  );
};
```

## 🧪 **컴포넌트 테스트 가이드**

### 단위 테스트 예시
```tsx
// Button.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import Button from './Button';

describe('Button Component', () => {
  test('renders with correct text', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  test('calls onClick when clicked', () => {
    const handleClick = jest.fn();
    render(<Button onClick={handleClick}>Click me</Button>);

    fireEvent.click(screen.getByText('Click me'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  test('shows loading state', () => {
    render(<Button loading>Loading</Button>);
    expect(screen.getByText('Loading')).toBeInTheDocument();
    expect(screen.getByRole('button')).toBeDisabled();
  });
});
```

## 📚 **관련 문서**

### 디자인 시스템
- [디자인 시스템](design-system.md) - 색상, 타이포그래피, 간격
- [반응형 디자인 가이드](responsive-design.md) - 모바일 최적화
- [접근성 가이드](accessibility.md) - 웹 접근성 준수

### 개발 문서
- [시스템 아키텍처](../development/architecture.md) - 컴포넌트 구조
- [Tailwind 설정](tailwind-config.md) - CSS 프레임워크 설정

---

**🧱 컴포넌트 라이브러리 정보**
- **작성일**: 2025-09-22
- **기반 프레임워크**: React + TypeScript
- **스타일링**: Tailwind CSS
- **문서 버전**: v1.0