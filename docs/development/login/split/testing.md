# 🧪 Google OAuth 테스트 가이드

## 📋 **개요**

AI 비즈니스 솔루션의 Google OAuth 2.0 로그인 시스템 테스트를 위한 완전한 가이드입니다. 브라우저 환경에 특화된 테스트 전략과 실제 검증 방법을 다룹니다.

## 🎯 **테스트 전략**

### 테스트 피라미드

#### 1. 단위 테스트 (Unit Tests) - 40%
```typescript
// AuthContext 로직 테스트
// 토큰 관리 함수 테스트
// 보안 유틸리티 함수 테스트
```

#### 2. 통합 테스트 (Integration Tests) - 40%
```typescript
// Google Identity Services 연동 테스트
// API 호출 시 토큰 사용 테스트
// 컴포넌트 간 상태 전달 테스트
```

#### 3. E2E 테스트 (End-to-End Tests) - 20%
```typescript
// 실제 로그인 플로우 테스트
// 크로스 브라우저 호환성 테스트
// 모바일 환경 테스트
```

## 🔧 **테스트 환경 설정**

### 패키지 설치

#### React Testing Library 기반 설정
```bash
npm install --save-dev @testing-library/react
npm install --save-dev @testing-library/jest-dom
npm install --save-dev @testing-library/user-event
npm install --save-dev vitest
npm install --save-dev jsdom
```

#### 테스트 환경 변수
```bash
# .env.test
VITE_GOOGLE_CLIENT_ID=test_client_id
```

### vitest.config.ts 설정
```typescript
/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
})
```

### 테스트 설정 파일
```typescript
// src/test/setup.ts
import '@testing-library/jest-dom'

// Google Identity Services Mock
Object.defineProperty(window, 'google', {
  value: {
    accounts: {
      id: {
        initialize: vi.fn(),
        prompt: vi.fn(),
        renderButton: vi.fn(),
      },
      oauth2: {
        initTokenClient: vi.fn(),
      }
    }
  },
  writable: true
})

// sessionStorage Mock
const mockSessionStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}

Object.defineProperty(window, 'sessionStorage', {
  value: mockSessionStorage,
  writable: true
})
```

## 🧪 **단위 테스트**

### AuthContext 테스트

#### 기본 상태 테스트
```typescript
// tests/auth/AuthContext.test.tsx
import { render, screen } from '@testing-library/react'
import { AuthProvider, useAuth } from '../../components/auth/AuthContext'

const TestComponent = () => {
  const { isAuthenticated, user, loading } = useAuth()
  return (
    <div>
      <div data-testid="auth-status">{isAuthenticated ? 'authenticated' : 'not-authenticated'}</div>
      <div data-testid="loading-status">{loading ? 'loading' : 'not-loading'}</div>
      <div data-testid="user-info">{user?.name || 'no-user'}</div>
    </div>
  )
}

describe('AuthContext', () => {
  test('초기 상태가 올바른지 확인', () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    )

    expect(screen.getByTestId('auth-status')).toHaveTextContent('not-authenticated')
    expect(screen.getByTestId('loading-status')).toHaveTextContent('not-loading')
    expect(screen.getByTestId('user-info')).toHaveTextContent('no-user')
  })
})
```

#### 로그인 플로우 테스트
```typescript
test('로그인 성공 시 상태 업데이트', async () => {
  const mockUser = {
    id: 'test-user-id',
    name: 'Test User',
    email: 'test@example.com',
    picture: 'https://example.com/photo.jpg'
  }

  const mockTokenResponse = {
    access_token: 'mock-access-token',
    expires_in: 3600
  }

  // Google API Mock
  window.google.accounts.oauth2.initTokenClient = vi.fn().mockReturnValue({
    requestAccessToken: vi.fn().mockImplementation((callback) => {
      callback(mockTokenResponse)
    })
  })

  render(
    <AuthProvider>
      <TestComponent />
    </AuthProvider>
  )

  const loginButton = screen.getByRole('button', { name: /login/i })
  await userEvent.click(loginButton)

  await waitFor(() => {
    expect(screen.getByTestId('auth-status')).toHaveTextContent('authenticated')
    expect(screen.getByTestId('user-info')).toHaveTextContent(mockUser.name)
  })
})
```

### 토큰 관리 테스트

#### SecureTokenManager 테스트
```typescript
// tests/auth/SecureTokenManager.test.ts
import { SecureTokenManager } from '../../components/auth/AuthContext'

describe('SecureTokenManager', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    sessionStorage.clear()
  })

  test('토큰 저장 및 조회', () => {
    const tokenManager = new SecureTokenManager()
    const testToken = 'test-access-token'

    tokenManager.setToken(testToken)
    expect(tokenManager.getToken()).toBe(testToken)
  })

  test('토큰 만료 확인', () => {
    const tokenManager = new SecureTokenManager()

    // 이미 만료된 토큰 저장
    const expiredTime = Date.now() - 1000
    tokenManager.setToken('expired-token', expiredTime)

    expect(tokenManager.isTokenValid()).toBe(false)
    expect(tokenManager.getToken()).toBeNull()
  })

  test('토큰 자동 갱신', async () => {
    const tokenManager = new SecureTokenManager()
    const mockRefreshCallback = vi.fn().mockResolvedValue('new-token')

    tokenManager.setRefreshCallback(mockRefreshCallback)

    // 만료 임박 토큰 (1분 남음)
    const soonExpireTime = Date.now() + 60000
    tokenManager.setToken('old-token', soonExpireTime)

    const result = await tokenManager.getValidToken()

    expect(mockRefreshCallback).toHaveBeenCalled()
    expect(result).toBe('new-token')
  })
})
```

### 보안 함수 테스트

#### CSRF 보호 테스트
```typescript
// tests/security/CSRFProtection.test.ts
import { CSRFProtection } from '../../components/auth/AuthContext'

describe('CSRFProtection', () => {
  test('CSRF 토큰 생성 및 검증', () => {
    const csrfProtection = new CSRFProtection()

    const token = csrfProtection.generateToken()
    expect(token).toBeTruthy()
    expect(typeof token).toBe('string')
    expect(token.length).toBeGreaterThan(10)

    expect(csrfProtection.validateToken(token)).toBe(true)
    expect(csrfProtection.validateToken('invalid-token')).toBe(false)
  })

  test('토큰 만료 처리', async () => {
    const csrfProtection = new CSRFProtection()
    const token = csrfProtection.generateToken()

    // 토큰 만료 시뮬레이션 (1ms 만료)
    csrfProtection.setTokenExpiry(1)

    await new Promise(resolve => setTimeout(resolve, 2))

    expect(csrfProtection.validateToken(token)).toBe(false)
  })
})
```

## 🔗 **통합 테스트**

### Google Identity Services 연동 테스트

#### 로그인 컴포넌트 통합 테스트
```typescript
// tests/integration/LoginFlow.test.tsx
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AuthProvider } from '../../components/auth/AuthContext'
import LoginButton from '../../components/auth/LoginButton'

describe('Login Flow Integration', () => {
  test('완전한 로그인 플로우', async () => {
    const mockGoogleResponse = {
      access_token: 'mock-access-token',
      expires_in: 3600
    }

    const mockUserInfo = {
      id: 'test-id',
      name: 'Test User',
      email: 'test@example.com'
    }

    // Google API Mock
    window.google.accounts.oauth2.initTokenClient = vi.fn().mockReturnValue({
      requestAccessToken: vi.fn().mockImplementation((callback) => {
        setTimeout(() => callback(mockGoogleResponse), 100)
      })
    })

    // Fetch Mock for user info
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockUserInfo)
    })

    render(
      <AuthProvider>
        <LoginButton />
      </AuthProvider>
    )

    const loginButton = screen.getByRole('button')
    await userEvent.click(loginButton)

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        'https://www.googleapis.com/oauth2/v2/userinfo',
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': 'Bearer mock-access-token'
          })
        })
      )
    })
  })
})
```

### API 호출 테스트

#### geminiService 토큰 통합 테스트
```typescript
// tests/integration/GeminiService.test.ts
import { generateProductImages } from '../../services/geminiService'
import { AuthProvider, useAuth } from '../../components/auth/AuthContext'

describe('Gemini Service OAuth Integration', () => {
  test('OAuth 토큰으로 API 호출', async () => {
    const mockToken = 'valid-oauth-token'

    // GoogleGenAI Mock
    const mockGenerateContent = vi.fn().mockResolvedValue({
      response: {
        text: () => 'Generated content'
      }
    })

    vi.mock('@google/genai', () => ({
      GoogleGenAI: vi.fn().mockImplementation(() => ({
        getGenerativeModel: () => ({
          generateContent: mockGenerateContent
        })
      }))
    }))

    const result = await generateProductImages(
      'test category',
      { productName: 'test product' },
      [],
      mockToken
    )

    expect(result).toBeDefined()
    expect(mockGenerateContent).toHaveBeenCalled()
  })

  test('토큰 없이 API 호출 시 에러', async () => {
    await expect(
      generateProductImages('test category', {}, [])
    ).rejects.toThrow('브라우저에서는 OAuth 로그인이 필요합니다')
  })
})
```

## 🌐 **E2E 테스트 (Playwright)**

### Playwright 설정

#### 패키지 설치
```bash
npm install --save-dev @playwright/test
npx playwright install
```

#### playwright.config.ts
```typescript
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
  },
})
```

### E2E 테스트 시나리오

#### 기본 로그인 플로우
```typescript
// e2e/login-flow.spec.ts
import { test, expect } from '@playwright/test'

test.describe('OAuth Login Flow', () => {
  test('사용자가 Google로 로그인할 수 있음', async ({ page }) => {
    await page.goto('/')

    // 로그인 버튼 클릭
    const loginButton = page.getByRole('button', { name: /Google로 로그인/i })
    await expect(loginButton).toBeVisible()

    // 실제 Google OAuth는 팝업을 사용하므로 팝업 처리
    const [popup] = await Promise.all([
      page.waitForEvent('popup'),
      loginButton.click()
    ])

    // 팝업에서 Google 로그인 페이지 확인
    await expect(popup.url()).toContain('accounts.google.com')

    // 테스트 환경에서는 mock 인증 처리
    // 실제 운영에서는 Google 테스트 계정 사용
  })

  test('로그아웃 기능 동작', async ({ page }) => {
    // 로그인 상태로 시작 (세션 스토리지 설정)
    await page.addInitScript(() => {
      sessionStorage.setItem('google_access_token', 'mock-token')
      sessionStorage.setItem('google_user', JSON.stringify({
        name: 'Test User',
        email: 'test@example.com'
      }))
    })

    await page.goto('/')

    // 사용자 정보 표시 확인
    await expect(page.getByText('Test User')).toBeVisible()

    // 로그아웃 버튼 클릭
    const logoutButton = page.getByRole('button', { name: /로그아웃/i })
    await logoutButton.click()

    // 로그인 버튼이 다시 표시되는지 확인
    await expect(page.getByRole('button', { name: /Google로 로그인/i })).toBeVisible()
  })
})
```

#### 인증 상태별 접근 제어 테스트
```typescript
// e2e/auth-protection.spec.ts
test('인증되지 않은 사용자 접근 제어', async ({ page }) => {
  await page.goto('/')

  // 이미지 생성 시도
  const generateButton = page.getByRole('button', { name: /이미지 생성/i })

  if (await generateButton.isVisible()) {
    await generateButton.click()

    // 로그인 프롬프트 표시 확인
    await expect(page.getByText(/로그인이 필요합니다/i)).toBeVisible()
  }
})

test('인증된 사용자 기능 접근', async ({ page }) => {
  // 로그인 상태 설정
  await page.addInitScript(() => {
    sessionStorage.setItem('google_access_token', 'valid-token')
  })

  await page.goto('/')

  // 모든 기능 접근 가능 확인
  const categoryButtons = page.locator('[data-testid="category-button"]')
  await expect(categoryButtons.first()).toBeVisible()
})
```

## 📱 **모바일 및 브라우저 호환성 테스트**

### 모바일 터치 이벤트 테스트
```typescript
// e2e/mobile-compatibility.spec.ts
test('모바일에서 로그인 버튼 터치', async ({ page }) => {
  await page.goto('/')

  const loginButton = page.getByRole('button', { name: /Google로 로그인/i })

  // 터치 이벤트 시뮬레이션
  await loginButton.tap()

  // 팝업 또는 리디렉션 확인
  await page.waitForTimeout(1000)

  // 모바일에서 적절한 반응 확인
  await expect(page.locator('.popup, .redirect-indicator')).toBeVisible()
})
```

### 브라우저별 OAuth 팝업 테스트
```typescript
// 각 브라우저별 팝업 동작 확인
test.describe('Browser Compatibility', () => {
  ['chromium', 'firefox', 'webkit'].forEach(browserName => {
    test(`${browserName}에서 OAuth 팝업 동작`, async ({ page }) => {
      await page.goto('/')

      const loginButton = page.getByRole('button', { name: /Google로 로그인/i })

      // 브라우저별 팝업 차단 확인
      const context = page.context()
      const [popup] = await Promise.all([
        context.waitForEvent('page'),
        loginButton.click()
      ])

      expect(popup).toBeTruthy()
      expect(popup.url()).toContain('google.com')
    })
  })
})
```

## 🚨 **에러 시나리오 테스트**

### 네트워크 에러 처리
```typescript
// tests/error-handling/NetworkErrors.test.tsx
test('Google API 호출 실패 처리', async () => {
  // 네트워크 에러 시뮬레이션
  global.fetch = vi.fn().mockRejectedValue(new Error('Network Error'))

  render(
    <AuthProvider>
      <LoginButton />
    </AuthProvider>
  )

  const loginButton = screen.getByRole('button')
  await userEvent.click(loginButton)

  await waitFor(() => {
    expect(screen.getByText(/로그인 중 오류가 발생했습니다/i)).toBeVisible()
  })
})
```

### 토큰 만료 처리
```typescript
test('토큰 만료 시 자동 갱신', async () => {
  const expiredToken = 'expired-token'
  const newToken = 'refreshed-token'

  // 초기에는 만료된 토큰
  sessionStorage.setItem('google_access_token', expiredToken)
  sessionStorage.setItem('token_expiry', (Date.now() - 1000).toString())

  // 토큰 갱신 API Mock
  window.google.accounts.oauth2.initTokenClient = vi.fn().mockReturnValue({
    requestAccessToken: vi.fn().mockImplementation((callback) => {
      callback({ access_token: newToken, expires_in: 3600 })
    })
  })

  render(
    <AuthProvider>
      <TestComponent />
    </AuthProvider>
  )

  await waitFor(() => {
    expect(sessionStorage.getItem('google_access_token')).toBe(newToken)
  })
})
```

## 📊 **성능 테스트**

### 로그인 속도 측정
```typescript
// tests/performance/LoginPerformance.test.ts
test('로그인 프로세스 성능 측정', async () => {
  const startTime = performance.now()

  render(
    <AuthProvider>
      <LoginButton />
    </AuthProvider>
  )

  const loginButton = screen.getByRole('button')
  await userEvent.click(loginButton)

  await waitFor(() => {
    expect(screen.getByTestId('auth-status')).toHaveTextContent('authenticated')
  })

  const endTime = performance.now()
  const duration = endTime - startTime

  // 로그인이 2초 이내에 완료되어야 함
  expect(duration).toBeLessThan(2000)
})
```

### 메모리 누수 확인
```typescript
test('컴포넌트 언마운트 시 리스너 정리', () => {
  const { unmount } = render(
    <AuthProvider>
      <TestComponent />
    </AuthProvider>
  )

  // 이벤트 리스너 추가 확인
  const initialListeners = document.eventListeners?.length || 0

  unmount()

  // 언마운트 후 리스너 정리 확인
  const finalListeners = document.eventListeners?.length || 0
  expect(finalListeners).toBeLessThanOrEqual(initialListeners)
})
```

## 🔄 **CI/CD 통합**

### GitHub Actions 워크플로우
```yaml
# .github/workflows/test.yml
name: OAuth Tests

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
    - uses: actions/checkout@v3

    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'

    - name: Install dependencies
      run: npm ci

    - name: Run unit tests
      run: npm run test:unit
      env:
        VITE_GOOGLE_CLIENT_ID: ${{ secrets.TEST_GOOGLE_CLIENT_ID }}

    - name: Run integration tests
      run: npm run test:integration

    - name: Install Playwright
      run: npx playwright install

    - name: Run E2E tests
      run: npm run test:e2e
      env:
        CI: true

    - name: Upload test results
      uses: actions/upload-artifact@v3
      if: failure()
      with:
        name: test-results
        path: test-results/
```

### 테스트 스크립트 (package.json)
```json
{
  "scripts": {
    "test": "vitest",
    "test:unit": "vitest run --config vitest.config.ts",
    "test:integration": "vitest run --config vitest.integration.config.ts",
    "test:e2e": "playwright test",
    "test:coverage": "vitest run --coverage",
    "test:watch": "vitest --watch"
  }
}
```

## 📋 **테스트 체크리스트**

### 기능 테스트
- [ ] Google Identity Services 로딩
- [ ] 로그인 버튼 렌더링
- [ ] OAuth 팝업 열기
- [ ] 토큰 저장 및 조회
- [ ] 사용자 정보 가져오기
- [ ] 로그아웃 기능
- [ ] 토큰 자동 갱신

### 보안 테스트
- [ ] CSRF 토큰 생성 및 검증
- [ ] XSS 방지 기능
- [ ] 토큰 암호화 저장
- [ ] 안전한 토큰 전송
- [ ] 세션 만료 처리

### 호환성 테스트
- [ ] Chrome 브라우저
- [ ] Firefox 브라우저
- [ ] Safari 브라우저
- [ ] Edge 브라우저
- [ ] 모바일 Chrome
- [ ] 모바일 Safari

### 성능 테스트
- [ ] 로그인 응답 시간 (< 2초)
- [ ] 메모리 사용량
- [ ] CPU 사용률
- [ ] 네트워크 요청 최소화

### 에러 처리 테스트
- [ ] 네트워크 오류
- [ ] Google API 오류
- [ ] 토큰 만료
- [ ] 팝업 차단
- [ ] 사용자 취소

## 📊 **테스트 결과 모니터링**

### 메트릭 수집
```typescript
// 테스트 성공률 추적
const testMetrics = {
  loginSuccessRate: 0.95, // 95% 이상
  tokenRefreshRate: 0.98, // 98% 이상
  errorHandlingCoverage: 1.0, // 100%
  browserCompatibility: 0.95 // 95% 이상
}
```

### 리포팅
- 일일 테스트 결과 대시보드
- 실패한 테스트 자동 알림
- 성능 회귀 탐지
- 브라우저별 호환성 트렌드

---

**📋 테스트 문서 정보**
- **작성일**: 2025-09-22
- **테스트 프레임워크**: Vitest, Playwright, React Testing Library
- **커버리지 목표**: 85% 이상
- **지원 브라우저**: Chrome, Firefox, Safari, Edge
- **문서 버전**: v1.0