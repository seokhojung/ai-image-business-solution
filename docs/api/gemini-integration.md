# Gemini API 통합 가이드

## 📋 **개요**

이 문서는 현재 구현된 `geminiService.ts`의 상세한 기술 구현을 설명하고, Google Gemini API와의 통합 방법을 다룹니다. 개발자가 API 로직을 이해하고 확장할 수 있도록 돕습니다.

## 🏗️ **서비스 아키텍처**

### 파일 위치 및 구조
```
services/geminiService.ts  # 루트 레벨에 위치
├── API 클라이언트 초기화
├── 파일 변환 유틸리티
├── 이미지 생성 함수
├── AI 제안 함수
└── 에러 처리 로직
```

### 주요 구성 요소
```typescript
// 1. API 클라이언트 초기화
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: API_KEY });

// 2. 핵심 함수들
- fileToGenerativePart()      // 파일 → Gemini 형식 변환
- generateProductImages()     // 메인 이미지 생성
- analyzeImageForSuggestions() // AI 제안 생성
```

## 🔧 **핵심 함수 상세 분석**

### 1. API 클라이언트 초기화

```typescript
// 환경 변수 로딩 및 검증
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

console.log("API_KEY loaded:", API_KEY ? `${API_KEY.substring(0, 10)}...` : 'NOT FOUND');

if (!API_KEY) {
    throw new Error("VITE_GEMINI_API_KEY environment variable is not set.");
}

// GoogleGenAI 클라이언트 생성
const ai = new GoogleGenAI({ apiKey: API_KEY });
```

**핵심 포인트:**
- Vite 환경 변수 시스템 사용 (`VITE_` 접두사 필수)
- API 키 보안: 첫 10글자만 로그 출력
- 초기화 실패 시 명확한 에러 메시지

### 2. 파일 변환 함수

```typescript
const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });

  return {
    inlineData: {
      data: await base64EncodedDataPromise,
      mimeType: file.type
    },
  };
};
```

**핵심 포인트:**
- `FileReader` API를 사용한 브라우저 기반 변환
- Base64 데이터에서 헤더(`data:image/jpeg;base64,`) 제거
- 원본 파일의 MIME 타입 유지
- Promise 기반 비동기 처리

**지원 파일 형식:**
```typescript
// 클라이언트에서 제한 (UI 레벨)
accept="image/jpeg,image/png,image/webp"

// 실제 지원 형식 (Gemini API)
- image/jpeg
- image/png
- image/webp
- 최대 파일 크기: 10MB
```

### 3. 메인 이미지 생성 함수

```typescript
export const generateProductImages = async (
  category: Category,
  formData: Record<string, string | File>,
  numImages: number,
  onProgress: (current: number, total: number) => void
): Promise<string[]>
```

#### 입력 매개변수 분석
```typescript
category: Category           // 선택된 비즈니스 카테고리
formData: Record<string, string | File>  // 폼 데이터 (텍스트 + 파일)
numImages: number           // 생성할 이미지 개수 (1-4)
onProgress: Function        // 진행률 콜백 함수
```

#### 처리 흐름
```typescript
// 1. 파일 추출 및 검증
const imageFile = formData.productImage as File;
if (!imageFile) {
    throw new Error("Image file is missing.");
}

// 2. 다중 파일 처리
const backgroundRefFile = formData.backgroundReferenceImage as File;
const modelFile = formData.modelImage as File;
// ... 기타 선택적 파일들

// 3. 파일들을 Gemini 형식으로 변환
const imagePart = await fileToGenerativePart(imageFile);
const parts: Part[] = [imagePart];

if (backgroundRefFile) {
    const backgroundPart = await fileToGenerativePart(backgroundRefFile);
    parts.push(backgroundPart);
}
// ... 기타 파일들 추가

// 4. 프롬프트 생성 및 추가
const prompt = category.promptTemplate(formData as Record<string, string>);
parts.push({ text: prompt });
```

#### API 호출 구조
```typescript
const response: GenerateContentResponse = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image-preview',
    contents: parts,  // 배열 직접 전달 (중요!)
});
```

**API 호출 핵심 원칙:**
- ✅ `contents: parts` (배열 직접 전달)
- ❌ `contents: { parts }` (객체 래핑 금지)
- 모델: `gemini-2.5-flash-image-preview` (이미지 생성 전용)

#### 동시 처리 및 배치 관리
```typescript
// 동시 요청 제한 (무료 tier 고려)
const maxConcurrent = 2;

// 배치 처리 로직
for (let i = 0; i < numImages; i += maxConcurrent) {
    const batch = Array.from({ length: Math.min(maxConcurrent, numImages - i) },
        (_, index) => generateSingleImage()
    );

    const batchResults = await Promise.all(batch);
    results.push(...batchResults);

    // 배치 간 지연 (Rate Limiting 방지)
    if (i + maxConcurrent < numImages) {
        await new Promise(resolve => setTimeout(resolve, 2000));
    }
}
```

**배치 처리 전략:**
- 최대 동시 요청: 2개 (무료 tier 최적화)
- 배치 간 지연: 2초
- Promise.all을 통한 병렬 처리
- 실패한 요청과 성공한 요청 분리 처리

### 4. AI 제안 기능

```typescript
export const analyzeImageForSuggestions = async (
    category: Category,
    imageFile: File,
    fields: string[]
): Promise<Record<string, string>>
```

#### 처리 과정
```typescript
// 1. 카테고리 지원 여부 확인
if (!category.suggestionPrompt) {
    throw new Error("This category does not support AI suggestions.");
}

// 2. 이미지 변환 및 프롬프트 생성
const imagePart = await fileToGenerativePart(imageFile);
const prompt = category.suggestionPrompt(fields);

// 3. API 호출
const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image-preview',
    contents: [imagePart, { text: prompt }],
});

// 4. JSON 응답 파싱
let text = response.text.trim();
if (text.startsWith("```json")) {
    text = text.substring(7, text.length - 3).trim();
} else if (text.startsWith("```")) {
    text = text.substring(3, text.length - 3).trim();
}

const suggestions = JSON.parse(text);
return suggestions;
```

**AI 제안 특징:**
- 업로드한 이미지 분석 기반
- 카테고리별 맞춤형 제안
- JSON 형식 응답 자동 파싱
- 코드 블록 마커(`\`\`\`json`) 자동 제거

## 🔄 **에러 처리 시스템**

### 1. API 응답 에러 처리
```typescript
try {
    const response = await ai.models.generateContent({...});

    // 응답에서 이미지 데이터 추출
    for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
            return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
    }

    // 안전 정책 위반 검사
    const candidate = response.candidates[0];
    if (candidate.finishReason !== 'STOP' && candidate.safetyRatings) {
        const blockedRating = candidate.safetyRatings.find(rating => rating.blocked);
        if (blockedRating) {
            throw new Error(`이미지 생성이 안전 설정에 의해 차단되었습니다. (사유: ${blockedRating.category})`);
        }
    }

} catch (error: any) {
    // 상세 에러 로깅
    console.error("Detailed API error:", error);
    console.error("Error status:", error.status);
    console.error("Error message:", error.message);

    // 에러 타입별 처리
    if (error.status === 429) {
        throw new Error("API 사용량 한도를 초과했습니다. 잠시 후 다시 시도하거나 유료 플랜을 고려해주세요.");
    } else if (error.status === 400 && error.message?.includes('expired')) {
        throw new Error("API 키가 만료되었습니다. 새로운 API 키를 생성해주세요.");
    }
    // ... 기타 에러 처리
}
```

### 2. 에러 타입별 대응
```typescript
에러 상황별 대응 전략:

429 (Rate Limit):
- 메시지: "API 사용량 한도를 초과했습니다"
- 대응: 지연 후 재시도, OAuth 로그인 권장

400 (Bad Request):
- API 키 만료: "새로운 API 키를 생성해주세요"
- 잘못된 요청: "요청 형식 확인 필요"

Safety Blocking:
- 콘텐츠 정책 위반: "다른 이미지나 프롬프트 시도 권장"
- 카테고리별 세부 사유 제공

Network Errors:
- 연결 실패: "네트워크 연결 확인 필요"
- 타임아웃: "서버 응답 지연, 재시도 권장"
```

## 🎯 **최적화 전략**

### 1. 성능 최적화
```typescript
// 현재 적용된 최적화
const maxConcurrent = 2;           // 동시 요청 제한
const batchDelay = 2000;           // 배치 간 지연 (ms)
const fileSize = 10 * 1024 * 1024; // 파일 크기 제한 (10MB)

// 향후 적용 예정
- 이미지 압축 (클라이언트 사이드)
- 요청 캐싱 (동일 이미지 재사용)
- 지수 백오프 재시도 로직
```

### 2. 메모리 최적화
```typescript
// 파일 처리 시 메모리 관리
const fileToGenerativePart = async (file: File) => {
    // FileReader는 처리 완료 후 자동 가비지 컬렉션
    const reader = new FileReader();

    // Promise로 비동기 처리하여 블로킹 방지
    return new Promise((resolve) => {
        reader.onloadend = () => {
            const result = reader.result as string;
            resolve({
                inlineData: {
                    data: result.split(',')[1],
                    mimeType: file.type
                }
            });
        };
        reader.readAsDataURL(file);
    });
};
```

## 🔮 **OAuth 통합 준비**

### 현재 구조 vs OAuth 후 구조
```typescript
// 현재: API 키 기반
const ai = new GoogleGenAI({ apiKey: API_KEY });

// OAuth 후: 토큰 기반
const getAIClient = (accessToken?: string) => {
    if (accessToken) {
        return new GoogleGenAI({ accessToken });
    }
    return new GoogleGenAI({ apiKey: FALLBACK_API_KEY });
};
```

### OAuth 통합 시 변경 예정 사항
```typescript
// 1. 동적 클라이언트 생성
class GeminiClientManager {
    private client: GoogleGenAI | null = null;

    async initializeClient(accessToken?: string): Promise<GoogleGenAI> {
        if (accessToken) {
            this.client = new GoogleGenAI({ accessToken });
        } else {
            this.client = new GoogleGenAI({ apiKey: API_KEY });
        }
        return this.client;
    }
}

// 2. 함수 시그니처 유지
export const generateProductImages = async (
    category: Category,
    formData: Record<string, string | File>,
    numImages: number,
    onProgress: (current: number, total: number) => void
): Promise<string[]> => {
    // 내부 구현만 변경, 외부 인터페이스 동일
    const ai = await geminiClientManager.getClient();
    // ... 기존 로직 그대로
};
```

## 🧪 **테스트 가이드**

### 1. 단위 테스트 준비
```typescript
// tests/geminiService.test.ts (예시)
import { fileToGenerativePart } from '../services/geminiService';

describe('geminiService', () => {
    test('fileToGenerativePart converts file correctly', async () => {
        const mockFile = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
        const result = await fileToGenerativePart(mockFile);

        expect(result.inlineData.mimeType).toBe('image/jpeg');
        expect(result.inlineData.data).toBeDefined();
    });
});
```

### 2. API 연결 테스트
```typescript
// 개발자 콘솔에서 실행 가능한 테스트
const testAPIConnection = async () => {
    try {
        const { GoogleGenAI } = await import('@google/genai');
        const ai = new GoogleGenAI({ apiKey: 'your-api-key' });

        // 간단한 텍스트 생성 테스트
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: 'Hello, API test!'
        });

        console.log('API 연결 성공:', response.text);
    } catch (error) {
        console.error('API 연결 실패:', error);
    }
};
```

## 📚 **관련 문서**

### 내부 문서
- [시스템 아키텍처](../development/architecture.md) - 전체 시스템 구조
- [API 분석 보고서](analysis.md) - 현재 구현 상태 검증
- [에러 처리 가이드](error-handling.md) - 상세 에러 처리 방법

### 외부 참조
- [Google GenAI SDK 문서](https://ai.google.dev/tutorials/web_quickstart)
- [Gemini API 공식 문서](https://ai.google.dev/docs/gemini_api_overview)
- [FileReader API 문서](https://developer.mozilla.org/en-US/docs/Web/API/FileReader)

---

**🤖 API 통합 정보**
- **작성일**: 2025-09-22
- **현재 API 버전**: Gemini 2.5 Flash Image Preview
- **SDK 버전**: @google/genai latest
- **문서 버전**: v1.0