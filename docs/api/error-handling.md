# API 에러 처리 가이드

## 📋 **개요**

이 문서는 Gemini API 통합 시 발생할 수 있는 모든 에러 상황과 각각의 처리 방법을 상세히 다룹니다. 현재 `geminiService.ts`에 구현된 에러 처리 로직을 기반으로 작성되었습니다.

## 🎯 **에러 처리 전략**

### 기본 원칙
```typescript
1. 사용자 친화적 메시지: 기술적 용어 대신 이해하기 쉬운 설명
2. 상세 로깅: 개발자를 위한 디버깅 정보 콘솔 출력
3. 복구 가능성 안내: 사용자가 취할 수 있는 다음 행동 제시
4. 에러 타입별 차별화: 상황에 맞는 구체적 대응 방안
```

### 에러 처리 흐름
```
API 호출 → 에러 발생 → 에러 타입 분석 → 로깅 → 사용자 메시지 → 복구 시도/안내
```

## 🔥 **주요 에러 타입 및 처리**

### 1. API 할당량 초과 (429 Error)

#### 에러 상황
```typescript
// API 응답
{
  status: 429,
  message: "Resource has been exhausted (e.g. check quota)."
}
```

#### 현재 구현된 처리
```typescript
if (error.status === 429) {
    throw new Error("API 사용량 한도를 초과했습니다. 잠시 후 다시 시도하거나 유료 플랜을 고려해주세요.");
}
```

#### 개선된 처리 방안
```typescript
const handle429Error = (error: any) => {
    // 상세 로깅
    console.error('Quota exceeded:', {
        timestamp: new Date().toISOString(),
        endpoint: 'generateContent',
        model: 'gemini-2.5-flash-image-preview'
    });

    // 사용자 안내 메시지
    const message = `
        API 사용량 한도를 초과했습니다.

        해결 방법:
        1. 24시간 후 다시 시도 (무료 할당량 리셋)
        2. Google 로그인으로 개인 할당량 사용 (권장)
        3. 생성할 이미지 개수 줄이기
        4. Google AI Studio에서 유료 플랜 검토
    `;

    throw new Error(message);
};
```

### 2. API 키 관련 에러 (400/401 Error)

#### 에러 상황들
```typescript
// API 키 만료
{
  status: 400,
  message: "API key expired. Please renew the API key."
}

// 잘못된 API 키
{
  status: 401,
  message: "Request had invalid authentication credentials."
}

// API 키 형식 오류
{
  status: 400,
  message: "Invalid API key format."
}
```

#### 처리 구현
```typescript
const handleAPIKeyErrors = (error: any) => {
    if (error.status === 400 && error.message?.includes('expired')) {
        console.error('API Key expired:', {
            key: API_KEY?.substring(0, 10) + '...',
            timestamp: new Date().toISOString()
        });

        throw new Error(`
            API 키가 만료되었습니다.

            해결 방법:
            1. Google AI Studio (https://ai.google.dev)에서 새 API 키 생성
            2. .env.local 파일의 VITE_GEMINI_API_KEY 값 업데이트
            3. 개발 서버 재시작 (npm run dev)
        `);
    }

    if (error.status === 401) {
        console.error('Invalid API credentials:', {
            hasKey: !!API_KEY,
            keyFormat: API_KEY?.startsWith('AIza') ? 'valid' : 'invalid',
            timestamp: new Date().toISOString()
        });

        throw new Error(`
            API 키가 유효하지 않습니다.

            확인 사항:
            1. API 키가 "AIza"로 시작하는지 확인
            2. 환경 변수명이 정확한지 확인 (VITE_GEMINI_API_KEY)
            3. .env.local 파일이 프로젝트 루트에 있는지 확인
        `);
    }

    if (error.status === 400) {
        throw new Error(`
            잘못된 API 요청입니다.

            확인 사항:
            1. API 키 형식 확인
            2. 요청 데이터 형식 확인
            3. 파일 크기 제한 (10MB 이하)

            상세 오류: ${error.message || 'Unknown error'}
        `);
    }
};
```

### 3. 콘텐츠 안전 정책 위반

#### 에러 상황
```typescript
// Google의 안전 정책에 의해 차단된 경우
response.candidates[0].finishReason !== 'STOP'
response.candidates[0].safetyRatings.some(rating => rating.blocked)
```

#### 현재 구현된 처리
```typescript
const candidate = response.candidates[0];
if (candidate.finishReason !== 'STOP' && candidate.safetyRatings) {
    const blockedRating = candidate.safetyRatings.find(rating => rating.blocked);
    if (blockedRating) {
        console.warn('Image generation blocked due to safety settings. Category:', blockedRating.category);
        throw new Error(`이미지 생성이 안전 설정에 의해 차단되었습니다. (사유: ${blockedRating.category}) 다른 이미지나 프롬프트를 시도해주세요.`);
    }
}
```

#### 개선된 안전 정책 처리
```typescript
const handleSafetyViolation = (candidate: any) => {
    const blockedRating = candidate.safetyRatings?.find((rating: any) => rating.blocked);

    if (blockedRating) {
        const safetyMessages = {
            'HARM_CATEGORY_HATE_SPEECH': '혐오 발언 관련 콘텐츠로 감지되었습니다.',
            'HARM_CATEGORY_DANGEROUS_CONTENT': '위험한 콘텐츠로 감지되었습니다.',
            'HARM_CATEGORY_HARASSMENT': '괴롭힘 관련 콘텐츠로 감지되었습니다.',
            'HARM_CATEGORY_SEXUALLY_EXPLICIT': '성적으로 노골적인 콘텐츠로 감지되었습니다.',
        };

        const userMessage = safetyMessages[blockedRating.category] || '콘텐츠 정책 위반이 감지되었습니다.';

        console.warn('Safety violation:', {
            category: blockedRating.category,
            probability: blockedRating.probability,
            timestamp: new Date().toISOString()
        });

        throw new Error(`
            이미지 생성이 안전 설정에 의해 차단되었습니다.

            사유: ${userMessage}

            권장 사항:
            1. 다른 이미지를 사용해보세요
            2. 더 구체적이고 전문적인 설명으로 수정해보세요
            3. 비즈니스 관련 키워드를 추가해보세요
            4. 문제가 지속되면 고객 지원에 문의하세요
        `);
    }
};
```

### 4. 네트워크 및 연결 에러

#### 에러 상황들
```typescript
// 네트워크 연결 실패
TypeError: Failed to fetch

// 타임아웃
TimeoutError: Request timeout

// DNS 해결 실패
NetworkError: Network request failed
```

#### 처리 구현
```typescript
const handleNetworkErrors = (error: any) => {
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
        console.error('Network connection failed:', {
            error: error.message,
            timestamp: new Date().toISOString(),
            navigator_online: navigator.onLine
        });

        throw new Error(`
            네트워크 연결에 실패했습니다.

            확인 사항:
            1. 인터넷 연결 상태 확인
            2. 방화벽 또는 VPN 설정 확인
            3. 잠시 후 다시 시도

            문제가 지속되면 네트워크 관리자에게 문의하세요.
        `);
    }

    if (error.name === 'TimeoutError') {
        throw new Error(`
            서버 응답 시간이 초과되었습니다.

            해결 방법:
            1. 잠시 후 다시 시도
            2. 이미지 파일 크기 줄이기 (5MB 이하 권장)
            3. 생성할 이미지 개수 줄이기
        `);
    }
};
```

### 5. 파일 처리 에러

#### 에러 상황들
```typescript
// 파일 없음
"Image file is missing."

// 파일 형식 불지원
"Unsupported file format"

// 파일 크기 초과
"File size exceeds limit"

// 파일 읽기 실패
FileReader error
```

#### 처리 구현
```typescript
const handleFileErrors = (error: any, file?: File) => {
    // 파일 부재
    if (error.message.includes('missing')) {
        throw new Error(`
            이미지 파일이 선택되지 않았습니다.

            해결 방법:
            1. "파일 선택" 버튼을 클릭하여 이미지 업로드
            2. 지원 형식 확인 (JPG, PNG, WebP)
            3. 파일 크기 확인 (10MB 이하)
        `);
    }

    // 파일 형식 오류
    if (file && !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        throw new Error(`
            지원하지 않는 파일 형식입니다.

            지원 형식: JPG, PNG, WebP
            현재 파일: ${file.type || '알 수 없음'}

            파일을 지원하는 형식으로 변환 후 다시 시도하세요.
        `);
    }

    // 파일 크기 오류
    if (file && file.size > 10 * 1024 * 1024) {
        const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);
        throw new Error(`
            파일 크기가 너무 큽니다.

            현재 크기: ${fileSizeMB}MB
            최대 허용: 10MB

            이미지 압축 후 다시 시도하세요.
        `);
    }

    // FileReader 에러
    if (error.name === 'FileReaderError') {
        throw new Error(`
            파일 읽기 중 오류가 발생했습니다.

            해결 방법:
            1. 파일이 손상되지 않았는지 확인
            2. 다른 이미지 파일로 시도
            3. 브라우저 새로고침 후 재시도
        `);
    }
};
```

## 🔧 **통합 에러 처리 시스템**

### 중앙집중식 에러 핸들러
```typescript
class APIErrorHandler {
    static handle(error: any, context?: any): never {
        // 에러 로깅
        this.logError(error, context);

        // 에러 타입별 처리
        if (error.status === 429) {
            throw this.handle429Error(error);
        }

        if (error.status >= 400 && error.status < 500) {
            throw this.handleClientError(error);
        }

        if (error.status >= 500) {
            throw this.handleServerError(error);
        }

        if (error.name === 'TypeError' && error.message.includes('fetch')) {
            throw this.handleNetworkError(error);
        }

        // 기본 에러 처리
        throw this.handleGenericError(error);
    }

    private static logError(error: any, context?: any) {
        const errorLog = {
            timestamp: new Date().toISOString(),
            error: {
                name: error.name,
                message: error.message,
                status: error.status,
                stack: error.stack
            },
            context,
            userAgent: navigator.userAgent,
            url: window.location.href
        };

        console.error('API Error:', errorLog);

        // 프로덕션에서는 에러 추적 서비스로 전송
        if (import.meta.env.PROD) {
            this.sendToErrorTracking(errorLog);
        }
    }

    private static sendToErrorTracking(errorLog: any) {
        // Sentry, LogRocket 등의 에러 추적 서비스 연동
        // 현재는 로컬 스토리지에 저장
        try {
            const errors = JSON.parse(localStorage.getItem('error_logs') || '[]');
            errors.push(errorLog);
            localStorage.setItem('error_logs', JSON.stringify(errors.slice(-10))); // 최근 10개만 유지
        } catch (e) {
            console.warn('Failed to store error log:', e);
        }
    }
}
```

### 재시도 로직 구현
```typescript
class RetryHandler {
    static async withRetry<T>(
        fn: () => Promise<T>,
        maxRetries: number = 3,
        baseDelay: number = 1000
    ): Promise<T> {
        let lastError: any;

        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                return await fn();
            } catch (error: any) {
                lastError = error;

                // 재시도 불가능한 에러
                if (this.isNonRetryableError(error)) {
                    throw error;
                }

                // 마지막 시도인 경우
                if (attempt === maxRetries) {
                    throw error;
                }

                // 지수 백오프로 지연
                const delay = baseDelay * Math.pow(2, attempt - 1);
                console.log(`Retrying API call in ${delay}ms (attempt ${attempt}/${maxRetries})`);

                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }

        throw lastError;
    }

    private static isNonRetryableError(error: any): boolean {
        // 재시도해도 소용없는 에러들
        return [
            400, // Bad Request
            401, // Unauthorized
            403, // Forbidden
        ].includes(error.status) ||
        error.message?.includes('Safety violation') ||
        error.message?.includes('API key');
    }
}
```

### 실제 사용 예시
```typescript
// generateProductImages 함수에서 사용
const generateSingleImage = async (): Promise<string> => {
    return RetryHandler.withRetry(async () => {
        try {
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash-image-preview',
                contents: parts,
            });

            // ... 응답 처리 로직

        } catch (error) {
            // 통합 에러 핸들러 사용
            APIErrorHandler.handle(error, {
                operation: 'generateProductImages',
                model: 'gemini-2.5-flash-image-preview',
                partsCount: parts.length
            });
        }
    }, 3, 2000); // 최대 3회 재시도, 2초 기본 지연
};
```

## 📊 **에러 모니터링 및 분석**

### 에러 통계 수집
```typescript
class ErrorAnalytics {
    static trackError(error: any, context?: any) {
        const errorData = {
            type: this.categorizeError(error),
            timestamp: Date.now(),
            status: error.status,
            message: error.message,
            context
        };

        // 로컬 스토리지에 통계 저장
        this.updateErrorStats(errorData);
    }

    private static categorizeError(error: any): string {
        if (error.status === 429) return 'quota_exceeded';
        if (error.status === 401) return 'auth_failed';
        if (error.status === 400) return 'bad_request';
        if (error.message?.includes('Safety')) return 'safety_violation';
        if (error.name === 'TypeError') return 'network_error';
        return 'unknown';
    }

    static getErrorStats() {
        try {
            return JSON.parse(localStorage.getItem('error_stats') || '{}');
        } catch {
            return {};
        }
    }
}
```

### 개발자 도구 디버깅
```typescript
// 개발 환경에서만 활성화되는 디버깅 도구
if (import.meta.env.DEV) {
    (window as any).debugAPI = {
        getErrorLogs: () => JSON.parse(localStorage.getItem('error_logs') || '[]'),
        getErrorStats: () => ErrorAnalytics.getErrorStats(),
        clearErrors: () => {
            localStorage.removeItem('error_logs');
            localStorage.removeItem('error_stats');
        },
        testAPIConnection: async () => {
            try {
                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash',
                    contents: 'Hello, connection test!'
                });
                console.log('API 연결 테스트 성공:', response.text);
            } catch (error) {
                console.error('API 연결 테스트 실패:', error);
            }
        }
    };

    console.log('Debug tools available: window.debugAPI');
}
```

## 📚 **관련 문서**

### 내부 문서
- [Gemini API 통합 가이드](gemini-integration.md) - API 구현 상세 내용
- [OAuth 에러 처리](../google-oauth/examples/error-handling.js) - OAuth 관련 에러
- [사용자 문제 해결 가이드](../user-guide/troubleshooting.md) - 사용자 관점 해결책

### 외부 참조
- [Gemini API 에러 코드](https://ai.google.dev/docs/gemini_api_overview#error_codes)
- [HTTP 상태 코드](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status)
- [JavaScript Error 객체](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error)

---

**🐛 에러 처리 가이드 정보**
- **작성일**: 2025-09-22
- **다룬 에러 타입**: 15개 이상
- **재시도 전략**: 지수 백오프 적용
- **문서 버전**: v1.0