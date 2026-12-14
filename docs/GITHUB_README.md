# Windows 화면 보호기 설정 관리자 (Windows Screensaver Manager)

[![Version](https://img.shields.io/badge/Version-v1.4.24-2563eb?style=flat-square)](https://github.com/AhBiYout-all/screensavergenerator/releases/latest)
[![Platform](https://img.shields.io/badge/Platform-Windows%2010%20%2F%2011%20(x64)-0078D6?style=flat-square&logo=windows)](https://github.com/AhBiYout-all/screensavergenerator)
[![Stack](https://img.shields.io/badge/Built%20With-Tauri%20v2%20%7C%20React%2019%20%7C%20Rust-0f172a?style=flat-square)](https://github.com/AhBiYout-all/screensavergenerator)
[![CI/CD](https://img.shields.io/badge/GitHub%20Actions-Node.js%2022%20LTS-16a34a?style=flat-square&logo=githubactions)](https://github.com/AhBiYout-all/screensavergenerator/actions)

> **Windows 10/11 화면 보호기(Screensaver) 원클릭 제어, 미작동 원인 진단 & 전원 타이머 연동, 다중 모니터 대응 커스텀 `.scr`/`.exe` 직접 빌드 스튜디오, 무설치 배포용 `.bat` 배치 파일 생성기**

- **개발자**: AhBiYout ([GitHub: AhBiYout-all](https://github.com/AhBiYout-all))
- **저작권**: AhBiYout
- **GitHub 저장소**: [https://github.com/AhBiYout-all](https://github.com/AhBiYout-all) ([screensavergenerator](https://github.com/AhBiYout-all/screensavergenerator))
- **공식 구글 블로그**: [https://ahbiyoutvibe.blogspot.com/](https://ahbiyoutvibe.blogspot.com/)
- **소속**: [https://www.cisnet.co.kr](https://www.cisnet.co.kr)
- **소속회사**: (주)청운정보시스템

---

## 📌 목차 (Table of Contents)

1. [프로젝트 소개](#-프로젝트-소개)
2. [v1.4.24 핵심 기능](#-v1424-핵심-기능)
3. [지원 화면 보호기 & 스튜디오 템플릿](#-지원-화면-보호기--스튜디오-템플릿)
4. [공식 설치 프로그램 (Inno Setup) 및 방화벽·무인 설치](#-공식-설치-프로그램-inno-setup-및-방화벽무인-설치)
5. [실시간 자동 업데이트 및 GitHub CI/CD 파이프라인](#-실시간-자동-업데이트-및-github-cicd-파이프라인)
6. [개발 환경 실행 및 빌드 방법](#-개발-환경-실행-및-빌드-방법)
7. [프로젝트 및 문서 구조](#-프로젝트-및-문서-구조)
8. [제작자 및 공식 채널 안내](#-제작자-및-공식-채널-안내)

---

## 📖 프로젝트 소개

Windows 11에서 구형 제어판(`desk.cpl`) 접근이 번거로워지고, 디스플레이 끄기 전원 타이머나 그룹 정책(GPO)·백그라운드 프로세스 때문에 **화면 보호기가 정상 작동하지 않는 문제**를 한 번에 진단하고 해결할 수 있는 **Tauri v2 + React 19 + Win32 Native DLL** 기반 데스크톱 유틸리티입니다.

단순 설정 변경을 넘어, 사내 전산실·학교·관공서 일괄 배포를 위한 **`.bat` 배치 스크립트 자동 생성**과 **60FPS 애니메이션 및 커스텀 로고 이미지를 내장한 독립 `.scr` 실행 파일 직접 빌드 스튜디오**까지 올인원으로 제공합니다.

---

## ✨ v1.4.24 핵심 기능

### 1. 컴팩트 `600px` 3-탭 워크스페이스 & 실시간 상태 동기화
- **3-탭 구조**: `설정 & 프리셋` · `진단 & 전원` · `배치 스크립트`로 핵심 기능을 직관적으로 분리
- **실시간 레지스트리 파싱**: `HKCU\Control Panel\Desktop`의 활성화 여부, `.scr` 경로, 대기 시간(`0, 1, 2, 3, 5, 10, 15, 20, 30, 45, 60분`), 로그온 암호 잠금 상태를 즉시 조회 및 반영
- **KO / EN 원클릭 다국어 전환**: 상단 헤더에서 한국어와 영어를 실시간 전환하며 로컬 스토리지에 저장

### 2. 화면 보호기 미작동 정밀 진단·오류 수정 & Windows 전원 설정 연동 (`진단 & 전원` 탭)
- **진단 후 원클릭 오류 수정 & 일괄 수정 (`v1.4.10`)**: 화면 보호기 꺼짐 **`[지금 켜기]`**, 전원 타이머 충돌 **`[원클릭 자동 교정]`**, 그룹 정책(GPO) 차단 **`[정책 해제 시도]`**, 절전 방해 프로세스 조치 안내 및 상단 **`[진단 오류 일괄 수정]`**을 지원합니다.
- **전원 타이머 충돌 자동 탐지 및 교정**: Windows 디스플레이 끄기 시간(`powercfg /query`)이 화면 보호기 대기 시간보다 짧아 보호기가 실행되지 못하는 충돌을 감지하고 교정합니다.
- **그룹 정책(GPO) 제한 검사 및 해제 시도**: `HKCU/HKLM\Software\Policies\Microsoft\Windows\Control Panel\Desktop` 차단 정책을 점검하고 `HKCU` 즉시 삭제 및 `HKLM` UAC 승격 해제를 시도합니다.
- **절전 방해 요청 감시**: `powercfg /requests` 기반 활성 디스플레이·시스템 점유 프로세스 실시간 목록화 및 해결 방법 안내
- **전원 타이머 동기화**: 즉시 적용 및 `.bat` 내보내기 시 `powercfg /change monitor-timeout-ac` 자동 연동 옵션 제공

### 3. 원클릭 프로필 프리셋 & 시스템 `.scr` 자동 스캔
- **기본 4종 프로필 프리셋**: `보안 업무 모드`, `OLED 번인 방지`, `발표 / 시연 모드`, `내PC지킴이` 원클릭 적용
- **사용자 정의 프리셋**: 나만의 설정 조합을 이름별로 저장·불러오기·삭제 (`localStorage` 영속 보관)
- **시스템 `.scr` 스캐너**: `C:\Windows\System32` 및 `SysWOW64` 내 설치된 `.scr` 파일을 자동 탐색하고 네이티브 파일 선택창(`rfd`)으로 절대 경로 등록

### 4. 앱 내 원클릭 빌드 패키지 `.exe`, 출력 파일명 ↔ 파일 제목 연동 & 안정화 (v1.4.5)
- **스튜디오 `.scr` 목록 원클릭 빌드·영구 등록·제거 & 미리보기 (`v1.4.18 ~ v1.4.23`)**: `[현재 화면 보호기 목록에 추가]` 클릭 즉시 `%LOCALAPPDATA%\AhBiYout\Screensavers\`에 실제 `.scr`을 빌드·등록(관리자 권한 시 `System32` 동시 복사 및 제거 시 동시 정리)하고 `localStorage` 영속화, 드롭다운 하단 칩 제거(`×`, 프론트엔드·Rust 백엔드 이중 기본 Windows `.scr` 삭제 보호 가드 적용), 카드별 개별 출력 파일명 & 정규화 중복 금지, 스튜디오 닫기(`버튼`/`ESC`/`배경 클릭`) 시 메인 창(`600×800`) 크기 복원, `/p <HWND>` 시계 축소 미리보기·`CultureInfo.InvariantCulture`·`.bat` CP949/`REM` 호환성 보강을 적용했습니다.
- **앱 전용 원클릭 EXE 빌드 & 즉시 적용 (`*_OneClick.exe`)**: Windows 데스크톱 앱 스튜디오에서 `[원클릭 EXE 빌드 & 적용]` 클릭 시 독립 실행형 `.exe`를 빌드해 `%LOCALAPPDATA%\AhBiYout\Screensavers\`에 자동 설치하고 레지스트리·Win32 API(`SPI_SETSCREENSAVETIMEOUT` 포함)로 Windows 기본 화면 보호기 즉시 적용 (`*_OneClick.exe` 단독 더블클릭 배포 지원)
- **단순화된 앱 전용 워크플로우 & 안정화**: `.zip` 패키지 내보내기, `C# Source` 및 `Guide` 탭 없이 데스크톱 앱 내부에서만 완결되며, C# GDI+ 리소스·`MemoryStream` 해제, 문자열 이스케이프(`escapeCs`) 및 `(0, 0)` 마우스 좌표 기준점 처리가 보강되었습니다(웹 브라우저에서는 실시간 캔버스 전체화면 시연 및 HTML5 미리보기 제공).
- **출력 파일명 ↔ EXE 파일 설명/제목 자동 연동 (v1.4.3)**: 스튜디오에서 **출력 파일명**을 변경하면 Windows 파일 속성(자세히)의 **파일 설명 / 제목 (`AssemblyTitle`)**이 실시간으로 자동 동기화되어 컴파일됩니다.
- **우측 하단 반투명 워터마크 & 나머지 PE 속성 (수정 잠금 · 추후 Pro 예정)**: 공식 블로그 워터마크(`https://ahbiyoutvibe.blogspot.com/`, `45%`)와 파일 속성(자세히)의 **게시자 / 회사(`AhBiYout`)**, **저작권(`AhBiYout`)**, `AssemblyTrademark` 등 공식 메타데이터는 고정 잠금(`Pro 예정`) 상태로 컴파일됩니다.
- **시계·날짜 5종 테마 & 6대 60FPS 애니메이션 엔진 (`v1.4.22`)**: `레트로 플립 카드`(**3D 카드 넘기기 애니메이션 체크 옵션** 지원), `아날로그 다이얼`, `원형 프로그레스 링`, `캘린더 에디토리얼`, `미니멀 모던` 및 `Matrix`, `Starfield`, `DVD`, `Neon Mesh`, `커스텀 이미지 Base64 단일 바이너리 임베딩` 완벽 지원
- **다중 모니터(듀얼/트리플) 완벽 대응**: `Per-Monitor DPI v2`, `Screen.AllScreens` 개별 Bounds 배치, 보조 모니터 암전(OLED 번인 방지) 모드, 15px 마우스 지터 필터 및 일괄 종료 동기화

### 5. 순수 창작 Win32 네이티브 DLL (`ScreensaverCore.dll`) 탑재 (`v1.4.24` 자동 패키징·연동)
- `build.bat` 및 GitHub Actions에서 `ScreensaverCore.dll`을 자동 빌드해 Inno Setup 설치 폴더(`{app}`)에 필수 포함
- Win32 `LoadLibraryW`/`GetProcAddress` 로드 검증 및 `{app}\ScreensaverCore.dll` 경로 자동 치환·폴백으로 **0.08ms** 이내 원자적 레지스트리 갱신 및 **재부팅 없이 0.01초 만에 즉시 적용**
- `rundll32.exe` 100% 스택 안전 엔트리포인트 및 `LOAD_LIBRARY_SEARCH_SYSTEM32` 기반 CWE-427 하이재킹 방어

---

## 🎨 지원 화면 보호기 & 스튜디오 템플릿

| 구분 | 지원 항목 | 설명 |
|---|---|---|
| **Windows 기본 `.scr`** | 3D 텍스트, 비눗방울, 갈고리 상자, 리본, 사진, 빈 화면 | 시스템 설치 `.scr` 자동 스캔 및 경로 연동 |
| **스튜디오 템플릿 (6종)** | Matrix Rain / Starfield 3D / Bouncing DVD / Cyber Clock / Neon Mesh / **Custom Image Logo** | 60FPS GDI+ 더블 버퍼링, `/s`, `/c`, `/p <HWND>` 표준 인자 완벽 준수 |
| **멀티 모니터 모드** | 모든 모니터 동시 실행 / 주 모니터 + 보조 모니터 암전 | 이종 해상도(4K+FHD) DPI 보정 및 OLED 번인 예방 |

---

## 📦 공식 설치 프로그램 (Inno Setup) 및 방화벽·무인 설치

GitHub Releases에서 배포되는 공식 설치 파일은 **`화면보호기설정_Installer_v1.4.24.exe`**입니다.

- **폴더 풀림(Unpacked Multi-File) 개별 파일 설치**: 불필요한 문서나 단독 포터블 압축본을 배제하고 실행 파일(`화면보호기설정.exe`), 네이티브 DLL(`ScreensaverCore.dll`), 아이콘(`icon.ico`)을 깔끔하게 개별 배치
- **지능형 기존 설치 감지**: 구버전이 설치된 경우 사용자에게 `기존 버전 제거 후 새로 설치(권장)` / `덮어쓰기` / `취소` 선택 제공
- **무인(Silent) 일괄 배포 스위치 지원**:
  ```cmd
  화면보호기설정_Installer_v1.4.24.exe /VERYSILENT /SUPPRESSMSGBOXES /NORESTART
  ```
- **설치 단계 방화벽 규칙 사전 조용히 등록 (`netsh advfirewall`)**:
  - 기본 앱 이름: `화면보호기설정` (Inbound & Outbound)
  - 버전 포함 앱 이름: `화면보호기설정 v1.4.24` (Inbound & Outbound)
  - 제어판 언인스톨 시 등록된 방화벽 규칙 자동 정리

---

## 🔄 실시간 자동 업데이트 및 GitHub CI/CD 파이프라인

### 1. GitHub Releases 기반 실시간 자동 업데이트
- 앱 시작 시 `https://api.github.com/repos/AhBiYout-all/screensavergenerator/releases/latest`를 조회하여 Semantic Versioning(`compareSemver`) 비교 수행
- 신규 버전 존재 시 **업데이트 알림 팝업창** 자동 실행 (현재/최신 버전, GitHub 저장소 경로, 릴리스 노트, `[지금 업데이트]` 버튼, `[이 버전 건너뛰기]` 지원)

### 2. GitHub Actions 워크플로 (Node.js 22 LTS · Windows 전용)
- **Node.js 20 EOL(2026) 대응**: `.github/workflows/release.yml`에서 `node-version: 22` (LTS) 환경으로 Windows 전용 빌드를 수행하며, 동작하지 않는 모바일(APK/iOS) 타겟은 제거되었습니다.
- **인스톨러 단독 자산 첨부**: 릴리스 자산에는 Inno Setup으로 빌드된 공식 인스톨러(`*_Installer_v*.exe`)만 업로드됩니다.

### 3. 원클릭 버전 동기화 및 클린 저장소 관리
- `npm run version:sync` 실행 및 GitHub Actions 배포 시:
  1. `package.json` 기준 버전 동기화 (`scripts/sync-version.js` → `src/version.ts`, `tauri.conf.json`, `Cargo.toml`, `screensavergenerator-setup.iss`)
  2. `.gitignore` 기반 핵심 소스 파일 선별 관리(캐시·빌드 산출물·대용량 바이너리 제외)
  3. `v1.4.24` 버전 태그 및 `ScreensaverCore.dll` + Inno Setup 인스톨러 자동 빌드·자산 검증 수행

---

## 🛠 개발 환경 실행 및 빌드 방법

### 사전 요구 사항
- Node.js **22 LTS** 이상
- Rust Toolchain (`rustup`, `cargo`) & Windows Tauri v2 필수 도구
- Inno Setup 6 (`iscc.exe`, 공식 인스톨러 빌드 시)

### 명령어 안내
```bash
# 의존성 설치
npm install

# 웹 개발 서버 실행 (Port 3000)
npm run dev

# 버전 일괄 동기화 (package.json 기준)
npm run version:sync

# 프로덕션 웹 빌드 및 TypeScript 검증
npm run build
npm run lint

# Windows 데스크톱 앱 및 인스톨러 자동 빌드
build.bat
```

---

## 📁 프로젝트 및 문서 구조

```text
.
├── .github/workflows/release.yml        # Node.js 22 LTS 기반 GitHub Releases 자동 빌드
├── installer/screensavergenerator-setup.iss # Inno Setup 개별파일·방화벽·무인설치 스크립트
├── native/ScreensaverCore/              # 순수 창작 Win32 C-ABI DLL 소스 및 빌드 배치
├── scripts/                             # 버전 동기화(sync-version.js), CRLF 보정, 아이콘/포트 준비 스크립트
├── src/                                 # React 19 + TypeScript 프론트엔드
│   ├── components/                      # ScrMakerModal, WebScreensaverPreview, DllInfoModal, UpdateModal
│   ├── constants/                       # presets.ts (프로필 프리셋), constants.ts (.scr 목록)
│   ├── hooks/                           # useScreensaver.ts, useUpdateChecker.ts
│   ├── services/                        # platformBridge.ts (Tauri/Web 통합 브릿지), updateService.ts
│   ├── types/                           # system.ts (진단/전원), screensaverMaker.ts
│   └── utils/                           # scrGenerator.ts, clockRenderer.ts (5종 시계/날짜 렌더러)
├── src-tauri/src/lib.rs                 # Rust 백엔드 (레지스트리, powercfg 진단, csc.exe 직접 빌드)
└── docs/                                # 프로젝트 통합 문서 폴더
    ├── GITHUB_README.md                 # GitHub 저장소용 공식 README 문서
    ├── BLOG_POST.md                     # 공식 구글 블로그용 원고 (작성 모드 / HTML 모드)
    ├── README.md                        # 프로젝트 기능 개요서
    ├── MANUAL.md                        # 상세 사용자 매뉴얼
    ├── PATCH_NOTES.md / PATCHNOTES.md   # 버전별 전체 패치노트 (v1.0.0 ~ v1.4.24)
    ├── VERSIONING.md                    # Semantic Versioning 3단계 버전 관리 규정
    ├── DLL_SPECIFICATION.md             # ScreensaverCore.dll 기술 명세서
    ├── SCREENSAVER_SCR_MAKER_GUIDE.md   # 커스텀 .scr 및 다중 모니터 개발 가이드
    └── WorkLog.md                       # 개발 작업 일지
```

---

## 🌐 제작자 및 공식 채널 안내

- **개발자**: `AhBiYout`
- **저작권**: `AhBiYout` (Copyright © 2026 AhBiYout All rights reserved.)
- **GitHub 저장소**: [https://github.com/AhBiYout-all](https://github.com/AhBiYout-all) ([screensavergenerator](https://github.com/AhBiYout-all/screensavergenerator))
- **공식 구글 블로그**: [https://ahbiyoutvibe.blogspot.com/](https://ahbiyoutvibe.blogspot.com/)
- **소속**: [https://www.cisnet.co.kr](https://www.cisnet.co.kr)
- **소속회사**: `(주)청운정보시스템`
