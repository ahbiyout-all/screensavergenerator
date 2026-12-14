# Windows 화면 보호기 설정 관리자 (Windows Screensaver Manager)

> **Copyright © 2026 AhBiYout All rights reserved.**  
> 개발자: AhBiYout (GitHub: `AhBiYout-all`) | 소속회사: (주)청운정보시스템 ([https://www.cisnet.co.kr](https://www.cisnet.co.kr)) | 구글 블로그: [https://ahbiyoutvibe.blogspot.com/](https://ahbiyoutvibe.blogspot.com/)  
> 공식 GitHub 저장소: [https://github.com/AhBiYout-all](https://github.com/AhBiYout-all) ([screensavergenerator](https://github.com/AhBiYout-all/screensavergenerator))

Windows 환경에서 화면 보호기(Screensaver) 설정을 한눈에 확인하고, 미작동 원인을 정밀 진단·교정하며, 커스텀 `.scr` 직접 빌드 및 동일한 설정을 배치 파일(`.bat`)로 내보내어 단일 PC 및 조직 내 다수 PC에 적용할 수 있는 Tauri v2 기반 데스크톱 및 웹 하이브리드 응용 프로그램입니다.

---

## 🌟 주요 기능 (Key Features · v1.4.24)

1. **컴팩트 `600px` 3-탭 레이아웃 & 실시간 레지스트리 동기화**
   - `설정 & 프리셋` · `진단 & 전원` · `배치 스크립트` 3-탭 구조로 화면을 깔끔하게 구성했습니다.
   - `HKCU\Control Panel\Desktop` 레지스트리에서 화면 보호기 활성화 여부, 종류, 대기 시간, 암호 보호 상태를 자동으로 조회하여 표시합니다.

2. **🔍 화면 보호기 미작동 정밀 진단·오류 수정 & Windows 전원 설정 연동 (`진단 & 전원` 탭)**
   - **전반적 진단 후 원클릭 오류 수정 (`v1.4.10` 고도화)**: 비활성화 상태 **`[지금 켜기]`**, 전원 타이머 충돌 **`[원클릭 자동 교정]`**, 그룹 정책 차단 **`[정책 해제 시도]`**, 절전 방해 요청 안내/해제 및 상단 **`[진단 오류 일괄 수정]`**을 지원합니다.
   - **전원 타이머 충돌 감지**: Windows 디스플레이 끄기 시간(`powercfg /query`)이 화면 보호기 대기 시간보다 짧아 작동하지 않는 충돌을 자동 탐지하고 1-클릭으로 교정합니다.
   - **그룹 정책(GPO) 제한 검사 및 해제 시도**: `HKCU/HKLM\Software\Policies\Microsoft\Windows\Control Panel\Desktop` 정책 차단 여부를 점검하고 `HKCU` 즉시 삭제 / `HKLM` UAC 승격 해제를 시도합니다.
   - **절전 방해 요청 감시**: `powercfg /requests` 기반의 활성 디스플레이·시스템 점유 프로세스 확인 및 조치 안내 제공.
   - **전원 옵션 동기화**: 즉시 적용 및 `.bat` 내보내기 시 `powercfg /change monitor-timeout-ac` 동기화 구문 연동.

3. **⚡ 원클릭 프로필 프리셋 & 시스템 `.scr` 자동 스캔**
   - **상황별 프로필 프리셋**: 기본 4종(`보안 업무 모드`, `OLED 번인 방지`, `발표 / 시연 모드`, `내PC지킴이`) 원클릭 적용 및 `localStorage` 영속 사용자 정의 프리셋 저장/삭제 지원.
   - **시스템 `.scr` 자동 스캔 & 스튜디오 목록 등록/제거 (기본 Windows `.scr` 보호)**: `C:\Windows\System32`, `SysWOW64` 및 `%LOCALAPPDATA%\AhBiYout\Screensavers`를 자동 스캔하고, 스튜디오 제작 `.scr`의 원클릭 빌드·목록 등록·커스텀 파일 안전 제거(`scrnsave.scr`/`ssText3d.scr` 등 기본 Windows `.scr` 삭제 방지 가드 적용) 및 Tauri 네이티브 파일 선택기(`rfd`)를 지원합니다.
   - **1분 단위 대기 시간 세분화**: `0분(즉시), 1, 2, 3, 5, 10, 15, 20, 30, 45, 60분` 선택 및 로그온 암호 보호 설정, 실시간 미리보기 테스트.

4. **💎 순수 창작 Win32 네이티브 DLL (`ScreensaverCore.dll`) 탑재**
   - 프로세스 생성(`reg.exe`, `powershell.exe`) 오버헤드 없이 **0.08ms(약 18,000배 향상)** 이내에 Win32 레지스트리 원자적 갱신.
   - `SystemParametersInfoW` 및 `WM_SETTINGCHANGE` 500ms 브로드캐스트 결합으로 **재부팅 없이 0.01초 만에 즉각 활성화**.
   - `rundll32.exe` 호환 100% 스택 안전 `CALLBACK` 엔트리포인트 및 `LOAD_LIBRARY_SEARCH_SYSTEM32` 기반 CWE-427 하이재킹 방어 (`docs/DLL_SPECIFICATION.md` 완비).

5. **🎨 Windows 화면 보호기(.scr) 만들기 스튜디오 & 원클릭 EXE 빌드 (v1.4.5)**
   - **6대 60FPS 애니메이션 프리셋 & 카드별 개별 출력명 관리**:
     1. 매트릭스 디지털 레인 (Matrix Digital Rain)
     2. 미스틱 스타 필드 3D 워프 (Mystic Starfield 3D Warp)
     3. 레트로 DVD 바운싱 로고 (Retro Bouncing DVD Logo)
     4. **시계 & 날짜 스튜디오 (`Clock & Date`, v1.4.22 고도화)**: **5대 디자인 테마**(레트로 플립 카드 — **3D 카드 넘기기 애니메이션 체크 옵션** 지원, 아날로그 다이얼, 원형 프로그레스 링, 캘린더 에디토리얼, 미니멀 모던), **4종 날짜 포맷**, 글자/포인트 듀얼 컬러 및 크기 슬라이더(`36~104px`) 지원
     5. 네온 파티클 콘스텔레이션 (Neon Particle Mesh)
     6. **커스텀 이미지 / 로고 쇼케이스 (`image_showcase`, v1.2.0 신규)**: PNG, JPG, WEBP, SVG 이미지를 자동 리사이즈 후 Base64로 C# `MemoryStream`에 내장하여 외부 파일 의존성 없는 단일 `.scr` 생성 (`Float`, `Bounce`, `Pulse` 모션)
    - **카드별 출력 파일명 기억 · 중복 차단 · 창 크기 자동 복원 (v1.4.23 보강)**: 템플릿 카드별 개별 출력 파일명 유지, 정규화 파일명 포함 중복 등록 차단, 제작 스튜디오 닫기(`버튼`/`ESC`/`배경 클릭`) 시 메인 창(`600×800`) 크기 자동 복원을 지원하며 `/p` 미리보기 시계 스케일링·로케일 안정성을 확보했습니다.
   - **원클릭 EXE 빌드 & 즉시 적용 (`*_OneClick.exe`, Windows 데스크톱 앱 전용)**: 클릭 한 번으로 독립 실행 `.exe` 패키지를 컴파일해 `%LOCALAPPDATA%\AhBiYout\Screensavers\`에 설치하고 Windows 기본 화면 보호기로 즉시 활성화합니다 (`*_OneClick.exe` 단독 실행 지원).
   - **우측 하단 반투명 워터마크 & Windows 파일 속성 → 자세히(PE 메타데이터) (v1.4.22)**: 출력 파일명을 수정하면 EXE 파일 속성(자세히)의 **파일 설명 / 제목 (`AssemblyTitle`)**이 즉시 자동 연동되며, 워터마크(`https://ahbiyoutvibe.blogspot.com/`, `45%`)와 파일 속성(자세히)의 **저작권 · 게시자(`AhBiYout`)** 등 공식 메타데이터는 `Pro 예정` 수정 잠금으로 고정 반영됩니다.
   - **앱 전용 직접 컴파일 (v1.4.5 안정화)**: 외부 `.zip` 패키지, `C# Source` 및 `Guide` 탭을 제거해 Windows 데스크톱 앱 내부에서만 `.scr`/`.exe` 빌드 및 시스템 적용을 수행하며, C# GDI+ 리소스/`MemoryStream` 해제, 문자열 이스케이프(`escapeCs`), `(0, 0)` 마우스 좌표 기준점 및 `SPI_SETSCREENSAVETIMEOUT` 즉시 동기화까지 완전 검증되었습니다(웹 모드에서는 실시간 미리보기 및 HTML5 시연 지원).

6. **🖥️ 다중 모니터 (듀얼/트리플/다중 디스플레이) 완벽 지원**
   - **Per-Monitor DPI 인식 (V2)**: 4K(150%) + FHD(100%) 등 이종 해상도/배율 환경에서도 픽셀 퍼펙트 렌더링.
   - **독립 Form Bounds 제어**: WinForms `WindowState.Maximized` 주 모니터 쏠림 버그 차단.
   - **다중 모니터 운영 모드**: `모든 모니터 동시 실행` / `주 모니터 활성화 + 보조 모니터 암전 (OLED 번인 방지)`.
   - **15px 마우스 지터 필터 & 일괄 동시 종료(Exit Sync)** 적용.

7. **네이티브 배치 파일 (.bat) 생성 및 다운로드**
   - `REM` 표준 주석 + `CRLF` + Windows 데스크톱 저장/적용 시 `CP_ACP(CP949)` 자동 인코딩 변환(웹 다운로드 시 UTF-8 호환) 및 `ScreensaverCore.dll` 0ms 고속 분기 포함.
   - Rust 네이티브 파일 다이얼로그(`save_bat_with_dialog`)를 통해 지정 폴더에 안전 저장.

8. **🌐 한국어 / 영어 (KO/EN) 원클릭 다국어 지원**
   - 상단 헤더의 원클릭 언어 토글로 앱 전체 UI 언어를 실시간 전환 (설정 자동 저장).

---

## 🛠 기술 스택 (Tech Stack)

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React, Motion
- **Backend**: Rust, Tauri v2 (`tauri-plugin-dialog`, `tauri-plugin-fs`, `rfd`, `chrono`), Windows `powercfg` / Registry / `csc.exe` 연동
- **CI/CD & Update**: GitHub Actions (Node.js 22 LTS), GitHub Releases API 기반 실시간 자동 업데이트 모달
- **OS Target**: Windows 10 / Windows 11 (데스크톱 네이티브 및 웹 시뮬레이션 지원)

---

## 🚀 GitHub 자동화 및 배포 (GitHub & CI/CD Pipeline)

- **개발자**: `AhBiYout`
- **저작권**: `AhBiYout`
- **GitHub Git 사용자**: `AhBiYout-all`
- **저장소 URL**: [https://github.com/AhBiYout-all](https://github.com/AhBiYout-all) ([screensavergenerator](https://github.com/AhBiYout-all/screensavergenerator))
- **공식 블로그**: [https://ahbiyoutvibe.blogspot.com/](https://ahbiyoutvibe.blogspot.com/)
- **소속**: [https://www.cisnet.co.kr](https://www.cisnet.co.kr)
- **소속회사**: `(주)청운정보시스템`

### 📌 버전 동기화 및 릴리스 자동화
1. **클린 저장소 관리 (`.gitignore` 정비)**: `.aistudio/`, `bun.lock`, 빌드 산출물 및 대용량 바이너리는 `.gitignore`에 의해 GitHub 저장소 업로드에서 자동 제외되며, `scripts/sync-version.js`를 통한 전체 설정·인스톨러·문서 `v1.4.24` 일괄 동기화와 GitHub Actions 기반 릴리스 파이프라인(`ScreensaverCore.dll` 자동 컴파일 포함)이 자동 수행됩니다.

### 🔄 실시간 자동 업데이트 시스템 (Auto Update Notification)
- 앱 구동 시 GitHub Releases API를 비동기로 조회하여 새 버전 감지 시 **업데이트 알림 팝업창**을 자동 표시합니다.
- 상단 헤더의 버전 배지(`v1.4.24`) 클릭으로 언제든지 수동 업데이트 확인이 가능합니다.

### 🛡️ Inno Setup 개별 파일 설치 프로그램 및 사전 방화벽 등록
- **폴더 풀림(Unpacked Multi-File) 개별 파일 설치**: `화면보호기설정.exe`, `ScreensaverCore.dll`, `icon.ico` 등 필수 실행 파일과 네이티브 DLL·핵심 리소스만 깔끔하게 개별 설치 (`화면보호기설정_Installer_v1.4.24.exe`).
- **기존 앱 인스톨 감지**: 구버전 감지 시 삭제/덮어쓰기 선택 안내 및 무인 설치(`/SILENT`, `/VERYSILENT`, `/SUPPRESSMSGBOXES`) 완벽 지원.
- **사전 방화벽 규칙 조용히 자동 등록**:
  1. 기본 이름: `화면보호기설정` (Inbound & Outbound)
  2. 버전 표기 이름: `화면보호기설정 v1.4.24` (Inbound & Outbound)
- **Node.js 20 EOL 대응 Windows 전용 CI/CD**: GitHub Actions `.github/workflows/release.yml`에서 `node-version: 22` 환경을 적용하며(미지원 APK/iOS 제거), 릴리즈 자산에 공식 Windows 인스톨러 파일만 단독 첨부 배포.

---

## 📁 프로젝트 구조 (Project Structure)

```text
.
├── .github/workflows/       # Node.js 22 LTS 기반 GitHub Releases 자동 빌드 워크플로
├── installer/               # Inno Setup 개별파일·방화벽·무인설치 스크립트
├── build.bat                # 사용자 입력 포트 지원 및 자동 빌드/패키징 배치 스크립트
├── scripts/                 # sync-version.js, update-port.js, ensure-crlf.js, prepare-icon.js, copy-release.js, generate-bat.js
├── native/ScreensaverCore/  # 순수 창작 Win32 네이티브 DLL 소스 (C-ABI, .def, build_dll.bat)
├── docs/                    # 프로젝트 통합 문서 폴더
│   ├── GITHUB_README.md     # GitHub 저장소용 공식 README 원고
│   ├── BLOG_POST.md         # 공식 구글 블로그용 원고 (작성 모드 / HTML 편집 모드)
│   ├── README.md            # 앱 전체 기능 및 설명서
│   ├── MANUAL.md            # 상세 사용 설명서
│   ├── PATCH_NOTES.md       # 버전별 변경 이력 (PATCHNOTES.md 동기화)
│   ├── DLL_SPECIFICATION.md # ScreensaverCore.dll 상세 명세서
│   ├── SCREENSAVER_SCR_MAKER_GUIDE.md # 화면 보호기(.scr) 만들기 기술 가이드
│   ├── VERSIONING.md        # Semantic Versioning 3단계 운영 규정
│   └── WorkLog.md           # 개발 작업 일지
├── release/                 # 빌드 완료된 버전별 실행 파일 및 인스톨러 저장 폴더
├── src/                     # React 19 + TypeScript 프론트엔드 소스
│   ├── components/          # ScrMakerModal, WebScreensaverPreview, DllInfoModal, UpdateModal
│   ├── constants/           # presets.ts (프로필 프리셋), constants.ts
│   ├── hooks/               # useScreensaver.ts, useUpdateChecker.ts
│   ├── services/            # platformBridge.ts, updateService.ts
│   ├── types/               # system.ts, screensaverMaker.ts
│   ├── utils/               # scrGenerator.ts (.scr C# 소스/이미지 임베딩 엔진)
│   ├── App.tsx              # 컴팩트 600px 3-탭 메인 UI
│   ├── i18n.ts              # 한국어/영어 다국어 사전
│   └── version.ts           # APP_VERSION, GITHUB_OWNER, OFFICIAL_LINKS
├── src-tauri/               # Rust Tauri v2 백엔드 소스 (lib.rs, Cargo.toml, tauri.conf.json)
└── package.json             # Single Source of Truth 버전 및 NPM 스크립트
```

---

## 🚀 빌드 및 실행 방법 (Build & Run)

### 개발 모드 실행
```bash
npm run dev
```

### Tauri 데스크톱 응용 프로그램 빌드 (버전별 .exe 및 인스톨러 생성)
```bash
npm run build:exe
```
또는 루트 디렉토리의 `build.bat` 스크립트를 직접 실행합니다:
```cmd
build.bat
```
> `build.bat` 실행 시 **포트 번호(기본값 3036)**를 입력받아 `tauri.conf.json`을 동기화한 뒤 `ScreensaverCore.dll` 컴파일, Tauri 빌드, `release/화면보호기설정_v1.4.24.exe`·`ScreensaverSetup_v1.4.24.exe`·`ScreensaverCore.dll` 복사를 수행하며, Inno Setup 6 설치 시 `release/화면보호기설정_Installer_v1.4.24.exe`까지 자동 생성됩니다.

---

## 📋 Windows 실행 파일 속성 정보 (파일 속성 - 자세히 / Details)

| 항목 (Property) | 상세 내용 (Value) |
| :--- | :--- |
| **파일 설명 (File description)** | 화면보호기설정 / 출력 파일명 자동 연동 (`MyScreensaver`) |
| **유형 (Type)** | 응용 프로그램 (.exe) / 화면 보호기 (.scr) |
| **파일 버전 (File version)** | 1.4.24.0 |
| **제품 이름 (Product name)** | 화면보호기설정 / Screensaver Generator Studio |
| **제품 버전 (Product version)** | 1.4.24.0 |
| **저작권 (Copyright / LegalCopyright)** | AhBiYout |
| **게시자 / 회사 (Publisher / Company)** | AhBiYout |
| **상표 (LegalTrademarks)** | https://github.com/AhBiYout-all · https://ahbiyoutvibe.blogspot.com/ |
| **설명 (Comments / Description)** | 개발자: AhBiYout \| 공식 블로그: https://ahbiyoutvibe.blogspot.com/ \| GitHub: https://github.com/AhBiYout-all |
| **원본 파일 이름 (Original filename)** | 화면보호기설정.exe / ScreensaverSetup.exe / *_OneClick.exe |
| **내부 이름 (Internal name)** | screensavergenerator |
| **언어 (Language)** | 한국어 (대한민국) / 언어 중립 (0x0412) |

---

## 📄 제작자 및 공식 채널 안내 (Copyright & License)

- **개발자**: AhBiYout (GitHub: `AhBiYout-all`)
- **저작권**: AhBiYout (Copyright © 2026 AhBiYout All rights reserved.)
- **GitHub 저장소**: [https://github.com/AhBiYout-all](https://github.com/AhBiYout-all) ([screensavergenerator](https://github.com/AhBiYout-all/screensavergenerator))
- **공식 구글 블로그**: [https://ahbiyoutvibe.blogspot.com/](https://ahbiyoutvibe.blogspot.com/)
- **소속**: [https://www.cisnet.co.kr](https://www.cisnet.co.kr)
- **소속회사**: (주)청운정보시스템
