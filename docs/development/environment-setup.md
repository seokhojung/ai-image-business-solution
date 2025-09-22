# 개발 환경 설정

## 📋 **개요**

AI 비즈니스 솔루션 개발 환경을 처음부터 설정하는 완전한 가이드입니다. 새로운 개발자나 다른 환경에서 프로젝트를 시작할 때 참조하세요.

## 🛠️ **필수 요구사항**

### 시스템 요구사항
```bash
Node.js: >= 18.0.0 (LTS 권장)
npm: >= 8.0.0 (Node.js와 함께 설치됨)
Git: 최신 버전
Code Editor: VS Code 권장
```

### 권장 브라우저
```bash
개발용:
- Chrome/Edge: 최신 버전 (DevTools 최적화)
- Firefox: 최신 버전

테스트용:
- Safari: 최신 버전 (WebKit 테스트)
- 모바일 브라우저 시뮬레이션
```

## 🚀 **단계별 설정 가이드**

### 1단계: Node.js 및 도구 설치

#### Windows
```bash
# Node.js 공식 사이트에서 LTS 버전 다운로드
https://nodejs.org/

# 또는 Chocolatey 사용
choco install nodejs

# 설치 확인
node --version
npm --version
```

#### macOS
```bash
# Homebrew 사용
brew install node

# 또는 공식 인스톨러 사용
https://nodejs.org/

# 설치 확인
node --version
npm --version
```

#### Linux (Ubuntu/Debian)
```bash
# NodeSource 레포지토리 사용
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt-get install -y nodejs

# 설치 확인
node --version
npm --version
```

### 2단계: 프로젝트 클론 및 의존성 설치

```bash
# 1. 프로젝트 클론
git clone [repository-url]
cd ai-business-solution-for-the-self-employed

# 2. 프로젝트 구조 확인
ls -la
# 다음 파일들이 있어야 함:
# - package.json
# - vite.config.ts
# - tsconfig.json
# - tailwind.config.js

# 3. 의존성 설치
npm install

# 4. 설치 확인
npm list --depth=0
```

### 3단계: 환경 변수 설정

#### Google Gemini API 키 발급
1. [Google AI Studio](https://ai.google.dev/) 접속
2. Google 계정으로 로그인
3. "Get API Key" 클릭
4. 새 프로젝트 생성 또는 기존 프로젝트 선택
5. API 키 복사

#### 환경 변수 파일 생성
```bash
# 1. 환경 변수 파일 생성
cp .env.example .env.local
# 또는 수동 생성
touch .env.local

# 2. 환경 변수 설정
echo "VITE_GEMINI_API_KEY=your_api_key_here" > .env.local
```

#### .env.local 파일 내용 예시
```bash
# Google Gemini API 키 (필수)
VITE_GEMINI_API_KEY=AIzaSyC...your-actual-api-key-here

# 참고: vite.config.ts에서 GEMINI_API_KEY도 읽음 (호환성)
GEMINI_API_KEY=AIzaSyC...your-actual-api-key-here

# 개발 환경 설정 (선택적)
VITE_DEV_MODE=true
VITE_LOG_LEVEL=debug
```

**중요 사항:**
- `VITE_GEMINI_API_KEY`: geminiService.ts에서 직접 사용
- `GEMINI_API_KEY`: vite.config.ts에서 process.env로 노출 (라인 10-11)
- 안전을 위해 두 변수 모두 설정 권장

#### 환경 변수 검증
```bash
# API 키 형식 확인
echo $VITE_GEMINI_API_KEY | grep "AIza"
# 또는 Windows에서
echo %VITE_GEMINI_API_KEY% | findstr "AIza"
```

## 🔒 **API 키 보안 가이드**

### 중요 보안 원칙
⚠️ **절대 하지 말아야 할 것들**:
- API 키를 코드에 직접 하드코딩
- 공개 레포지토리에 API 키 커밋
- API 키를 이메일이나 메신저로 공유
- 스크린샷에 API 키 노출

### 안전한 API 키 관리

#### 1. 환경 변수 파일 보안
```bash
# .gitignore 파일에 환경 변수 파일 추가 (이미 설정됨)
.env.local
.env.*.local

# 파일 권한 설정 (Linux/macOS)
chmod 600 .env.local

# 환경 변수 파일 백업 시 주의
# 백업 파일도 .gitignore에 추가
.env.backup
.env.local.backup
```

#### 2. API 키 사용량 모니터링
Google AI Studio에서 정기적으로 확인해야 할 사항:
- **사용량 추적**: 일일 요청 수 모니터링
- **비정상적 사용**: 예상보다 높은 사용량 감지
- **IP 제한**: 가능한 경우 특정 IP에서만 사용하도록 제한

#### 3. API 키 교체 주기
```bash
# 정기적 교체 권장 (3-6개월)
# 1. Google AI Studio에서 새 API 키 생성
# 2. .env.local 파일 업데이트
# 3. 개발 서버 재시작
# 4. 구 API 키 비활성화

# 보안 사고 발생 시 즉시 교체
# 1. Google AI Studio에서 구 키 즉시 비활성화
# 2. 새 API 키로 교체
# 3. 사용량 로그 확인
```

#### 4. 개발팀 내 API 키 공유
```bash
# 팀 내 안전한 공유 방법
# 1. 각자 개인 API 키 사용 (권장)
# 2. 비밀번호 관리 도구 사용 (1Password, Bitwarden 등)
# 3. 팀 전용 프로젝트 생성 후 팀원 초대

# 절대 사용하지 말 것
# ❌ Slack, Discord 등 메신저
# ❌ 이메일
# ❌ 공유 문서 (Google Docs, Notion 등)
# ❌ 코드 주석
```

#### 5. 프로덕션 환경 보안
```bash
# 프로덕션 배포 시 주의사항
# 1. 환경 변수는 배포 플랫폼에서 안전하게 설정
# 2. Vercel 환경 변수 설정 예시:
#    - Settings > Environment Variables
#    - VITE_GEMINI_API_KEY = [실제 키]
#    - Environment: Production

# 3. 로컬 .env.local 파일이 배포되지 않는지 확인
npm run build  # .env.local은 빌드에 포함되지 않음
```

### API 키 노출 시 대응 방법
1. **즉시 조치** (5분 이내):
   - Google AI Studio에서 해당 API 키 비활성화
   - 새로운 API 키 생성 및 교체

2. **피해 평가** (30분 이내):
   - 사용량 로그 확인
   - 비정상적인 요청 패턴 분석
   - 노출 경로 파악 및 차단

3. **재발 방지**:
   - 노출 원인 분석 및 개선
   - 팀 내 보안 교육 강화
   - 모니터링 시스템 구축

### 4단계: 개발 서버 시작

```bash
# 개발 서버 시작
npm run dev

# 성공 시 다음과 같은 출력이 나타남:
#   VITE v4.x.x  ready in xxx ms
#   ➜  Local:   http://localhost:5173/
#   ➜  Network: use --host to expose
```

#### 브라우저에서 확인
1. http://localhost:5173 접속
2. 카테고리 선택 화면이 정상적으로 표시되는지 확인
3. 브라우저 개발자 도구(F12)에서 에러 없는지 확인

## 🔧 **추가 도구 설정**

### VS Code 확장 프로그램 (권장)
```json
// .vscode/extensions.json
{
  "recommendations": [
    "bradlc.vscode-tailwindcss",           // Tailwind CSS 지원
    "ms-vscode.vscode-typescript-next",    // TypeScript 고급 지원
    "esbenp.prettier-vscode",              // 코드 포맷팅
    "ms-vscode.vscode-eslint",             // ESLint 린팅
    "formulahendry.auto-rename-tag",       // HTML/JSX 태그 자동 리네임
    "christian-kohler.path-intellisense",  // 경로 자동완성
    "ms-vscode.vscode-json"                // JSON 지원
  ]
}
```

### VS Code 설정
```json
// .vscode/settings.json
{
  "typescript.preferences.importModuleSpecifier": "relative",
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "tailwindCSS.includeLanguages": {
    "typescript": "typescript",
    "typescriptreact": "typescriptreact"
  },
  "files.associations": {
    "*.css": "tailwindcss"
  }
}
```

### Git 설정
```bash
# Git 사용자 정보 설정 (프로젝트별)
git config user.name "Your Name"
git config user.email "your.email@example.com"

# 커밋 메시지 템플릿 (선택적)
git config commit.template .gitmessage
```

## 🧪 **개발 환경 검증**

### 자동 검증 스크립트
```bash
# package.json에 검증 스크립트 추가 (이미 있을 수 있음)
npm run check

# 수동 검증
npm run build      # 빌드 성공 확인
npm run preview    # 프로덕션 빌드 미리보기
npx tsc --noEmit   # TypeScript 타입 체크
```

### 기능별 테스트
```bash
1. 카테고리 선택:
   - 21개 카테고리가 모두 표시되는지
   - 카테고리 클릭 시 다음 단계로 이동하는지

2. 이미지 업로드:
   - 파일 선택이 정상적으로 작동하는지
   - 지원 형식 (JPG, PNG, WebP) 확인
   - 파일 크기 제한 (10MB) 확인

3. API 연결:
   - 브라우저 콘솔에서 API 키 로딩 확인
   - "API_KEY loaded: AIza..." 메시지 확인

4. 다국어 지원:
   - 언어 전환 버튼 작동 확인
   - 한국어/영어/일본어 모두 정상 표시 확인
```

## 🐛 **일반적인 문제 해결**

### 1. npm install 실패
```bash
문제: 의존성 설치 중 오류
해결책:
1. Node.js 버전 확인 (18+ 필요)
2. npm 캐시 정리: npm cache clean --force
3. node_modules 삭제 후 재설치:
   rm -rf node_modules package-lock.json
   npm install
```

### 2. API 키 인식 안됨
```bash
문제: "VITE_GEMINI_API_KEY environment variable is not set"
해결책:
1. .env.local 파일 존재 확인
2. 파일 이름 정확히 확인 (.env.local, .env가 아님)
3. VITE_ 접두사 확인
4. API 키 형식 확인 (AIza로 시작)
5. 개발 서버 재시작: npm run dev
```

### 3. TypeScript 오류
```bash
문제: TypeScript 컴파일 오류
해결책:
1. TypeScript 버전 확인: npx tsc --version
2. 타입 정의 파일 확인: src/vite-env.d.ts
3. 수동 타입 체크: npx tsc --noEmit
4. VS Code TypeScript 재시작: Ctrl+Shift+P > "TypeScript: Restart TS Server"
```

### 4. Tailwind CSS 스타일 미적용
```bash
문제: CSS 클래스가 적용되지 않음
해결책:
1. Tailwind 설정 확인: tailwind.config.js
2. CSS 파일 확인: src/index.css
3. PostCSS 설정 확인: postcss.config.js
4. 브라우저 캐시 삭제: Ctrl+Shift+R
```

### 5. 개발 서버 포트 충돌
```bash
문제: Port 5173 already in use
해결책:
1. 다른 포트 사용: npm run dev -- --port 3000
2. 기존 프로세스 종료: lsof -ti:5173 | xargs kill -9
3. vite.config.ts에서 포트 변경:
   server: { port: 3000 }
```

## 🔄 **개발 워크플로우**

### 일반적인 개발 순서
```bash
1. 개발 서버 시작: npm run dev
2. 브라우저에서 실시간 확인: http://localhost:5173
3. 코드 수정 및 저장 (HMR 자동 적용)
4. 타입 체크: npx tsc --noEmit
5. 빌드 테스트: npm run build
6. 커밋 전 최종 확인: npm run preview
```

### 브랜치 관리
```bash
# 새 기능 개발
git checkout -b feature/new-feature
git add .
git commit -m "feat: add new feature"

# 메인 브랜치에 병합
git checkout main
git merge feature/new-feature
```

## 📊 **성능 모니터링**

### 개발 도구 활용
```bash
1. Chrome DevTools:
   - Network 탭: API 요청 모니터링
   - Performance 탭: 렌더링 성능 분석
   - Console 탭: 에러 및 로그 확인

2. Vite 개발 서버:
   - HMR 성능 모니터링
   - 빌드 시간 측정
   - 번들 크기 분석
```

### 빌드 분석
```bash
# 번들 크기 분석
npm run build
npm run preview

# 상세 분석 (필요시 도구 설치)
npx vite-bundle-analyzer dist
```

## 📚 **추가 리소스**

### 공식 문서
- [Vite 공식 문서](https://vitejs.dev/)
- [React 공식 문서](https://react.dev/)
- [TypeScript 공식 문서](https://www.typescriptlang.org/)
- [Tailwind CSS 공식 문서](https://tailwindcss.com/)

### 프로젝트별 문서
- [시스템 아키텍처](architecture.md) - 전체 시스템 구조 이해
- [배포 가이드](deployment.md) - 프로덕션 배포 방법
- [API 문서](../api/README.md) - Gemini API 통합 정보

---

**🛠️ 환경 설정 정보**
- **작성일**: 2025-09-22
- **Node.js 최소 버전**: 18.0.0
- **테스트 완료 환경**: Windows 11, macOS Sonoma, Ubuntu 22.04
- **문서 버전**: v1.0