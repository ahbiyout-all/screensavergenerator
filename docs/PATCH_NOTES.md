# Windows 화면 보호기 설정 관리자 - 패치노트 (Patch Notes)

> **Copyright © 2026 AhBiYout All rights reserved.**  
> **개발자**: AhBiYout (GitHub: `AhBiYout-all`) | **저작권**: AhBiYout  
> **GitHub 저장소**: [https://github.com/AhBiYout-all](https://github.com/AhBiYout-all) ([screensavergenerator](https://github.com/AhBiYout-all/screensavergenerator))  
> **공식 구글 블로그**: [https://ahbiyoutvibe.blogspot.com/](https://ahbiyoutvibe.blogspot.com/) | **소속회사**: (주)청운정보시스템 ([https://www.cisnet.co.kr](https://www.cisnet.co.kr))

---

## 📌 v1.4.24 (2026-12-14)

### 📦 `ScreensaverCore.dll` 자동 빌드·Inno Setup 멀티파일 패키징 & 런타임 연동 일괄 수정
- **네이티브 DLL 자동 컴파일 파이프라인 구축 (`native/ScreensaverCore/build_dll.bat`, `scripts/generate-bat.js`, `build.bat`, `.github/workflows/release.yml`)**:
  - `build_dll.bat`에 `vswhere.exe` 기반 Visual Studio / BuildTools(`vcvars64.bat`) 자동 탐지, `--nopause` 무인 모드, 임시 `.obj`/`.lib`/`.exp` 분리 정리 및 컴파일 실패 시 종료 코드 `1` 반환을 추가했습니다.
  - GitHub Actions(`.github/workflows/release.yml`) 및 로컬 `build.bat`이 Tauri 빌드와 함께 `build_dll.bat --nopause`를 선행 실행해 `src-tauri/bin/ScreensaverCore.dll`을 자동 생성하도록 수정했으며, 로컬 `build.bat`에서도 Inno Setup 6(`ISCC.exe`) 감지 시 인스톨러를 자동 패키징하고 `scripts/copy-release.js`가 `release/` 폴더에 `ScreensaverCore.dll`·`icon.ico`를 함께 복사하도록 개선했습니다.
- **Inno Setup 폴더 풀림(Unpacked Multi-File) `ScreensaverCore.dll` 필수 포함 (`installer/screensavergenerator-setup.iss`)**:
  - `[Files]` 섹션의 `skipifsourcedoesntexist` 플래그 및 중복 경로를 제거해, 설치 시 `{app}` 폴더에 `화면보호기설정.exe`, `ScreensaverCore.dll`, `icon.ico`가 누락 없이 함께 설치되도록 강제했습니다.
- **런타임 `{app}\ScreensaverCore.dll` 경로 해석·로드 검증 및 배치 폴백 보강 (`src-tauri/src/lib.rs`, `src/hooks/useScreensaver.ts`)**:
  - `resolve_native_dll_path`와 Win32 `LoadLibraryW`/`GetProcAddress` 기반 `verify_native_dll_loadable`을 추가해 `diagnose_system`과 `get_dll_engine_info`가 실제 DLL 존재 및 익스포트(`ApplyScreensaverSettingsNative`) 로드 가능 여부를 정확히 반환하도록 개선했습니다.
  - `apply_settings`가 `%TEMP%`에서 임시 `.bat`을 실행할 때도 `%~dp0ScreensaverCore.dll`을 실제 설치 경로(`{app}\ScreensaverCore.dll`)로 치환해 네이티브 DLL 고속 엔진이 즉시 호출되도록 수정했으며, 내보낸 `.bat` 스크립트에서도 `%LOCALAPPDATA%\Programs\화면보호기설정` 및 `%ProgramFiles%\화면보호기설정` 경로를 추가 탐색하도록 보강했습니다.

---

## 📌 v1.4.23 (2026-12-14)

### 🔍 자아성찰(Self-Reflection & Deep Audit) 심층 점검, 오류 수정 및 문서·버전 동기화
- **Rust 백엔드 레지스트리 파싱 및 커스텀 `.scr` 보호/정리 보강 (`src-tauri/src/lib.rs`)**:
  - `query_desktop_reg`가 단순 부분 문자열 일치(`line.contains(value)`) 대신 토큰 경계(`parts[0].eq_ignore_ascii_case(value)`)로 키 이름을 엄격히 비교하도록 교정해 오탐 위험을 제거했습니다.
  - `remove_studio_scr_file`에 백엔드 기본 Windows 시스템 화면 보호기(`scrnsave.scr`, `sstext3d.scr`, `bubbles.scr`, `mystify.scr`, `ribbons.scr`, `photoscreensaver.scr`, `aurora.scr`) 삭제 차단 가드를 추가하고, 스튜디오 제작 `.scr` 제거 시 `%WINDIR%\System32\` 내 동일 파일도 함께 정리되도록 보강했습니다.
- **프론트엔드 상태 동기화 및 경로 매칭 보완 (`src/hooks/useScreensaver.ts`)**:
  - `refreshSystemSettings`가 `fetchSystemSettings()`와 `scanScreensaversBridge()`를 병렬 실행하고 최신 스캔 목록으로 활성 화면 보호기를 매칭하도록 수정해 스튜디오 `.scr` 추가/제거 직후 선택 상태가 `custom`으로 어긋나는 문제를 해결했습니다.
  - `initLoad`와 `refreshSystemSettings` 모두 `matchedScanned (studio)` > `matchedExtra` > `matchedScanned` 우선순위로 통일하고, `generateScript`·`autoFixEnableScreensaver`·`applyPreset`의 화면 보호기 판별을 파일명(basename) 및 전체 경로 기반 정규화 매칭으로 개선했습니다.
- **스튜디오 UI 닫기·중복 검증·다국어·캔버스 경계 보정 (`src/components/ScrMakerModal.tsx`, `src/utils/clockRenderer.ts`)**:
  - `ScrMakerModal`에서 `Escape` 키(전체화면 미리보기 미실행 시) 및 모달 배경 클릭 닫기 시에도 Tauri 메인 창 크기 복원(`unmaximize` + `600×800`) 핸들러가 일관되게 동작하도록 통합했습니다.
  - `checkIsDuplicateFilename`이 특수문자 제거 정규화 파일명(`[^a-z0-9_]`) 기준으로도 중복을 감지하도록 보강해 파일명 충돌을 차단했습니다.
  - `image_showcase` 바운스 경계 클램핑 및 `clockRenderer.ts` `drawRoundedRect`의 `w <= 0 || h <= 0`·음수 반경 방어 가드를 추가하고, 스튜디오 내 미번역 영문 라벨을 한/영 다국어로 정리했습니다.
- **C# `.scr`/`.exe` & HTML5 생성 엔진 안정화 (`src/utils/scrGenerator.ts`)**:
  - C# `Program` 클래스의 미사용 중복 P/Invoke 선언(`SetParent`, `SetWindowLong`, `GetWindowLong`, `GetClientRect`)을 제거하고 `using System.Globalization;` + `CultureInfo.InvariantCulture`를 적용해 비영문/특수 로케일에서도 날짜·숫자 포맷이 일정하게 출력되도록 교정했습니다.
  - C# `CreateRoundRectPath` 및 HTML5 `drawRoundRect`에 0 이하 크기 가드, `matrix` 템플릿 `Math.Max(1, charSize)` 0 나눗셈 방어, 그리고 Windows 제어판 `/p <HWND>` 미니 모니터 미리보기(`isPreviewMode`) 시 5종 시계 테마 전체가 잘림 없이 비례 축소 렌더링되도록 보완했습니다.
- **빌드·스크립트·버전·문서 일괄 동기화 (`package.json`, `scripts/*`, `docs/*`)**:
  - `package.json` 및 `scripts/ensure-crlf.js`에서 삭제된 구 푸시 스크립트 참조를 정리하고, `copy-release.js`·`generate-bat.js` 폴백 버전 및 전체 `docs/` 문서를 `v1.4.23`으로 동기화했습니다.

---

## 📌 v1.4.22 (2026-12-14)

### ☑️ 레트로 플립 카드 3D 카드 넘기기 애니메이션 체크 옵션 추가
- **3D 카드 넘기기 애니메이션 선택 옵션 (`src/types/screensaverMaker.ts`, `src/components/ScrMakerModal.tsx`, `src/i18n.ts`)**:
  - 시계 스튜디오에서 `레트로 플립 카드(flip_card)` 테마 선택 시 **3D 카드 넘기기 애니메이션(`clockFlipAnimation`, 기본값 ON)** 체크박스를 통해 동적 플립 모션과 정적 카드 표시 중 원하는 방식을 선택할 수 있습니다.
- **미리보기 · HTML5 · 네이티브 C# `.scr`/`.exe` 전체 연동 (`src/utils/clockRenderer.ts`, `src/utils/scrGenerator.ts`)**:
  - 스튜디오 실시간 캔버스 미리보기뿐만 아니라 HTML5 내보내기 및 `csc.exe`로 컴파일되는 C# WinForms `.scr` / `*_OneClick.exe`에서도 체크 옵션에 따라 시·분·초 3D 분할 플립(상단 접힘 + 하단 펼침) 또는 정적 카드 렌더링이 동일하게 동작하도록 구현했습니다.
- **파일 속성(자세히) 저작권 및 게시자 `AhBiYout` 통일 (`src/types/screensaverMaker.ts`, `src/utils/scrGenerator.ts`, `src-tauri/tauri.conf.json`, `installer/screensavergenerator-setup.iss`)**:
  - Windows 탐색기 `[속성 → 자세히]` 및 앱/인스톨러/생성 `.scr`·`.exe` 메타데이터의 **저작권 (`LegalCopyright` / `AssemblyCopyright`)**과 **게시자 / 회사 (`Publisher` / `AssemblyCompany`)**를 모두 **`AhBiYout`**으로 일괄 통일했습니다.

---

## 📌 v1.4.21 (2026-12-13)

### 🔄 레트로 플립 카드 시계 디자인 3D 카드 넘기기 애니메이션 추가
- **레트로 플립 카드 넘기기 동작 (`src/utils/clockRenderer.ts`)**:
  - 레트로 플립 카드(`flip_card`) 테마 선택 시 시간이 흐를 때(초/분 변경 시) 실제 기계식 플립 시계처럼 상단 카드가 3D 회전하며 아래로 자연스럽게 넘겨지는 실감 나는 카드 넘기기 애니메이션 효과를 적용했습니다.

---

## 📌 v1.4.20 (2026-12-13)

### 🛡️ 커스텀 화면 보호기 제거 기능 강화 및 기본 윈도우 화면 보호기 보호 가드
- **커스텀 화면 보호기 제거 및 기본 시스템 보호 (`src/hooks/useScreensaver.ts`)**:
  - 사용자가 추가한 커스텀 화면 보호기는 목록 및 저장 폴더에서 안전하게 제거할 수 있게 하되, 기본 윈도우 시스템 화면 보호기(`scrnsave.scr`, `ssText3d.scr` 등)는 절대 제거되거나 삭제되지 않도록 보호 가드를 적용했습니다.

---

## 📌 v1.4.19 (2026-12-13)

### 🎨 스튜디오 카드별 개별 출력파일명, 중복 사용 방지 및 닫기 시 메인창 크기 복원
- **스튜디오 카드별 개별 출력 파일명 (`src/types/screensaverMaker.ts`, `src/components/ScrMakerModal.tsx`)**:
  - Matrix, Starfield, Clock, Neon Waves, Bouncing, Custom Image 등 각 애니메이션 카드/템플릿별로 고유한 출력 파일명(`templateOutputNames`)을 개별 기억하고 전환 시 자동 로드되도록 개선했습니다.
- **출력 파일명 중복 사용 금지 및 검증 (`src/components/ScrMakerModal.tsx`)**:
  - 동일한 출력 파일명을 다른 카드나 기존 시스템/커스텀 화면 보호기 목록에서 이미 사용 중인 경우 중복 사용 경고 문구를 표시하고 빌드 및 목록 등록을 안전하게 차단합니다.
- **제작 스튜디오 닫기 후 메인창 크기 복원 (`src/components/ScrMakerModal.tsx`)**:
  - 제작 스튜디오 모달을 닫을 때 Tauri 창 상태를 최대화 해제 및 기본 컴팩트 크기(`600x800`)로 자동 복원하여 메인 화면 레이아웃이 유지되도록 개선했습니다.

---

## 📌 v1.4.18 (2026-12-13)

### 🔧 스튜디오 `.scr` 목록 등록·제거·미리보기 수정, `.bat` 인코딩·구문 교정 및 `Desk.cpl` 연동 개선
- **스튜디오 `[현재 화면 보호기 목록에 추가]` 원클릭 실제 빌드 & 등록 (`src-tauri/src/lib.rs`, `src/components/ScrMakerModal.tsx`)**:
  - 기존에 파일 경로 없이 이름만 임시 배열에 넣던 문제를 수정해, Tauri 데스크톱 앱에서 클릭 즉시 `install_studio_scr_to_manager`가 `%LOCALAPPDATA%\AhBiYout\Screensavers\<이름>.scr`을 저장 대화상자 없이 컴파일·설치하고 실제 전체 경로를 목록에 등록합니다(관리자 권한 시 `System32` 동시 복사 지원).
  - `scan_system_screensavers`에 `%LOCALAPPDATA%\AhBiYout\Screensavers` 스캔(`source: "studio"`)을 추가하고, `preview_screensaver`가 스튜디오 경로·`System32`·`SysWOW64` 및 파일 존재 여부를 우선 검증하도록 수정하여 제작 화면 보호기 미리보기 테스트 실패를 해결했습니다.
- **화면 보호기 목록 영속화·중복 제거·원클릭 제거 (`src/hooks/useScreensaver.ts`, `src/App.tsx`)**:
  - 등록된 스튜디오/커스텀 `.scr` 목록을 `localStorage`에 영구 보관하고, `refreshSystemSettings` 호출 시 등록된 항목이 `custom`으로 덮어씌워지는 경쟁 조건을 수정했습니다.
  - 드롭다운 하단에 등록된 스튜디오/커스텀 `.scr` 선택·즉시 제거(`×` 및 `remove_studio_scr_file`) 칩 UI와 `custom` 파일 선택 시 `[목록 추가]` 버튼을 추가했습니다.
- **`.bat` 실행 시 `'으로'` / `'분으로'` 명령 오류 근본 수정 (`src/hooks/useScreensaver.ts`, `src-tauri/src/lib.rs`)**:
  - Windows `cmd.exe`에서 `chcp 65001` UTF-8 `.bat` 실행 시 발생하는 파일 포인터 오프셋 오류를 차단하기 위해 `::` 의사 주석을 공식 `REM`으로 교체하고 `if (...)` 내부 에러 메시지를 ASCII로 통일했습니다.
  - Tauri `apply_settings` 및 `save_bat_with_dialog`에서 Win32 `WideCharToMultiByte(CP_ACP)` 기반 Windows 로컬 ANSI(CP949) 자동 변환을 적용하여 한글 `.bat` 실행 오류를 원천 제거했습니다.
- **빈 화면(`scrnsave.scr`) 상태 조회 및 `Desk.cpl` 연동 보완**:
  - `get_current_settings`에서 `SCRNSAVE.EXE` 값이 비어 있을 때 잘못 `"Mystify.scr"`로 반환하던 기본값을 `"scrnsave.scr"`로 교정했습니다.
  - 원클릭 EXE 설치 시 `%WINDIR%\System32\` 동시 복사를 지원해 관리자 권한 실행 시 Windows 제어판(`Desk.cpl`) 드롭다운 목록에도 표시되도록 개선했습니다.

---

## 📌 v1.4.17 (2026-12-08)

### 🛡️ 원클릭 프로필 프리셋 `내PC지킴이` 추가
- **기본 프리셋 4종 확장 (`src/constants/presets.ts`)**:
  - 사내/공공 보안 점검 기준에 맞춘 **`내PC지킴이`**(`My PC Guardian`) 원클릭 프리셋을 기본 목록에 추가했습니다:
    - 화면 보호기 종류: **3차원 텍스트 (3D Text, `ssText3d.scr`)**
    - 대기 시간: **10분**
    - 로그온 화면 표시(암호 잠금): **사용**
    - 전원 옵션 동기화: **모니터 끄기 0분 (끄지 않음)**

---

## 📌 v1.4.16 (2026-12-08)

### 🔧 인스톨러 실행 시 Inno Setup `InitializeSetup` `{app}` 상수 초기화 전 참조 오류 수정
- **원인 (`installer/screensavergenerator-setup.iss`)**:
  - 기존 설치 여부를 검사하는 `IsAppAlreadyInstalled()` 함수가 마법사 초기화 이전 단계인 `InitializeSetup()` 내부에서 호출되면서, 아직 초기화되지 않은 `{app}` 상수(`ExpandConstant('{app}\{#MyAppExeName}')`)를 참조해 실행 즉시 `Runtime error: An attempt was made to expand the "app" constant before it was initialized.` 치명적 오류가 발생했습니다.
- **해결 (`installer/screensavergenerator-setup.iss`)**:
  - `InitializeSetup()` 단계에서는 `{app}` 상수를 전혀 참조하지 않도록 수정하고, 대신 레지스트리 언인스톨 정보(`GetUninstallString`), 이전 설치 경로(`GetPreviousInstallPath`: `HKCU`/`HKLM` `InstallPath`), 그리고 시스템 기본 설치 폴더(`{localappdata}\Programs\...`, `{commonpf}\...`) 존재 여부로 기존 설치를 안전하게 감지하도록 변경했습니다.
  - 기존 언인스톨러 실행 전 `FileExists` 검사를 추가해 레지스트리 잔여 항목으로 인한 실행 실패를 방지했습니다.

---

## 📌 v1.4.15 (2026-12-08)

### 🚀 GitHub Actions 릴리즈 자동 발행 조건 확대 및 인스톨러 자산 첨부 누락 수정
- **원인 (`.github/workflows/release.yml`)**:
  - `publish-release` 작업이 `refs/tags/v*` 또는 `workflow_dispatch`일 때만 실행되도록 제한되어 있어, `main` 브랜치 푸시로 빌드가 완료되더라도 릴리즈 발행 단계가 건너뛰어져 GitHub Releases에 파일이 생성되지 않았습니다.
  - 또한 GitHub Releases API는 비ASCII 한글 파일명(`화면보호기설정_Installer_v*.exe`) 업로드 시 파일명을 절단하거나 변형할 수 있으며, `fail_on_unmatched_files`가 꺼져 있어 자산 미첨부 상태에서도 성공 처리될 위험이 있었습니다.
- **해결 (`.github/workflows/release.yml`)**:
  - `publish-release`가 `main` 브랜치 푸시·`v*.*.*` 태그 푸시·`workflow_dispatch` 모두에서 실행되도록 확장하고, `concurrency` 그룹(`github-release-publish`)으로 동시 태그/브랜치 푸시 경합을 방지했습니다.
  - 업로드 직전 인스톨러 자산을 영문 ASCII 안전 파일명(`ScreensaverSetup_Installer_v{VERSION}.exe`)으로 정규화하고, `fail_on_unmatched_files: true` 및 사후 검증(`gh release view --json assets`)을 추가해 `.exe` 자산이 실제로 첨부되지 않으면 즉시 감지하도록 보강했습니다.

---

## 📌 v1.4.14 (2026-12-08)

### 🖼️ Windows 리소스 컴파일러 `RC2176` (`icon.ico` 손상) 빌드 오류 수정
- **원인 (`src-tauri/icons/*`)**:
  - 저장소 내 기존 `src-tauri/icons/icon.ico` 및 PNG/ICNS 아이콘 바이너리 파일들이 UTF-8 텍스트 변환 손상(`0xEF 0xBF 0xBD` 치환 바이트 혼입)으로 인해 헤더와 내부 이미지 데이터가 훼손되어, Windows GitHub Actions 빌드(`tauri-winres`) 시 `rc.exe`가 `error RC2176 : old DIB in src-tauri\icons\icon.ico; pass it through SDKPAINT` 오류와 함께 중단되었습니다.
- **해결 (`src-tauri/icons/*`, `scripts/prepare-icon.js`)**:
  - 정상 원본 이미지(`Windows Screensaver Setup Generator.png`, 1024×1024 RGBA)로부터 `npx tauri icon`을 실행해 Windows용 `icon.ico` (16·24·32·48·64·256px), `32x32.png`, `64x64.png`, `128x128.png`, `128x128@2x.png`, `icon.png`, `icon.icns`, Appx 로고 전체를 손상 바이트(`efbfbd`) 없는 정상 바이너리로 재생성했습니다.
  - 미지원 모바일 아이콘 폴더(`src-tauri/icons/ios`, `src-tauri/icons/android`)를 제거하고 `scripts/prepare-icon.js`에서도 아이콘 생성 후 자동 정리되도록 보완했습니다.

---

## 📌 v1.4.13 (2026-12-08)

### 🔧 GitHub Actions Rust `tauri 2.11.6` vs `tauri-runtime 2.12.4` / `windows 0.62` 빌드 오류 수정
- **원인 (`src-tauri/Cargo.toml`, `package.json`)**:
  - `tauri = "~2.11.1"`로 코어 크레이트만 `2.11.x`에 고정된 상태에서, `tauri-runtime`·`tauri-macros`·`tauri-plugin-*`가 최신 `2.12+`/`2.13` 계열(`windows 0.62`, `webview2-com-sys 0.39`)로 해석되면서 `tauri 2.11.6` 컴파일 시 `E0308`(모니터 반환 타입/HWND/ICoreWebView2 불일치), `E0277`, `E0599`(`UnexpectedMenuKind`) 등 27건의 크레이트 ABI 충돌 오류가 발생했습니다.
- **해결 (`src-tauri/Cargo.toml`, `package.json`, `package-lock.json`)**:
  - `tauri` 및 NPM 패키지를 최신 안정 Tauri v2 라인업으로 일괄 통일했습니다:
    - Rust: `tauri = "~2.13.0"`, `tauri-build = "~2.8.0"`, `tauri-plugin-dialog = "~2.9.0"`, `tauri-plugin-fs = "~2.8.0"`, `tauri-plugin-log = "~2.10.0"`, `rust-version = "1.92"`
    - NPM: `@tauri-apps/api = "~2.13.0"`, `@tauri-apps/cli = "~2.13.0"`, `@tauri-apps/plugin-dialog = "~2.9.0"`, `@tauri-apps/plugin-fs = "~2.8.0"`
  - 이를 통해 `tauri-runtime ~2.13.0`, `tauri-macros ~2.8.0`, `windows ^0.62`, `webview2-com ^0.39`와 NPM·Rust 버전이 단일 세대로 완전히 일치하도록 수정했습니다.

---

## 📌 v1.4.12 (2026-12-08)

### 🧹 상단 헤더 `DLL` 버튼 제거 및 UI 간소화
- **상단 헤더 UI 정리 (`src/App.tsx`)**:
  - 상단 헤더 우측 액션 영역의 `DLL` 버튼(`DllInfoModal` 호출 버튼)을 제거하여 헤더를 `.scr 제작` 및 `KO/EN` 언어 전환 중심으로 더욱 깔끔하게 정리했습니다. (`ScreensaverCore.dll` 네이티브 엔진 및 배치 스크립트 고속 분기는 내부적으로 변함없이 유지됩니다.)

---

## 📌 v1.4.11 (2026-12-08)

### ✨ 하단 푸터 저작권 · 개발자 표기 중복 문구 정리
- **메인 하단 푸터 문구 간소화 (`src/App.tsx`, `src/i18n.ts`)**:
  - 기존 `개발자: AhBiYout (AhBiYout-all) · 저작권: AhBiYout`로 중복 표기되던 문구를 **`개발·저작권: AhBiYout`**(`EN: Dev & Copyright: AhBiYout`)으로 간결하게 통합 정리했습니다.
  - 소속회사(`(주)청운정보시스템`), 공식 구글 블로그, GitHub 저장소(`AhBiYout-all/screensavergenerator`) 공식 채널 정보와 `Copyright © 2026 AhBiYout All rights reserved.` 툴팁은 그대로 유지됩니다.

---

## 📌 v1.4.10 (2026-12-08)

### 🛠️ 미작동 진단 후 원클릭 오류 수정 확대 및 개발 서버 호스트 차단(`403`) 수정
- **`진단 & 전원` 탭 진단 후 자동 오류 수정 전방위 확장 (`src-tauri/src/lib.rs`, `src/hooks/useScreensaver.ts`, `src/services/platformBridge.ts`, `src/App.tsx`, `src/i18n.ts`)**:
  - **화면 보호기 비활성화 즉시 켜기 (`autoFixEnableScreensaver`)**: 진단 항목에 `화면 보호기 활성화 상태`를 추가하고, 꺼져 있을 경우 **`[지금 켜기]`** 버튼으로 즉시 활성화할 수 있습니다.
  - **전원 타이머 충돌 자동 교정 (`autoFixTimeoutConflict`)**: 디스플레이 끄기 시간이 대기 시간보다 짧을 때 **`[원클릭 자동 교정]`**으로 `powercfg` 대기 시간을 자동 보정합니다.
  - **그룹 정책(GPO) 차단 자동 해제 시도 (`clear_gpo_policy` / `autoFixGpoPolicy`)**: `HKCU\Software\Policies\Microsoft\Windows\Control Panel\Desktop` 제한 키를 즉시 제거하고, `HKLM` 정책이 남아 있을 경우 UAC 관리자 권한 승격을 시도해 **`[정책 해제 시도]`**를 수행합니다(권한 거절 시 조치 안내 표시).
  - **절전 방해 요청 대응 (`autoFixWakeLocks`) & 일괄 수정 (`autoFixAllIssues`)**: 웹 시뮬레이션에서는 **`[시뮬레이션 해제]`**, 실제 Windows에서는 점유 프로세스 종료를 안내하는 **`[해결 방법 안내]`**를 제공하며, 수정 가능한 항목이 있을 때 상단 **`[진단 오류 일괄 수정]`** 버튼으로 한 번에 교정할 수 있습니다. 또한 `refreshDiagnostics`의 상태 오버라이드 인자 지원으로 웹 시뮬레이션 수정 시 stale closure를 제거했습니다.
- **Vite 개발 서버 리버스 프록시 호스트 차단 수정 (`vite.config.ts`)**:
  - Vite 6.2 `server` 설정에 `host: '0.0.0.0'` 및 `allowedHosts: true`를 명시하여 Cloud Run / 리버스 프록시 도메인 접속 시 발생하던 `HTTP 403 Forbidden` 개발 서버 기동·접속 차단 오류를 해결했습니다.

---

## 📌 v1.4.9 (2026-12-07)

### 🏷️ 제작자 및 공식 채널 안내 전방위 정합성 통일
- **앱 UI 및 모달 공식 채널 표기 일괄 정렬 (`src/App.tsx`, `src/i18n.ts`, `src/components/DllInfoModal.tsx`, `src/components/UpdateModal.tsx`, `index.html`)**:
  - 메인 푸터, 업데이트 알림 모달(`UpdateModal`), 네이티브 DLL 상세 모달(`DllInfoModal`) 및 `index.html` 메타(`author`, `copyright`, `canonical`) 전반에 공식 제작자(`AhBiYout` / `AhBiYout-all`), 저작권(`AhBiYout`), 소속회사(`(주)청운정보시스템` · `https://www.cisnet.co.kr`), 공식 구글 블로그(`https://ahbiyoutvibe.blogspot.com/`), GitHub 저장소(`https://github.com/AhBiYout-all`) 정보를 일관되게 반영했습니다.
- **배치 스크립트 · HTML5 내보내기 · 빌드/푸시 파이프라인 정합성 보강 (`src/hooks/useScreensaver.ts`, `src/utils/scrGenerator.ts`, `scripts/*`, `native/ScreensaverCore/build_dll.bat`)**:
  - 생성되는 `.bat` 배치 스크립트 하단 안내, HTML5 화면 보호기 메타 태그, `build.bat`, `build_dll.bat`, 로컬 GitHub 푸시 스크립트 배너를 공식 제작자·소속회사·블로그·GitHub 정보로 일원화하고 `v1.4.9`로 버전을 동기화했습니다.

---

## 📌 v1.4.8 (2026-12-07)

### 🔧 Tauri v2 NPM/Rust 패키지 마이너 버전 불일치 빌드 오류 수정
- **CI 빌드 오류 (`Found version mismatched Tauri packages`) 해결 (`package.json`, `package-lock.json`, `src-tauri/Cargo.toml`)**:
  - **원인**: `package.json`에서 `@tauri-apps/api`와 `@tauri-apps/cli`가 캐럿 범위(`^2.11.1`)로 선언되어 있어 GitHub Actions CI(`npm install`) 시 최신 `@tauri-apps/api@2.13.0`이 설치된 반면, Rust 백엔드의 `tauri` 크레이트는 `v2.11.1`로 해석되어 마이너 버전 불일치(`tauri v2.11.1` vs `@tauri-apps/api v2.13.0`) 오류가 발생했습니다.
  - **해결**: `package.json`의 `@tauri-apps/api` 및 `@tauri-apps/cli`를 `~2.11.1`로, `src-tauri/Cargo.toml`의 `tauri`를 `~2.11.1`로 틸드 고정하고 `package-lock.json`을 `2.11.1`로 재생성하여 양쪽 마이너 버전을 `2.11.x`로 영구 일치시켰습니다.
- **버전 동기화 (`v1.4.8`)**: `package.json`, `src/version.ts`, `tauri.conf.json`, `Cargo.toml`, `screensavergenerator-setup.iss`, 빌드/푸시 스크립트 및 `docs/` 전체 문서를 `v1.4.8`로 동기화했습니다.

---

## 📌 v1.4.7 (2026-12-07)

### 🔍 자아성찰(Self-Reflection) 심층 점검, 코드 오류 수정 및 문서·버전 동기화
- **화면 보호기(.scr/.exe) 스튜디오 · C# 컴파일 안정성 강화 (`src/utils/scrGenerator.ts`, `src/components/ScrMakerModal.tsx`)**:
  - **숫자 시작 출력 파일명 C# 컴파일 오류 수정**: 출력 파일명이 숫자로 시작할 경우(예: `2026Clock`) `namespace 2026ClockScreensaver` 구문으로 `csc.exe` 컴파일 오류(`CS1514`)가 발생하던 문제를 `Scr_` 접두사 자동 부여(`Scr_2026ClockScreensaver`)로 수정했습니다.
  - **전체화면 미리보기 `ESC` 키 즉시 종료 보정**: `ScrMakerModal` 전체화면 캔버스 시연 시 별도 클릭 포커스 없이도 `window` `keydown` 리스너를 통해 `ESC` 키로 즉시 복귀하고 모달 종료 시 전체화면 상태를 초기화하도록 개선했습니다.
- **메인 상태 · 프리셋 · Rust 백엔드 정합성 보강 (`src/hooks/useScreensaver.ts`, `src/App.tsx`, `src-tauri/src/lib.rs`)**:
  - **원클릭 EXE 적용 후 상단 상태 바 즉시 동기화**: 스튜디오에서 원클릭 EXE 빌드·적용 완료 시(`onSystemApplied`) `refreshSystemSettings()`를 함께 호출해 상단 `현재 윈도우 설정` 요약 바가 최신 `.scr` 경로와 활성화 상태를 즉시 반영하도록 수정했습니다.
  - **사용자 지정 경로 프리셋 불러오기 수정**: 전체 `.scr` 경로가 포함된 사용자 정의 프리셋 적용 시(`applyPreset`) 기본 목록에 없는 경로를 자동으로 `custom` + `customScrPath`로 매핑해 드롭다운 선택이 누락되지 않도록 보완했습니다.
  - **Rust 백엔드 `powercfg` 파싱·경로 안전성 강화**: `diagnose_system`의 `0x` 16진수 파싱 시 16진수 문자(`is_ascii_hexdigit`)만 추출해 로케일 문자열 간섭을 차단하고, `apply_settings`의 `temp_path.to_str().unwrap()` 패닉 가능성을 `to_string_lossy()`로 제거했으며, `preview_screensaver`가 `System32` 및 `SysWOW64` 양쪽을 순차 탐색하도록 개선했습니다.
- **네이티브 DLL · 인스톨러 · 문서 일괄 현행화**:
  - `native/ScreensaverCore` 헤더/소스의 회사 표기를 `(주)청운정보시스템 (https://www.cisnet.co.kr)`으로 통일하고, `installer/screensavergenerator-setup.iss`에서 `src-tauri/bin/ScreensaverCore.dll` 및 `native/ScreensaverCore.dll` 경로를 모두 지원하도록 보강했습니다.
  - Semantic Versioning PATCH 승격(`v1.4.6` ➔ `v1.4.7`) 및 `docs/` 전체 문서와 빌드/푸시 스크립트 폴백 버전을 동기화했습니다.

---

## 📌 v1.4.6 (2026-12-07)

### 🔒 GitHub 저장소 정화(`.gitignore` 전면 개편) · 푸시 스크립트 업로드 제외 · Windows 전용 CI/CD 단일화
- **`.gitignore` 전면 개편 및 핵심 파일 선별 푸시**:
  - GitHub 저장소에 꼭 필요한 핵심 소스코드(`src/`, `src-tauri/`, `native/`, `installer/`), 공식 문서(`docs/`), 설정 파일(`package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `.env.example`, `.github/`) 및 빌드 스크립트(`build.bat`, `scripts/sync-version.js` 등)만 업로드되도록 `.gitignore` 규칙을 전면 개편했습니다.
  - **로컬 GitHub 푸시 스크립트 업로드 제외**: `push.bat`, `github-push.bat`, `scripts/github-push.bat`, `scripts/github-push.ps1`, `scripts/github-sync.sh` 및 `.aistudio/`, `metadata.json`, `bun.lock`, 바이너리(`*.exe`, `*.msi`, `*.scr`, `*.dll`, `*.apk`, `*.ipa`, `*.zip`)를 `.gitignore`에 명시적으로 제외했습니다.
  - 로컬 푸시 스크립트(`scripts/github-push.bat`, `scripts/github-push.ps1`, `scripts/github-sync.sh`) 실행 시 이미 추적 중이던 제외 대상도 `git rm --cached --ignore-unmatch`로 자동 정리한 뒤 커밋·태깅·푸시하도록 정비했습니다(개인 이메일 차단 `AhBiYout-all@users.noreply.github.com` 유지).
- **GitHub Actions CI/CD Windows 전용 최적화 (`.github/workflows/release.yml`)**:
  - 본 애플리케이션은 Windows 10/11 네이티브 유틸리티이므로 동작하지 않는 `package-android-apk` 작업 및 APK/iOS 관련 잔여 참조를 완전히 제거했습니다.
  - Inno Setup 6 PATH 등록(`pwsh` `$env:GITHUB_PATH`) 및 `*_Installer_*.exe` 자산 검증을 보강하여 릴리스에 **공식 Windows 인스톨러 파일만** 첨부되도록 강화했습니다.
- **Inno Setup 설치기 및 자동 업데이트·버전 동기화 점검 (`v1.4.6`)**:
  - 폴더 풀림(Unpacked Multi-File) 개별 파일 설치(문서·포터블 제외), 기존 설치 감지(삭제/덮어쓰기 안내), 무인 설치(`/SILENT`, `/VERYSILENT`, `/SUPPRESSMSGBOXES`), 방화벽 규칙 사전 조용히 등록(`화면보호기설정` & `화면보호기설정 v1.4.6`) 및 GitHub Releases 자동 업데이트 팝업을 검증했습니다.

---

## 📌 v1.4.5 (2026-12-07)

### 🔍 자아성찰 심층 코드 점검 및 전방위 오류·문서 수정
- **C# WinForms 화면 보호기(`.scr`/`.exe`) 엔진 안정성 및 리소스 관리 강화 (`src/utils/scrGenerator.ts`)**:
  - `matrixCustomText`, `clockCustomMessage`, `bouncingText`, `imageCaption` 문자열 이스케이프(`escapeCs`)를 적용해 백슬래시(`\`)·줄바꿈 포함 시 `csc.exe` 컴파일 오류(`CS1009`)가 발생하던 문제를 수정했습니다.
  - 매트릭스 사용자 문자열이 비어 있을 때 `IndexOutOfRangeException`이 발생하지 않도록 기본 문자열(`0123456789ABCDEF`) 폴백을 추가했습니다.
  - `(0, 0)` 좌상단 모서리에서 마우스 기준점(`Point.Empty`)이 초기화되지 않아 마우스 이동 종료가 동작하지 않던 버그를 `hasMouseBaseline` 플래그로 수정했습니다.
  - `/p <HWND>` 미리보기 핸들 파싱을 `long.TryParse`로 안전하게 처리하고, `OnFormClosed`에서 `renderTimer`, GDI+ `Font`, `logoImage` 및 `MemoryStream`을 누수 없이 해제하도록 보강했습니다.
  - `InstallAndApplyScreensaver`에서 `SPI_SETSCREENSAVETIMEOUT(0x000F)` 시스템 파라미터 동기화를 추가하고, `bouncing` / `image_showcase` 바운딩 박스 측정 및 좌표 클램핑을 적용했습니다.
  - HTML5 내보내기에서 `<title>` HTML 이스케이프, `JSON.stringify` 직렬화 및 `editorial_calendar` 영문/한글 요일 표기 일치를 수정했습니다.
- **네이티브 DLL · 배치 스크립트 · 프론트엔드 버그 수정**:
  - `ScreensaverCore.c`의 `ApplyScreensaverSettingsRundll32`에서 공백(`" "`)을 구분자로 분리해 경로에 공백이 포함된 `.scr` 파일명이 잘리던 버그를 수정하고, `useScreensaver.ts` 배치 스크립트의 `rundll32` 인자를 큰따옴표로 안전하게 감쌌습니다.
  - `App.tsx` 버전 배지 수동 업데이트 확인 시 `useUpdateChecker` 반환 상태(`UpdateCheckStatus`)를 직접 판별하도록 stale closure 버그를 수정하고 미사용 테스트 헬퍼를 제거했습니다.
  - `WebScreensaverPreview.tsx`의 `useEffect` 의존성 최적화로 리렌더링 시 캔버스 애니메이션 초기화 현상을 방지하고, `ScrMakerModal.tsx`에서 토스트 타이머 정리·이미지 재업로드 입력 초기화(`e.target.value = ''`)·매니저 등록 시 연동 파일 설명(`resolveLinkedPeTitle`) 적용을 완료했습니다.
  - `platformBridge.ts` 및 `src-tauri/src/lib.rs`에 남아 있던 구 `.zip` 안내 문구를 데스크톱 앱 전용 안내로 정리하고, `DllInfoModal.tsx` DLL 표기 버전(`v1.2.0`) 및 `package.json` 미사용 의존성(`jszip`)을 제거했습니다.
- **CI/CD 및 `docs/` 문서 · 버전 관리 동기화**:
  - `.github/workflows/release.yml` 릴리즈 노트·공식 회사/저작권 표기, `scripts/*` 폴백 버전 및 `docs/` 전체 문서를 `v1.4.5`로 일괄 동기화했습니다.

---

## 📌 v1.4.4 (2026-12-07)

### 🛡️ 스튜디오 앱 전용 빌드·적용 단일화 (`.zip` 패키지 · `C# Source` · `Guide` 제거)
- **외부 `.zip` 패키지 내보내기 제거**:
  - 스튜디오 하단의 `원클릭 EXE 패키지 (.zip)` 및 `1-클릭 빌드 패키지 (.zip)` 버튼과 관련 ZIP/배치 패키징(`JSZip`, `Build_Scr.bat`, `Install_Scr.bat`, `*_OneClick_Exe_Build.bat`) 코드를 모두 제거했습니다.
- **`C# Source` 및 `Guide` 탭 제거**:
  - 상단 `C# Source` 코드 열람/복사 탭과 `Guide` 탭을 제거하여 스튜디오 인터페이스를 실시간 인터랙티브 미리보기 및 옵션 설정 중심으로 단순화했습니다.
- **데스크톱 앱 전용 빌드 및 적용**:
  - `.scr` 직접 컴파일(`앱 내 즉시 .scr 빌드`)과 원클릭 실행 파일 빌드·즉시 적용(`원클릭 EXE 빌드 & 적용`)은 Windows 데스크톱 앱 내부에서만 수행되며, 웹 브라우저 모드에서는 전체화면 시연 및 데스크톱 앱 전용 안내가 표시됩니다.

---

## 📌 v1.4.3 (2026-12-07)

### 🔗 출력 파일명 ↔ EXE 파일 속성 [파일 설명 / 제목] 자동 연동
- **출력 파일명 실시간 연동 (`resolveLinkedPeTitle`)**:
  - 화면 보호기 스튜디오에서 **출력 파일명 (`outputName`)**을 수정하면 **EXE 파일 속성(자세히 탭)**의 **파일 설명 / 제목 (`AssemblyTitle`)**이 즉시 동일하게 연동되어 반영됩니다.
  - 스튜디오 내 접힘 요약 및 확장 상세 패널(`출력 파일명 연동` 배지)에서 실시간 반영 값을 확인할 수 있으며, 컴파일되는 `.exe`/`.scr`의 `[assembly: AssemblyTitle]`·설치 완료 대화상자 제목·ZIP `README.txt`에도 일관 적용됩니다.
  - 워터마크 및 나머지 EXE 파일 속성(회사·제품·저작권·상표·자세한 설명·버전)의 `Pro 예정` 수정 잠금은 그대로 유지됩니다.

---

## 📌 v1.4.2 (2026-12-06)

### 🔒 워터마크 및 EXE 파일 속성(자세히) 수정 잠금 — 추후 Pro 지원 예정
- **워터마크 편집 잠금 (`WATERMARK_PRO_LOCKED`)**:
  - 스튜디오 우측 하단 반투명 워터마크의 표시 ON/OFF, 문구(`https://ahbiyoutvibe.blogspot.com/`), 투명도(`45%`) 수정을 잠금 처리하고 `Pro 예정` 배지 및 안내 문구를 표시했습니다.
- **EXE 파일 속성 → 자세히(PE 메타데이터) 편집 잠금 (`PE_METADATA_PRO_LOCKED`)**:
  - 원클릭 EXE/SCR `AssemblyInfo` 편집 필드를 읽기 전용으로 잠금 처리(펼쳐서 현재 반영 값 열람은 가능)하고, 코드 생성기(`generateCSharpSource`, `generateHtmlSource`, `generateZipReadme`)와 캔버스 렌더링에서도 공식 기본값으로 고정되도록 강제했습니다.
  - 해당 커스터마이징 기능은 추후 **Pro 버전**에서 해제 지원될 예정입니다.

---

## 📌 v1.4.1 (2026-12-06)

### 🏷️ 기본 워터마크 블로그 주소 변경 및 EXE 파일 속성(자세히) 공식 채널·회사 정보 동기화
- **기본 워터마크 문구 변경**:
  - 스튜디오 우측 하단 반투명 워터마크의 기본 문구 및 입력 플레이스홀더를 공식 구글 블로그 주소(`https://ahbiyoutvibe.blogspot.com/`)로 변경했습니다.
- **EXE 파일 속성 → 자세히(PE `VS_VERSION_INFO`) & 앱·설치기 메타데이터 일괄 반영**:
  - 원클릭 빌드 `.exe`/`.scr`(`AssemblyInfo`), Tauri 데스크톱 실행 파일(`tauri.conf.json`), Inno Setup 설치 파일(`VersionInfo*`)의 **자세히** 속성 탭에 공식 제작자 및 채널 정보를 일관되게 반영했습니다.
  - 반영 항목: **개발자** `AhBiYout` · **저작권** `Copyright © 2026 AhBiYout All rights reserved.` · **소속회사** `(주)청운정보시스템` · **소속** `https://www.cisnet.co.kr` · **공식 구글 블로그** `https://ahbiyoutvibe.blogspot.com/` · **GitHub 저장소** `https://github.com/AhBiYout-all`
  - `AssemblyInformationalVersion` 어트리뷰트를 추가하여 Windows 탐색기 속성 창에서 제품 버전과 파일 버전이 함께 정확히 표시되도록 개선했습니다.

---

## 📌 v1.4.0 (2026-12-06)

### 📦 화면 보호기(.scr) 제작 스튜디오 — 원클릭 EXE 패키지 빌드·즉시 적용 · 워터마크 · 파일 속성(자세히) 지원
- **이중 모드 원클릭 EXE 패키지 (`compile_one_click_exe` / `_OneClick_Exe_Build.bat`)**:
  - Windows 내장 C# 컴파일러(`csc.exe` + UTF-8 BOM/`/utf8output`)로 **단일 원클릭 실행 파일(`*_OneClick.exe`)**을 즉시 빌드합니다.
  - `.exe`를 실행(더블클릭 또는 `/install`, `/apply-silent`)하면 `%LOCALAPPDATA%\AhBiYout\Screensavers\*.scr` 경로에 화면 보호기를 자동 설치하고, `HKCU\Control Panel\Desktop` 레지스트리 등록 및 `SystemParametersInfoW` + `WM_SETTINGCHANGE` 브로드캐스트로 **Windows 화면 보호기를 즉시 활성화**합니다.
  - `.scr`로 호출될 때(`/s`, `/c`, `/p <HWND>`)는 다중 모니터 60FPS 화면 보호기로 동작하며, 웹 환경 ZIP 패키지에서도 `*_OneClick_Exe_Build.bat` 자동 빌드·즉시 적용 스크립트를 함께 제공합니다.
- **우측 하단 반투명 워터마크 (`DrawWatermark` / HTML5 / 실시간 캔버스)**:
  - 표시 여부(ON/OFF), 사용자 문구, 투명도 슬라이더(`10% ~ 90%`)를 스튜디오에서 직접 편집하고 실시간 60FPS 미리보기에서 즉시 확인할 수 있습니다.
  - 보조 모니터 OLED 암전 모드(`primary_active_black_secondary`) 사용 시 주 모니터에만 워터마크를 렌더링해 번인 예방 목적을 유지합니다.
- **Windows 파일 속성 → 자세히(PE `VS_VERSION_INFO`) 메타데이터 자동 채움 & 편집**:
  - `AssemblyTitle`(파일 설명/제목), `AssemblyDescription`(자세한 설명), `AssemblyCompany`(회사), `AssemblyProduct`(제품 이름), `AssemblyVersion`/`AssemblyFileVersion`/`AssemblyInformationalVersion`(버전 `X.Y.Z.W` 정규화), `AssemblyCopyright`(저작권), `AssemblyTrademark`(상표/저장소)를 공식 기본값으로 자동 채움하고 스튜디오 내에서 자유롭게 편집·초기화할 수 있습니다.

---

## 📌 v1.3.0 (2026-12-06)

### 🕒 화면 보호기(.scr) 제작 스튜디오 — 시계 & 날짜 디자인 테마 5종 추가
- **시계 & 날짜 전용 5대 디자인 테마 (`ClockDesignStyle`)**:
  1. **레트로 플립 카드 (`flip_card`)**: 시·분·초 분할 카드, 중앙 플립 심(Seam) 라인, 12시간 AM/PM 태그 및 하단 날짜 바.
  2. **아날로그 다이얼 (`analog_classic`)**: 60분 눈금·시/분/초침(부드러운 스윕 초침) 원형 다이얼 + 하단 디지털 시계 및 날짜 조합.
  3. **원형 프로그레스 링 (`radial_ring`)**: 초·분 실시간 진행률을 표시하는 이중 원형 아크 게이지 + 중앙 디지털 시계 및 날짜.
  4. **캘린더 에디토리얼 (`editorial_calendar`)**: 연월 헤더·대형 일자·요일 카드 블록과 수직 구분선, 우측 대형 시간 표기 조합.
  5. **미니멀 모던 (`minimal`)**: 대형 타이포그래피 시계와 포인트 구분선 및 날짜·커스텀 문구 배치.
- **날짜 표기 스타일 4종 & 듀얼 컬러·크기 커스터마이징**:
  - `2026년 12월 06일 일요일` / `2026-12-06 SUN` / `2026.12.06 (일)` / `DEC 06, 2026 · SUN` 4가지 포맷 지원 (OS 로케일 무관 일관 출력).
  - 글자 색상 + 포인트 색상(`clockAccentColor`) 및 시계 크기 슬라이더(`36px ~ 104px`) 추가.
  - 실시간 웹 캔버스(`clockRenderer.ts`), 독립 HTML5 내보내기, 네이티브 C# `.scr` WinForms GDI+ 코드에 100% 동일 반영.

---

## 📌 v1.2.0 (2026-12-06)

### 🔍 화면 보호기 미작동 정밀 진단 및 Windows 전원 설정 연동
- **미작동 원인 통합 진단기 (`진단 & 전원` 탭)**:
  - **전원 타이머 충돌 감지**: Windows 디스플레이 끄기 시간(`powercfg /query`)이 화면 보호기 대기 시간보다 짧아 화면 보호기가 작동하지 않는 충돌을 자동 탐지하고 **[원클릭 자동 교정]** 제공.
  - **그룹 정책(GPO) 제한 검사**: `HKCU/HKLM\Software\Policies\Microsoft\Windows\Control Panel\Desktop` 차단 정책 여부 확인.
  - **절전 방해 요청 감시**: `powercfg /requests` 기반의 활성 디스플레이/시스템 점유 프로세스 확인.
- **전원 옵션 동기화 및 1분 단위 대기 시간 확장**:
  - 대기 시간을 기존 5분 단위에서 `0분(즉시), 1, 2, 3, 5, 10, 15, 20, 30, 45, 60분`으로 세분화.
  - `.bat` 내보내기 및 즉시 적용 시 `powercfg /change monitor-timeout-ac` 구문을 선택적으로 연동 가능.

### ⚡ 원클릭 프로필 프리셋 & 시스템 `.scr` 자동 스캔
- **상황별 원클릭 프로필 프리셋**:
  - 기본 3종(`보안 업무 모드`, `OLED 번인 방지`, `발표 / 시연 모드`) 및 `localStorage` 영속 사용자 정의 프리셋 저장/삭제 지원.
- **시스템 `.scr` 자동 스캔 및 실제 경로 선택**:
  - `C:\Windows\System32` 및 `SysWOW64` 내 설치된 `.scr` 파일을 자동 탐색해 목록화하고, Tauri 네이티브 파일 다이얼로그로 커스텀 `.scr` 절대 경로 선택 지원.

### 🎨 스튜디오 커스텀 이미지 로고 지원 & 앱 내 `.scr` 직접 빌드
- **커스텀 이미지 & 로고 템플릿 (`image_showcase`)**:
  - PNG, JPG, WEBP, SVG 이미지를 업로드하면 자동 리사이즈 후 Base64로 C# 소스코드에 내장하여 외부 파일 의존성 없는 단일 `.scr` 실행 파일 생성.
  - `Float`, `Bounce`, `Pulse` 3대 모션 효과, 크기·투명도·하단 브랜드 문구 조절 및 60FPS 실시간 캔버스 지원.
- **Tauri 내장 `csc.exe` 직접 컴파일 & 웹 전체화면 시연**:
  - 데스크톱 앱에서는 ZIP 압축 해제 없이 스튜디오 안에서 즉시 `.scr` 실행 파일을 빌드하고 메인 목록에 자동 등록.
  - 웹 환경에서도 HTML5 캔버스 기반 전체화면 시연 및 실시간 시뮬레이션 모드 완벽 지원.

### 🧹 컴팩트 `600px` 레이아웃 정리 및 공식 문서 체계 현행화
- 상단 헤더의 디버그성(`TEST UPDATE`)·중복 버튼 및 장식용 점 애니메이션을 제거하고, `설정 & 프리셋` · `진단 & 전원` · `배치 스크립트` 3-탭 구조로 시인성과 조작성을 대폭 개선했습니다.
- `docs/` 문서 일괄 `v1.2.0` 동기화: `docs/GITHUB_README.md` 신설, `docs/BLOG_POST.md` 작성 모드/HTML 편집 모드 10단계 규격화 및 기능 개선 전용 전체 히스토리 정리 완료.

---

## 📌 v1.1.0 (2026-10-09)

### 🎨 Windows 화면 보호기 (.scr) 만들기 스튜디오 및 🖥️ 다중 모니터 (듀얼/트리플) 완벽 대응
- **나만의 화면 보호기(.scr) 제작 스튜디오 (`ScrMakerModal.tsx`) 신설**:
  - Windows 표준 `.scr` 파일(PE 실행 파일)을 손쉽게 디자인하고 생성하는 올인원 스튜디오 탑재.
  - 5가지 감각적인 60FPS 애니메이션 프리셋:
    1. **Matrix Digital Rain**: 네온 그린 디지털 카타카나/라틴 코드 비 효과
    2. **Mystic Starfield 3D Warp**: 입체 3차원 우주 별무리 워프 시뮬레이션
    3. **Retro Bouncing DVD**: 모서리를 튕겨 다니는 레트로 DVD 스타일 바운싱 로고
    4. **Cyber HUD & Clock**: 사이버펑크 레이더 원형 HUD 및 대형 디지털 시계
    5. **Neon Particle Mesh**: 상호 연결되는 네온 파티클 콘스텔레이션 네트워크
  - 로고 텍스트, 타이틀 브랜딩, 폰트 패밀리, 기본/보조 컬러, 파티클 수, 이동 속도 실시간 커스텀 지원.
  - Windows 화면 보호기 표준 CLI 인자 (`/s` 전체화면, `/c` 설정창, `/p <HWND>` 제어판 미니어처 임베딩) 100% 준수.
- **다중 모니터 (듀얼/트리플/다중 디스플레이) 완벽 대응 아키텍처**:
  - `Screen.AllScreens`를 순회하여 연결된 모든 디스플레이에 독립 전체화면 창 개별 생성.
  - WinForms의 `WindowState.Maximized` 호출 시 OS가 보조 모니터 창을 주 모니터로 강제 낚아채는 고질적 버그 원천 차단 (`FormStartPosition.Manual` + `Bounds = screen.Bounds` + `FormWindowState.Normal`).
  - `SetProcessDpiAwareness(2)` (Per-Monitor v2 DPI 인식) 지원으로 4K(150%) + FHD(100%) 등 이종 배율/해상도 환경에서 왜곡 및 잘림 방지.
  - 마우스 미세 진동 및 모니터 경계 좌표 점프로 인한 조기 꺼짐을 방지하는 15px 지터 필터 및 어느 화면에서든 입력 감지 시 모든 창이 동시 종료되는 일괄 동기화(Exit Sync).
  - 다중 모니터 2대 동작 모드 선택 지원:
    1. `모든 모니터 동시 애니메이션 실행 (권장)`
    2. `주 모니터 활성화 + 보조 모니터 암전 (OLED 번인 방지 및 절전)`
- **1-클릭 빌드 패키지 (.zip) 다운로더 탑재**:
  - `JSZip`을 통해 C# 소스코드(`Program.cs`), `build.bat`(csc.exe 자동 탐색: .NET Framework 4.8 / .NET Core 6/8/9), 가이드 문서를 원클릭 압축 다운로드하여 로컬에서 외부 툴 없이 1초 만에 `.scr` 파일 빌드 가능.
- **기술 가이드 문서 등록 (`docs/SCREENSAVER_SCR_MAKER_GUIDE.md`)**:
  - 화면 보호기 동작 원리, Win32 CLI 인자 처리, C# P/Invoke, 더블 버퍼링 GDI+, 다중 모니터 5대 핵심 기술 과제 및 배포 체크리스트 수록.

### 💎 순수 창작 네이티브 DLL (`ScreensaverCore.dll`) 탑재 및 기존 DLL 결함 전면 개선
- **순수 창작 Win32 네이티브 DLL (`ScreensaverCore.dll`) 신설**:
  - 외부 프로세스(`reg.exe`, `powershell.exe`) 의존성을 제거하고 0.08ms 이내에 Win32 레지스트리를 원자적으로 갱신.
  - `SystemParametersInfoW(SPI_SETSCREENSAVEACTIVE, ...)` 및 `SystemParametersInfoW(SPI_SETSCREENSAVETIMEOUT, ...)`와 `WM_SETTINGCHANGE` 500ms 논블로킹 브로드캐스트를 결합하여 **재부팅 없이 0.01초 만에 화면 보호기 즉시 활성화**.
  - `ApplyScreensaverSettingsRundll32` 및 `TriggerPreviewRundll32` 등 **100% 스택 안전한 `rundll32.exe` 전용 CALLBACK 엔트리포인트** 구현.
  - `DllMain` 내 `SetDefaultDllDirectories(LOAD_LIBRARY_SEARCH_SYSTEM32)`를 통한 CWE-427 DLL 하이재킹 취약점 방어.
  - C-ABI 소스코드(`native/ScreensaverCore/`), 모듈 정의서(`.def`), 빌드 스크립트(`build_dll.bat`) 완비.
- **기존 DLL 및 전통적 방식의 오류 정밀 분석 및 개선**:
  - `desk.cpl`의 Windows 11 폐지 문제 해결: Win32 표준 코어 API(`Advapi32`, `User32`, `Shell32`) 직접 호출로 Windows 10/11 전 에디션 영구 호환.
  - `rundll32 user32.dll` 비표준 호출로 인한 스택 오염(Stack Corruption / Crash 0xC0000005) 원천 차단.
  - Visual C++ 재배포 패키지(`vcruntime140.dll`) 누락 문제 해결: 정적 링크(`/MT`) 순수 C 컴파일로 단독 무설치 구동 보장.
- **상세 명세서 문서 등록 (`docs/DLL_SPECIFICATION.md`)**:
  - 아키텍처 다이어그램, Win32 매핑 표, API 시그니처, rundll32 규격, 언어별(C/C++, C#, Rust, Python, Batch) 연동 예제, 벤치마크 수록.
- **UI 및 배치 스크립트 연동**:
  - 상단 헤더에 `[DLL Core]` 기술 명세 인스펙터 모달창(`DllInfoModal.tsx`) 연동.
  - 화면 보호기 선택란 옆에 **[미리보기 테스트 (Test Preview)]** 버튼 신설하여 선택한 `.scr` 파일을 실시간 즉시 시연 가능.
  - 생성되는 `.bat` 배치 파일에 `ScreensaverCore.dll`이 동일 폴더에 있을 경우 0ms로 즉각 처리하는 우선 분기 자동 탑재.

### 🚀 GitHub Releases 기반 실시간 자동 업데이트 및 배포 자동화 파이프라인 구축
- **제작자 및 공식 채널 일원화**:
  - 개발자: `AhBiYout`
  - GitHub 사용자 이름: `AhBiYout-all`
  - GitHub 공식 저장소: [https://github.com/AhBiYout-all/screensavergenerator](https://github.com/AhBiYout-all/screensavergenerator)
  - 공식 구글 블로그: [https://ahbiyoutvibe.blogspot.com/](https://ahbiyoutvibe.blogspot.com/)
  - 소속: [https://www.cisnet.co.kr](https://www.cisnet.co.kr)
- **GitHub Actions 워크플로우 런타임 최신화 (Node.js 20 EOL 대응)**:
  - Node.js 20 수명 종료(2026 EOL)에 맞춰 CI/CD 워크플로우(`.github/workflows/release.yml`)를 **Node.js 22 LTS**로 업그레이드하여 경고 없이 원활한 빌드 보장.
  - 릴리즈 에셋은 **설치 인스톨러 파일만** 첨부하도록 엄격 제한 (`release-installers/*_Installer_*.exe`).
- **Inno Setup 폴더 풀림(Unpacked Multi-File) 개별파일 설치 인스톨러 (`installer/screensavergenerator-setup.iss`)**:
  - 실행 파일 및 핵심 네이티브 리소스만 개별 압축 해제 배치하여 가볍고 깔끔한 프로그램 폴더 구조 구현. 불필요한 개발 문서(`.md`) 및 단독 포터블 압축본 패키징 배제.
  - **기존 설치 감지 및 지능형 업그레이드**: 이전 설치본을 레지스트리에서 자동 감지하여, 대화형 설치 시 기존 버전 제거 후 신규 설치(권장) / 덮어쓰기 / 취소 선택 지원.
  - **무인 설치 옵션(Silent Install) 완벽 지원**: `/SILENT`, `/VERYSILENT`, `/SUPPRESSMSGBOXES` 스위치 실행 시 대화 상자 없이 즉시 자동 덮어쓰기/업그레이드 수행.
- **[배포/설치 단계] 시스템 방화벽 규칙 사전 조용히 등록 (Quiet Firewall Registration)**:
  - 인스톨러 실행(`[Run]`) 시 숨김 모드로 `netsh advfirewall`을 호출하여 2가지 명칭의 인바운드/아웃바운드 규칙 자동 등록:
    1. 기본 이름: `화면보호기설정`
    2. 버전 정보 부착 이름: `화면보호기설정 v1.1.0`
  - 프로그램 삭제(`[UninstallRun]`) 시 등록했던 방화벽 규칙 자동 정리.
- **개인정보 보호 강화**:
  - 커밋 및 메타데이터에서 개인 이메일 업로드 원천 차단 (`AhBiYout-all@users.noreply.github.com` 적용).
- **GitHub Releases 실시간 자동 업데이트 시스템 (`UpdateModal`)**:
  - 앱 실행 시 GitHub Releases API (`api.github.com/repos/AhBiYout-all/screensavergenerator/releases/latest`)를 비동기로 실시간 조회.
  - Semantic Versioning 기반 비교 로직(`compareSemver`)을 통해 새 버전 출시 시 **업데이트 알림 팝업 모달창이 자동 실행**.
  - 업데이트 팝업 구성:
    1. 현재 버전 vs 최신 버전 비교 배지 (예: v1.0.9 ➔ v1.1.0)
    2. GitHub 저장소 경로 안내 및 원클릭 클립보드 복사 버튼
    3. 최신 릴리스 상세 변경 내역(Release Notes) 스크롤 뷰
    4. [지금 업데이트] 다운로드 바로가기 버튼 및 [GitHub 저장소 열기] 링크
    5. [나중에 하기] 및 [이 버전 건너뛰기] 설정 저장
  - 상단 헤더 버전 배지 클릭 시 수동 업데이트 확인 및 사전 테스트를 위한 `TEST UPDATE` 트리거 지원.
- **저장소 불필요 파일 정리 및 .gitignore 전면 고도화**:
  - `src-tauri/target/`(수백 MB의 Rust 컴파일 캐시), 바이너리 파일(`*.exe`, `*.msi`, `*.apk`), `.vite/`, IDE 설정, OS 캐시 등 불필요한 파일이 Git에 업로드되지 않도록 `.gitignore` 규칙을 대폭 보강.

---

## 📌 v1.0.9 (2026-09-16)

### 🔗 하단 푸터 웹사이트 링크(소속 및 블로그) 열기 문제 해결
- **문제 원인 분석**:
  - Windows 데스크톱 앱(Tauri WebView2) 환경에서 표준 HTML `<a target="_blank">` 링크를 클릭할 때, WebView2의 보안 정책으로 인해 기본 웹 브라우저(Edge, Chrome 등)가 실행되지 않고 클릭 이벤트가 차단/무시되는 현상 발생.
  - 웹 브라우저(iFrame 또는 팝업 차단 환경)에서도 새 창 열기 차단 시 사용자에게 아무런 안내가 없어 링크가 깨진 것처럼 인식됨.
- **해결 조치**:
  1. **Tauri 네이티브 커맨드 (`open_url`) 신설**: Rust 백엔드(`src-tauri/src/lib.rs`)에 시스템 기본 웹 브라우저를 안전하게 호출하는 `open_url` 커맨드 추가 (`cmd /C start "" "<url>"` 및 `explorer.exe` 폴백).
  2. **프론트엔드 연동 핸들러 (`handleOpenExternalUrl`) 구현**:
     - 데스크톱 앱 환경(`__TAURI_INTERNALS__`) 감지 시 Rust 커맨드를 호출하여 사용자의 기본 웹 브라우저에서 사이트가 즉시 열리도록 처리.
     - 웹 브라우저 환경에서는 `window.open` 실행 및 팝업 차단 시 자동으로 URL을 클립보드에 복사하고 친절한 토스트 안내 제공.
  3. **UI/UX 개선**: 소속([cisnet.co.kr](http://www.cisnet.co.kr/)) 및 공식 블로그([ahbiyoutvibe.blogspot.com](https://ahbiyoutvibe.blogspot.com/)) 링크에 외부 링크 아이콘(`ExternalLink`)과 클릭 안내 툴팁 추가.
  4. **버전 전면 동기화**: `package.json`, `tauri.conf.json`, `App.tsx`, 빌드 스크립트 및 문서를 `v1.0.9`로 승격.

---

## 📌 v1.0.8 (2026-09-16)

### ⚙️ Tauri Rust Crate 및 NPM 패키지 버전 불일치(Mismatch) 해결
- **문제 원인 분석**:
  - `build.bat` 실행 시 `tauri build` 단계에서 아래 오류와 함께 빌드가 중단되는 현상 발생:
    `Found version mismatched Tauri packages: tauri (v2.10.3) : @tauri-apps/api (v2.11.1)`
  - 원인: `@tauri-apps/api`가 `2.11.x`로 설치된 반면, Rust 백엔드의 `src-tauri/Cargo.toml`에 `tauri` 크레이트가 `2.10.3`으로 지정되어 있어 Tauri CLI의 버전 정합성 검사(Major/Minor Release Check)를 통과하지 못함.
- **해결 조치**:
  1. `src-tauri/Cargo.toml`의 `tauri` 크레이트 버전을 `2.11.1`로, `tauri-build` 버전을 `2.6.3`으로 업데이트.
  2. `package.json`의 `@tauri-apps/api` 및 `@tauri-apps/cli`를 `^2.11.1`로 정합성 일치.
  3. `build.bat`의 [4/6] 단계에 `src-tauri\Cargo.lock`이 존재할 경우 `cargo update -p tauri -p tauri-build`를 자동 실행하도록 동기화 로직 추가.
  4. 앱 버전 배지, 푸터 및 빌드 산출물(`release/화면보호기설정_v1.0.8.exe`, `release/ScreensaverSetup_v1.0.8.exe`)을 `v1.0.8`로 승격.

---

## 📌 v1.0.7 (2026-09-16)

### 🔌 데스크톱 빌드 및 Tauri 기본 포트 3036 설정
- **기본 포트 3036 변경**:
  - Windows 자동 빌드 스크립트(`build.bat`)의 사용자 입력 기본 포트를 `3036`으로 변경 (`Enter port number [Default 3036]: `).
  - 포트 설정 스크립트(`scripts/update-port.js`)의 fallback 기본 포트를 `3036`으로 동기화.
  - `src-tauri/tauri.conf.json`의 `build.devUrl` 기본값을 `http://localhost:3036`으로 변경하여 로컬 포트 충돌(예: 기존 3000번 점유) 방지.
- **버전 및 UI 동기화**:
  - `package.json`, `tauri.conf.json` 버전을 `1.0.7`로 업데이트.
  - 앱 화면 상단 헤더 배지(`v1.0.7`) 및 하단 푸터 표기 동기화.
  - 빌드 산출물 파일명(`release/화면보호기설정_v1.0.7.exe`, `release/ScreensaverSetup_v1.0.7.exe`) 연동.

---

## 📌 v1.0.6 (2026-09-16)

### 🐛 설정 적용 시 "Input redirection is not supported" 오류 해결
- **문제 원인 분석**:
  - 앱 내에서 **[설정 적용]** 버튼을 누를 때 생성된 배치 스크립트의 하단 `timeout /t 10 >nul` 명령이 백그라운드 프로세스(표준 입출력이 리다이렉션되거나 `CREATE_NO_WINDOW`로 실행되는 환경)에서 실행되면서 발생.
  - Windows `timeout.exe`는 비대화형(Non-interactive) 환경 및 표준 입력이 리다이렉션된 환경에서 `ERROR: Input redirection is not supported, exiting the process immediately.` 오류(종료 코드 1)를 출력하고 강제 종료되어 앱에서 오류 토스트가 발생함.
- **해결 조치**:
  1. **Tauri 자동 적용 인자 분기 (`TAURI_AUTO_APPLY`)**: 백엔드에서 `apply_settings` 실행 시 넘겨주는 `TAURI_AUTO_APPLY` 인자를 감지하여, 레지스트리 등록 및 시스템 동기화 완료 즉시 `exit /b 0`으로 정상 종료되도록 조치 (10초 대기 없이 즉시 완료 처리).
  2. **Timeout 리다이렉션 및 안전 대체(Fallback) 적용**: 독립 실행(`.bat` 파일 직접 실행) 시에도 입출력 리다이렉션 환경에서 오류가 나지 않도록 `timeout /t 10 >nul 2>&1 || ping 127.0.0.1 -n 11 >nul 2>&1`로 개선.
  3. **Tauri 백엔드 프로세스 호출 안정화**: `cmd /C call "..."` 구문 적용 및 `Stdio::null()` 처리, 실행 완료 후 임시 배치 파일 정리 로직 추가.
  4. **버전 전면 동기화**: `package.json`, `tauri.conf.json`, `App.tsx`, `scripts/` 및 `docs/` 문서를 Semantic Versioning에 맞춰 `v1.0.6`으로 승격.

---

### 🏷️ 개발자·소속·공식 블로그 메타데이터 및 UI 동기화
- **공식 정보 규격화**:
  - 개발자: `AhBiYout`
  - 소속: `http://www.cisnet.co.kr/` (cisnet)
  - 구글 블로그: `https://ahbiyoutvibe.blogspot.com/`
- **앱 UI 버전 노출 강화**: 앱 화면 상단 헤더에 버전 배지(`v1.0.5`)를 추가하고, 하단 푸터에 정확한 소속 및 블로그 하이퍼링크와 버전 정보를 동시 표기하여 사용자 화면에서 현재 버전을 즉시 식별 가능하도록 개선.

### 📐 Semantic Versioning (MAJOR.MINOR.PATCH) 3단계 원칙 정립
- **체계적 버전 관리 원칙 확립**:
  - `MAJOR` (x.0.0): 아키텍처 재설계, 호환되지 않는 주요 API/UI 변경
  - `MINOR` (1.x.0): 하위 호환성을 유지하는 신규 기능 추가
  - `PATCH` (1.0.x): 버그 수정, 문서 보강, 성능 최적화, 메타데이터 동기화
- `docs/VERSIONING.md` 문서를 신설하여 코드 수정 발생 시 패치노트 기록 및 버전 동기화 워크플로우를 문서화.

### 📚 문서 체계 및 블로그 게시용 자료 신설
- `docs/` 폴더 내 문서 전면 업데이트 (`README.md`, `MANUAL.md`, `PATCH_NOTES.md`).
- `docs/BLOG_POST.md` 신설: 공식 구글 블로그에 즉시 업로드 가능한 고품질 설명문 원고 및 추천 해시태그 가이드 수록.

### ⚙️ 자동 빌드 스크립트 (build.bat) 및 아티팩트 버전 동기화
- `package.json`의 최신 버전(`1.0.5`)을 실시간으로 감지하여 `release/` 폴더에 `화면보호기설정_v1.0.5.exe` 및 `ScreensaverSetup_v1.0.5.exe`가 자동으로 생성되도록 연동.
- Windows CRLF(`\r\n`) 개행 포맷 보장 및 영문 출력 콘솔로 안정성 확보.

---

## 📌 v1.0.4 (2026-07-22)

### 🎨 저작권 표기 및 문서화 강화
- **저작권 표기 규격화**: 하단 푸터 표기를 `Copyright © AhBiYout All rights reserved.` 규격 문구로 업데이트.
- **문서화(Docs) 폴더 신설**: `docs/` 디렉토리를 생성하고 앱 개요(`README.md`), 상세 사용 설명서(`MANUAL.md`), 버전별 변경 이력(`PATCH_NOTES.md`) 추가.

### ⚙️ 자동 빌드 스크립트 (build.bat) 및 Unicode 파일명 보장
- **사용자 포트 지정 가능**: `build.bat` 실행 시 기본 포트(3000) 외 원하는 포트 번호를 사용자 입력을 통해 지정 가능하도록 확장.
- **cmd.exe 인코딩 및 구문 오류 방지**: Windows CMD 환경에서 한글 깨짐 및 구문 해석 오류로 창이 즉시 닫히던 문제를 해결하기 위해 배치 메시지를 영문 및 `chcp 65001` UTF-8 지원으로 표준화.
- **Node.js 기반 릴리스 아티팩트 자동 생성 (`scripts/copy-release.js`)**: Windows `cmd.exe` 파일명 한글 깨짐 현상을 근본적으로 해결하기 위해 Node.js 유니코드(UTF-16 API) 전용 복사 스크립트를 적용하여 `화면보호기설정_v1.0.4.exe` 및 영문 `ScreensaverSetup_v1.0.4.exe` 파일이 모두 정상적인 한글/영문 이름으로 생성되도록 조치.
- **Tauri 버전 호환성 및 무설치 Executable 빌드 최적화**: `@tauri-apps/api` 및 `@tauri-apps/cli` 패키지 버전을 `^2.11.0`으로 정렬하고, `TAURI_CLI_STRICT_VERSION_CHECKS=false` 옵션을 배치 빌드에 적용하여 로컬 환경의 Tauri 패키지 마이너 버전 차이로 인한 빌드 중단을 방지 및 `tauri build --no-bundle` 연동으로 실행 파일(.exe) 정상 생성.


---

## 📌 v1.0.3 (2026-04-22)

### 🛠 배치 파일 인코딩 및 줄바꿈 최적화
- **인코딩 사양 변경**: BOM이 포함된 UTF-8에서 순수 **`UTF-8 (BOM 없음)`** 표준 인코딩으로 변경.
- **Windows CRLF 개행 강제**: 스크립트 저장 시 모든 줄바꿈을 `\r\n`(CRLF)으로 통일하여 윈도우 메모장 및 CMD에서 구문 오류 방지.
- **`@chcp 65001 >nul` 명령어 포함**: 배치 파일 실행 시 자동으로 코드페이지를 UTF-8로 전환하여 터미널 한글 출력 안정성 확보.

### 📦 Tauri dependencies & NPM packages 버전 정렬
- Rust `tauri-plugin-dialog (v2.7.0)`과 `@tauri-apps/plugin-dialog (~2.7.0)` 버전 불일치로 인한 빌드 에러 해결.
- Rust `tauri-plugin-fs (v2.5.0)`과 `@tauri-apps/plugin-fs (~2.5.0)` 버전 동기화.

---

## 📌 v1.0.2 (2026-04-22)

### 🔒 다운로드 경로 및 파일 삭제 버그 수정 (Rust 원스톱 다이얼로그)
- **증상**: 브라우저 다운로드 샌드박스로 인해 사용자가 지정한 폴더 대신 '다운로드' 폴더로 강제 저장되고, 앱 종료 시 파일이 자동 삭제되던 현상 발생.
- **해결**: 
  - JavaScript 단의 파일 쓰기를 거치지 않고, Rust 백엔드에서 `save_bat_with_dialog` 원스톱 커맨드를 구현.
  - Rust 네이티브 다이얼로그(`rfd` 라이브러리)를 호출하여 사용자가 선택한 실제 파일 시스템 경로에 직접 쓰기를 수행하도록 변경.
  - 파일 삭제 방지 및 지정 폴더 저장 신뢰성 100% 확보.

---

## 📌 v1.0.1 (2026-04-22)

### ✨ 레지스트리 즉시 적용 및 동기화 커맨드 추가
- `apply_settings` 커맨드를 도입하여 `.bat` 파일을 내려받지 않고도 앱 내에서 클릭 한 번으로 Windows 레지스트리 수정 및 화면 보호기 즉시 적용 구현.
- `SystemParametersInfo` Win32 API 및 PowerShell interop 기반 동기화 스크립트 작성.
- `get_current_settings` 커맨드를 구현하여 앱 시작 시 현재 PC의 화면 보호기 상태를 자동 판독하여 화면에 표시.

---

## 📌 v1.0.0 (2026-04-21)

### 🎉 최초 릴리스 (Initial Release)
- Windows 화면 보호기 옵션(켜기/끄기, 종류 선택, 대기 시간, 암호 보호) 설정 인터페이스 구현.
- 기본 화면 보호기(3D 텍스트, 비눗방울, 갈고리 상자, 리본, 사진 등) 및 사용자 지정 커스텀 `.scr` 파일 지원.
- 실시간 배치 스크립트 미리보기 및 클립보드 복사 기능 지원.
- React 19 + Tailwind CSS v4 + Tauri v2 기반 UI 디자인 및 빌드 시스템 구성.
