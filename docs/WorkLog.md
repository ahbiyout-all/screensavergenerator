# 작업 로그 (Work Log)

> **프로젝트**: Windows 10/11 화면 보호기 설정 관리자 및 배치 파일 생성기 (`screensavergenerator`)  
> **개발자**: AhBiYout (Git: `AhBiYout-all`) | **저작권**: AhBiYout  
> **소속회사**: (주)청운정보시스템 ([https://www.cisnet.co.kr](https://www.cisnet.co.kr)) | **공식 블로그**: [https://ahbiyoutvibe.blogspot.com/](https://ahbiyoutvibe.blogspot.com/)  
> **GitHub 저장소**: [https://github.com/AhBiYout-all](https://github.com/AhBiYout-all) ([screensavergenerator](https://github.com/AhBiYout-all/screensavergenerator))

## 📅 2026-12-14: v1.4.24 `ScreensaverCore.dll` 자동 빌드·Inno Setup 멀티파일 패키징 & 런타임 연동

### 1. 작업 개요
- **원인 진단**:
  - `installer/screensavergenerator-setup.iss`에 `ScreensaverCore.dll`이 정의되어 있었으나 `skipifsourcedoesntexist` 플래그와 CI/`build.bat` 내 DLL 빌드 단계 누락으로 설치 시 `ScreensaverCore.dll`이 생략되고, `%TEMP%\apply_screensaver.bat` 실행 시 `%~dp0ScreensaverCore.dll`이 `{app}`을 찾지 못하는 문제를 확인했습니다.
- **수정 사항 (`native/ScreensaverCore/build_dll.bat`, `.github/workflows/release.yml`, `scripts/*`, `installer/screensavergenerator-setup.iss`)**:
  - `build_dll.bat`에 `vswhere.exe` + `vcvars64.bat` 자동 탐지, `--nopause` 무인 빌드 플래그, 임시 빌드 부산물(`%TEMP%`) 분리, 실패 시 `exit /b 1` 처리를 추가했습니다.
  - `.github/workflows/release.yml`과 `scripts/generate-bat.js`(`build.bat`)에 `build_dll.bat --nopause` 및 로컬 `ISCC.exe` 자동 컴파일 단계를 추가하고, `scripts/copy-release.js`가 `ScreensaverCore.dll`·`icon.ico`를 함께 복사하도록 수정했습니다.
  - `installer/screensavergenerator-setup.iss`에서 `skipifsourcedoesntexist` 및 중복 경로를 제거해 `{app}` 폴더 풀림(Unpacked Multi-File) 설치 시 `ScreensaverCore.dll` 포함을 보장했습니다.
- **런타임 DLL 연동 및 버전 동기화 (`src-tauri/src/lib.rs`, `src/hooks/useScreensaver.ts`, `v1.4.24`)**:
  - `resolve_native_dll_path`·`verify_native_dll_loadable`(`LoadLibraryW`/`GetProcAddress`), `apply_settings`의 `{app}\ScreensaverCore.dll` 경로 치환 및 `.bat` 설치 경로 폴백 탐색을 적용하고 전체 버전·문서를 `v1.4.24`로 동기화했습니다.

---

## 📅 2026-12-14: v1.4.23 자아성찰(Self-Reflection & Deep Audit) 심층 감사 및 오류 수정

### 1. 작업 개요
- **Rust 백엔드 안정화 (`src-tauri/src/lib.rs`)**:
  - `query_desktop_reg` 키 조회를 토큰 경계 엄격 비교(`parts[0].eq_ignore_ascii_case(value)`)로 교정했습니다.
  - `remove_studio_scr_file`에 기본 Windows 시스템 `.scr` 7종 보호 가드 및 스튜디오 `.scr` 제거 시 `%WINDIR%\System32\` 동기화 정리 로직을 반영했습니다.
- **프론트엔드 훅 & 모달 수정 (`src/hooks/useScreensaver.ts`, `src/components/ScrMakerModal.tsx`)**:
  - `refreshSystemSettings`가 `fetchSystemSettings()`와 `scanScreensaversBridge()`를 병렬 수행하고 `studio` > `extra` > `scanned` 우선순위로 활성 `.scr`을 매칭하도록 일원화했습니다.
  - `ScrMakerModal`의 `Escape` 키 및 배경 클릭 닫기 시에도 Tauri 메인 창 크기(`600×800`) 복원이 동작하도록 통합하고, 정규화(`[^a-z0-9_]`) 기준 중복 파일명 검사, `image_showcase` 바운스 경계 클램핑 및 잔여 미번역 라벨 다국어화를 적용했습니다.
- **렌더러 & C# 생성기 정밀 점검 (`src/utils/clockRenderer.ts`, `src/utils/scrGenerator.ts`)**:
  - `clockRenderer.ts` `drawRoundedRect` 및 C# `CreateRoundRectPath`/HTML5 `drawRoundRect` 경계 가드, C# `matrix` `Math.Max(1, charSize)` 0 나눗셈 방지, `CultureInfo.InvariantCulture` 적용, 미사용 중복 P/Invoke 제거, `/p <HWND>` 미니 미리보기 5종 시계 비례 축소 스케일링을 반영했습니다.
- **스크립트 정리 · 버전 · 문서 일괄 동기화 (`v1.4.23`)**:
  - `package.json` 및 `scripts/ensure-crlf.js`의 삭제된 푸시 스크립트 참조를 정리하고, `package-lock.json`, `src/version.ts`, `tauri.conf.json`, `Cargo.toml`, `screensavergenerator-setup.iss`, `scripts/*` 및 `docs/*`를 `v1.4.23`으로 동기화했습니다.

---

## 📅 2026-12-14: v1.4.22 레트로 플립 카드 3D 넘기기 애니메이션 체크 옵션 & 전체 파이프라인 연동

### 1. 작업 개요
- **체크박스 옵션 및 상태 추가 (`src/types/screensaverMaker.ts`, `src/i18n.ts`, `src/components/ScrMakerModal.tsx`)**:
  - `ScrMakerConfig`에 `clockFlipAnimation: boolean`(기본값 `true`)을 추가하고, `flip_card` 디자인 선택 시 한/영 다국어 체크박스(`3D 카드 넘기기 애니메이션` / `3D Card Flip Animation`)로 켜고 끌 수 있도록 구현했습니다.
- **실시간 캔버스 · HTML5 · C# 네이티브 렌더러 정밀 구현 (`src/utils/clockRenderer.ts`, `src/utils/scrGenerator.ts`)**:
  - `clockRenderer.ts`의 전역 `(window as any)` 추적 상태를 타입 안전 모듈 `flipState`로 교체하고, 상/하단 클리핑을 분리해 3D 분할 플립 중 하단 숫자가 뒤집히지 않도록 교정했습니다.
  - `scrGenerator.ts`의 HTML5 내보내기 및 `.NET 4.0+` 호환 C# WinForms(`GraphicsState`, `SetClip`, `TranslateTransform`, `ScaleTransform`)에 동일한 `flipAnimEnabled` 토글과 3D 플립 렌더링을 반영했습니다.
- **파일 속성(자세히) 저작권 및 게시자 `AhBiYout` 통일 (`src/types/screensaverMaker.ts`, `src/utils/scrGenerator.ts`, `src/i18n.ts`, `src-tauri/tauri.conf.json`, `installer/screensavergenerator-setup.iss`)**:
  - Windows 탐색기 `[속성 → 자세히]` 및 Tauri 앱/Inno Setup/스튜디오 `.scr`·`.exe`의 `저작권`과 `게시자(회사)` 필드를 모두 `AhBiYout`으로 통일하고, 인스톨러 기존 경로 레지스트리 조회 시 이전 게시자 키 폴백을 함께 유지했습니다.
- **버전 관리 및 문서 동기화 (`v1.4.22`)**:
  - `package.json`, `package-lock.json`, `src/version.ts`, `tauri.conf.json`, `Cargo.toml`, `screensavergenerator-setup.iss`, `scripts/*` 및 `docs/` 전체 문서를 `v1.4.22`로 일괄 동기화했습니다.

---

## 📅 2026-12-13: v1.4.19 ~ v1.4.21 스튜디오 파일명·창 크기 복원, 기본 `.scr` 보호 및 플립 카드 모션

### 1. 작업 개요
- **v1.4.19 (`ScrMakerModal.tsx`, `screensaverMaker.ts`)**: 템플릿 카드별 개별 출력 파일명(`templateOutputNames`), 중복 출력 파일명 검증·차단, 스튜디오 모달 종료 시 Tauri 메인 창 크기(`600x800`, `unmaximize`) 복원을 구현했습니다.
- **v1.4.20 (`useScreensaver.ts`)**: 커스텀 화면 보호기 제거 시 기본 Windows 시스템 `.scr`(`scrnsave.scr`, `ssText3d.scr` 등) 삭제를 원천 차단하는 보호 가드를 추가했습니다.
- **v1.4.21 (`clockRenderer.ts`)**: 레트로 플립 카드 시계 테마에 시간 변경 시 3D 카드 넘기기 애니메이션을 도입했습니다.

---

## 📅 2026-12-13: v1.4.18 심층 감사 — 스튜디오 목록 등록·제거·미리보기 및 `.bat` 실행 오류 수정

### 1. 작업 개요
- **원인 분석 및 버그 수정**:
  - **`.bat` 실행 시 `'으로'` / `'분으로'` 인식 오류**: Windows `cmd.exe`의 `chcp 65001` UTF-8 다중바이트 파일 포인터 오프셋 버그와 `::` 의사 주석으로 발생함을 확인하고, `useScreensaver.ts`에서 `::` → `REM` 및 ASCII 에러 메시지로 교체하고 `src-tauri/src/lib.rs`에 Win32 `WideCharToMultiByte(CP_ACP)` 기반 `encode_bat_bytes_for_windows`를 도입해 `apply_settings` 및 `save_bat_with_dialog`가 로컬 CP949로 안전 저장·실행되도록 수정했습니다.
  - **스튜디오 목록 추가·제거·미리보기 실패**: `install_studio_scr_to_manager`, `remove_studio_scr_file` Tauri 커맨드를 추가해 `[현재 화면 보호기 목록에 추가]` 클릭 즉시 실제 `.scr`을 `%LOCALAPPDATA%\AhBiYout\Screensavers\`에 빌드·등록하고, `scan_system_screensavers`와 `preview_screensaver`가 스튜디오 경로를 우선 탐색하도록 수정했습니다.
  - **목록 영속화 및 `refreshSystemSettings` 덮어쓰기 방지**: `useScreensaver.ts`에서 `extraScreensavers`를 `localStorage`로 영속화하고 `refreshSystemSettings`/`initLoad`가 스튜디오 등록 항목을 `custom`으로 되돌리지 않도록 수정했으며, `App.tsx`에 등록된 `.scr` 칩 선택·제거(`×`) 및 파일 선택 후 `[목록 추가]` UI를 구현했습니다.
  - **`get_current_settings` 빈 화면 기본값 오류**: `SCRNSAVE.EXE`가 비어 있을 때 `"Mystify.scr"` 대신 `"scrnsave.scr"`를 반환하도록 수정했습니다.
- **버전 관리 및 문서 동기화 (`v1.4.18`)**:
  - `package.json`, `package-lock.json`, `src/version.ts`, `tauri.conf.json`, `Cargo.toml`, `screensavergenerator-setup.iss`, `scripts/*` 및 `docs/` 문서를 `v1.4.18`로 동기화했습니다.

---

## 📅 2026-12-08: v1.4.17 원클릭 프로필 프리셋 `내PC지킴이` 추가

### 1. 작업 개요
- **원클릭 프로필 프리셋 추가 (`src/constants/presets.ts`)**:
  - `BUILT_IN_PRESETS`에 `my_pc_guardian`(`내PC지킴이` / `My PC Guardian`) 항목을 추가했습니다 (`screensaver: 'ssText3d.scr'`, `timeoutMinutes: 10`, `isSecure: true`, `displayOffMinutes: 0`, `includePowerSync: true`, `isActive: true`).
- **버전 관리 및 문서 동기화 (`v1.4.17`)**:
  - `package.json`, `package-lock.json`, `src/version.ts`, `tauri.conf.json`, `Cargo.toml`, `screensavergenerator-setup.iss`, `scripts/*` 및 `docs/` 문서를 `v1.4.17`로 동기화했습니다.

---

## 📅 2026-12-08: v1.4.16 Inno Setup 인스톨러 `InitializeSetup` `{app}` 상수 런타임 오류 수정

### 1. 작업 개요
- **원인 분석 (`installer/screensavergenerator-setup.iss`)**:
  - 인스톨러 실행 직후 `InitializeSetup()`이 `{app}` 경로 상수가 초기화되기 전에 `ExpandConstant('{app}\{#MyAppExeName}')`를 호출하여 `Runtime error: An attempt was made to expand the "app" constant before it was initialized.` 오류가 발생함을 확인했습니다.
- **수정 사항 (`installer/screensavergenerator-setup.iss`)**:
  - `GetPreviousInstallPath()` 헬퍼를 추가해 `HKCU`/`HKLM` `InstallPath` 레지스트리와 `{localappdata}\Programs`, `{commonpf}` 경로만 검사하도록 수정하고, `Exec` 호출 전 `FileExists` 검증을 보강했습니다.
- **버전 관리 및 문서 동기화 (`v1.4.16`)**:
  - `package.json`, `package-lock.json`, `src/version.ts`, `tauri.conf.json`, `Cargo.toml`, `screensavergenerator-setup.iss`, `scripts/*` 및 `docs/` 문서를 `v1.4.16`으로 동기화했습니다.

---

## 📅 2026-12-08: v1.4.15 GitHub Actions 릴리즈 자산 미생성 원인 수정 및 검증 강화

### 1. 작업 개요
- **원인 분석 (`.github/workflows/release.yml`)**:
  - `main` 푸시 워크플로우가 `build-and-package-windows` 완료 후 `publish-release` 조건(`startsWith(github.ref, 'refs/tags/v') || workflow_dispatch`) 때문에 건너뛰어져 릴리즈와 파일이 생성되지 않는 구조 및 비ASCII 한글 인스톨러 파일명 업로드 위험을 확인했습니다.
- **수정 사항 (`.github/workflows/release.yml`)**:
  - `publish-release` 실행 조건에 `github.ref == 'refs/heads/main'`을 포함하고 `concurrency: github-release-publish`를 추가했습니다.
  - 아티팩트를 ASCII 안전 파일명(`ScreensaverSetup_Installer_v1.4.15.exe`)으로 정규화한 뒤 `fail_on_unmatched_files: true`로 업로드하고 `gh release view`로 `.exe` 첨부 여부를 사후 검증하도록 수정했습니다.
- **버전 관리 및 문서 동기화 (`v1.4.15`)**:
  - `package.json`, `package-lock.json`, `src/version.ts`, `tauri.conf.json`, `Cargo.toml`, `screensavergenerator-setup.iss`, `scripts/*` 및 `docs/` 문서를 `v1.4.15`로 동기화했습니다.

---

## 📅 2026-12-08: v1.4.14 Windows `RC2176` (`icon.ico` 손상) 빌드 오류 수정 및 아이콘 재생성

### 1. 작업 개요
- **원인 분석 (`src-tauri/icons/*`)**:
  - GitHub Actions `npx tauri build --no-bundle` 중 `tauri-winres`의 `RC.EXE`가 `error RC2176 : old DIB in src-tauri\icons\icon.ico`로 실패한 원인을 바이너리 덤프로 점검한 결과, `src-tauri/icons/` 내 `icon.ico`와 PNG/ICNS 파일 전반에 UTF-8 손상 바이트(`0xEF 0xBF 0xBD`)가 혼입된 것을 확인했습니다.
- **수정 사항 (`src-tauri/icons/*`, `scripts/prepare-icon.js`)**:
  - 무손상 원본 `Windows Screensaver Setup Generator.png`(1024×1024)를 사용해 `npx tauri icon`으로 `icon.ico` (6종 크기 포함) 및 모든 PNG/ICNS 리소스를 새로 생성하고 바이너리 무결성(`efbfbd=0`)을 검증했습니다.
  - 함께 생성된 `src-tauri/icons/ios`, `src-tauri/icons/android` 폴더를 삭제하고 `scripts/prepare-icon.js`에도 자동 제거 로직을 추가했습니다.
- **버전 관리 및 문서 동기화 (`v1.4.14`)**:
  - `package.json`, `package-lock.json`, `src/version.ts`, `tauri.conf.json`, `Cargo.toml`, `screensavergenerator-setup.iss`, `scripts/*` 및 `docs/` 문서를 `v1.4.14`로 동기화했습니다.

---

## 📅 2026-12-08: v1.4.13 GitHub Actions Tauri Rust 크레이트 충돌(`E0308`/`E0599`) 빌드 오류 수정

### 1. 작업 개요
- **원인 분석**:
  - `src-tauri/Cargo.toml`의 `tauri = "~2.11.1"` 고정이 `tauri-runtime 2.12.4`, `tauri-macros 2.7+`, `windows 0.62`, `webview2-com-sys 0.39`와 혼재되어 `tauri 2.11.6` 컴파일 실패(27 errors: `UnexpectedMenuKind`, `primary_monitor` Result/Option 불일치, `HWND`/`ICoreWebView2Environment` 이중 버전 충돌)가 발생했습니다.
- **수정 사항 (`src-tauri/Cargo.toml`, `package.json`, `package-lock.json`)**:
  - `tauri ~2.13.0`, `tauri-build ~2.8.0`, `tauri-plugin-dialog ~2.9.0`, `tauri-plugin-fs ~2.8.0`, `tauri-plugin-log ~2.10.0`, `rust-version = "1.92"` 및 `@tauri-apps/api ~2.13.0`, `@tauri-apps/cli ~2.13.0`, `@tauri-apps/plugin-dialog ~2.9.0`, `@tauri-apps/plugin-fs ~2.8.0`로 일괄 통일했습니다.
- **버전 관리 및 문서 동기화 (`v1.4.13`)**:
  - `package.json`, `package-lock.json`, `src/version.ts`, `tauri.conf.json`, `Cargo.toml`, `screensavergenerator-setup.iss`, `scripts/*` 및 `docs/` 문서를 `v1.4.13`으로 동기화했습니다.

---

## 📅 2026-12-08: v1.4.12 상단 헤더 `DLL` 버튼 제거 및 UI 정리

### 1. 작업 개요
- **상단 헤더 버튼 제거 (`src/App.tsx`)**:
  - 상단 헤더 우측 액션 영역(`header > div:nth-of-type(2) > button:nth-of-type(1)`)의 `DLL` 버튼 및 연결된 `showDllModal` 상태·`DllInfoModal`·`Cpu` 임포트를 제거했습니다.
- **버전 관리 및 문서 동기화 (`v1.4.12`)**:
  - `package.json`, `package-lock.json`, `src/version.ts`, `tauri.conf.json`, `Cargo.toml`, `screensavergenerator-setup.iss`, `scripts/*` 및 `docs/` 문서를 `v1.4.12`로 동기화했습니다.

---

## 📅 2026-12-08: v1.4.11 하단 푸터 개발자·저작권 중복 문구 정리

### 1. 작업 개요
- **메인 하단 푸터 문구 정리 (`src/App.tsx`, `src/i18n.ts`)**:
  - 하단 푸터에서 `AhBiYout` 및 `(AhBiYout-all)`이 중복 노출되던 `개발자: AhBiYout (AhBiYout-all) · 저작권: AhBiYout` 표기를 `개발·저작권: AhBiYout`(`Dev & Copyright: AhBiYout`)으로 통합 정리하고 미사용 `DEVELOPER_GIT_USER` 임포트를 제거했습니다.
- **버전 관리 및 문서 동기화 (`v1.4.11`)**:
  - `package.json`, `package-lock.json`, `src/version.ts`, `tauri.conf.json`, `Cargo.toml`, `screensavergenerator-setup.iss`, `scripts/*` 및 `docs/` 문서를 `v1.4.11`로 동기화했습니다.

---

## 📅 2026-12-08: v1.4.10 미작동 진단 후 오류 수정 확대 및 개발 서버 호스트 차단 해결

### 1. 작업 개요
- **미작동 진단 후 자동 오류 수정 기능 고도화 (`src-tauri/src/lib.rs`, `src/services/platformBridge.ts`, `src/hooks/useScreensaver.ts`, `src/App.tsx`, `src/i18n.ts`)**:
  - Rust 백엔드에 `clear_gpo_policy` 커맨드를 신설해 `HKCU` 정책 제한 키를 즉시 제거하고, `HKLM` 정책이 남아 있을 때 UAC 승격으로 해제를 시도한 뒤 결과를 반환하도록 구현했습니다(미사용 변수 `ps_cmd` 제거 포함).
  - 프론트엔드에 `autoFixEnableScreensaver`, `autoFixGpoPolicy`, `autoFixWakeLocks`, `autoFixAllIssues`를 추가하고, `진단 & 전원` 탭에서 화면 보호기 꺼짐(`!isActive`), 전원 타이머 충돌, GPO 정책 차단, 절전 방해 요청 각각에 수정/안내 버튼과 상단 `[진단 오류 일괄 수정]` 버튼을 배치했습니다.
- **Vite 개발 서버 미기동/프록시 차단 수정 (`vite.config.ts`)**:
  - `server.host: '0.0.0.0'` 및 `server.allowedHosts: true`를 설정해 리버스 프록시 도메인 요청 시 Vite 6.2가 `403 Forbidden`을 반환하던 문제를 수정했습니다.
- **버전 관리 및 문서 동기화 (`v1.4.10`)**:
  - `package.json`, `package-lock.json`, `src/version.ts`, `tauri.conf.json`, `Cargo.toml`, `screensavergenerator-setup.iss`, `scripts/*` 및 `docs/` 전체 문서를 `v1.4.10`으로 동기화했습니다.

---

## 📅 2026-12-07: v1.4.9 제작자 및 공식 채널 안내 전방위 정합성 통일

### 1. 작업 개요
- **UI·모달·웹 메타 정합성 통일 (`src/App.tsx`, `src/i18n.ts`, `src/components/DllInfoModal.tsx`, `src/components/UpdateModal.tsx`, `index.html`, `src/utils/scrGenerator.ts`)**:
  - 앱 하단 푸터, 업데이트 알림 모달, DLL 기술 명세 모달, `index.html` 및 HTML5 내보내기 메타 태그에 개발자(`AhBiYout` / `AhBiYout-all`), 저작권(`AhBiYout`), 소속회사(`(주)청운정보시스템` / `https://www.cisnet.co.kr`), 공식 구글 블로그(`https://ahbiyoutvibe.blogspot.com/`), GitHub 저장소(`https://github.com/AhBiYout-all`)를 빠짐없이 일원화했습니다.
- **배치·빌드·푸시 스크립트 및 문서 동기화 (`src/hooks/useScreensaver.ts`, `scripts/*`, `native/ScreensaverCore/build_dll.bat`, `docs/*`)**:
  - 생성 `.bat` 스크립트 출력 문구와 `build.bat`, `build_dll.bat`, GitHub 푸시 스크립트 배너를 공식 채널 정보로 정비하고 `package.json` `1.4.9` 기준 전체 버전 및 `docs/` 문서를 동기화했습니다.

---

## 📅 2026-12-07: v1.4.8 GitHub Actions Tauri v2 NPM/Rust 마이너 버전 불일치 오류 수정

### 1. 작업 개요
- **Tauri CLI 버전 검사 실패 수정 (`package.json`, `package-lock.json`, `src-tauri/Cargo.toml`)**:
  - `npx tauri build --no-bundle` 단계에서 발생한 `tauri (v2.11.1) : @tauri-apps/api (v2.13.0)` 마이너 버전 불일치 오류의 원인이 `^2.11.1` 캐럿 범위에 있음을 확인했습니다.
  - `@tauri-apps/api`, `@tauri-apps/cli` 및 `src-tauri/Cargo.toml`의 `tauri` 크레이트를 모두 `~2.11.1`로 고정하고 `package-lock.json`을 갱신하여 CI/로컬 모두 `2.11.x`로 통일되도록 수정했습니다.
- **버전 관리 및 문서 일괄 동기화 (`v1.4.8`)**:
  - `package.json`을 `1.4.8`로 승격하고 `scripts/sync-version.js` 및 `docs/` 전체 문서를 `v1.4.8`로 동기화했습니다.

---

## 📅 2026-12-07: v1.4.7 자아성찰 심층 점검, 코드 오류 수정 및 문서·버전 동기화

### 1. 작업 개요
- **스튜디오 · C# · UI 상태 수정 (`src/utils/scrGenerator.ts`, `src/components/ScrMakerModal.tsx`, `src/hooks/useScreensaver.ts`, `src/App.tsx`)**:
  - 숫자로 시작하는 `outputName` 입력 시 C# `namespace` 컴파일 오류가 나지 않도록 `Scr_` 접두사를 자동 부여했습니다.
  - 전체화면 캔버스 미리보기(`showFullscreenCanvas`)에서 포커스 없이도 `ESC` 키로 즉시 닫히도록 `window` 키 리스너를 추가했습니다.
  - 원클릭 EXE 적용 완료 시 `refreshSystemSettings()`를 호출해 상단 `현재 윈도우 설정` 바를 즉시 동기화하고, 커스텀 경로 프리셋 로드 시 `customScrPath`가 정상 복원되도록 수정했습니다.
- **Rust 백엔드 · 네이티브 DLL · 인스톨러 안전성 보강 (`src-tauri/src/lib.rs`, `native/ScreensaverCore/*`, `installer/screensavergenerator-setup.iss`)**:
  - `powercfg` 16진수 파싱 시 `is_ascii_hexdigit()` 필터링 적용, `apply_settings` `.unwrap()` 제거(`to_string_lossy()`), `preview_screensaver` `SysWOW64` 폴백 탐색 추가.
  - `ScreensaverCore.c`/`.h` 회사 표기 통일 및 Inno Setup 스크립트에 `src-tauri/bin/ScreensaverCore.dll` 경로를 추가했습니다.
- **버전 관리 및 문서 일괄 동기화 (`v1.4.7`)**:
  - `package.json`을 `1.4.7`로 승격하고 `scripts/sync-version.js` 및 `docs/` 11개 문서를 `v1.4.7`로 현행화했습니다.

---

## 📅 2026-12-07: v1.4.6 GitHub 규칙 점검, `.gitignore` 전면 개편, 푸시 스크립트 정비 및 CI/CD Windows 전용 단일화

### 1. 작업 개요
- **`.gitignore` 전면 개편 및 핵심 파일 선별 업로드 정책 적용 (`/.gitignore`)**:
  - 로컬 GitHub 푸시 스크립트(`push.bat`, `github-push.bat`, `scripts/github-push.bat`, `scripts/github-push.ps1`, `scripts/github-sync.sh`), AI Studio 메타데이터(`.aistudio/`, `metadata.json`), `bun.lock`, 빌드 산출물(`dist/`, `release/`, `src-tauri/target/`, `*.exe`, `*.dll`, `*.scr`, `*.apk`, `*.ipa`, `*.zip`)을 `.gitignore`에서 엄격히 제외해 GitHub 저장소에 핵심 소스·공식 문서·설정·빌드 스크립트만 올라가도록 정비했습니다.
- **로컬 GitHub 푸시 스크립트 인덱스 자동 정화 (`scripts/github-push.bat`, `scripts/github-push.ps1`, `scripts/github-sync.sh`)**:
  - `git add .` 실행 전 `git rm --cached --ignore-unmatch` 및 `git ls-files -ci --exclude-standard` 기반 정리 단계를 추가해 기존에 업로드된 비핵심 파일과 푸시 스크립트가 원격 저장소에서 자동 정리되도록 개선했습니다.
- **GitHub Actions Windows 전용 단일화 (`/.github/workflows/release.yml`)**:
  - 미지원 `package-android-apk` 작업 및 `.apk` 참조를 제거하고 `build-and-package-windows` → `publish-release` 파이프라인으로 단순화했으며, Inno Setup 6 PATH 등록(`pwsh`)과 `*_Installer_*.exe` 자산 존재 검증을 추가했습니다.
- **버전 일괄 동기화 (`v1.4.6`) 및 문서 현행화 (`docs/`)**:
  - `package.json`, `src/version.ts`, `tauri.conf.json`, `Cargo.toml`, `installer/screensavergenerator-setup.iss`, `scripts/*` 및 `docs/` 전체 문서를 `v1.4.6`으로 동기화했습니다.

---

## 📅 2026-12-07: v1.4.5 자아성찰 심층 점검, 코드 오류 수정 및 문서·버전 동기화

### 1. 작업 개요
- **C# WinForms & HTML5 스튜디오 생성 엔진 수정 (`src/utils/scrGenerator.ts`, `src/components/ScrMakerModal.tsx`)**:
  - `escapeCs` / `escapeHtml` / `JSON.stringify` 적용 및 빈 매트릭스 문자열 폴백 처리로 컴파일/런타임 오류 방지.
  - `hasMouseBaseline` 도입으로 `(0, 0)` 좌표에서 마우스 이동 종료 미작동 수정, `/p <HWND>` `long.TryParse` 적용, `OnFormClosed`에서 GDI+ 리소스·`MemoryStream`·`renderTimer` 안전 해제.
  - `InstallAndApplyScreensaver`에 `SPI_SETSCREENSAVETIMEOUT` 반영 및 바운스 텍스트/이미지 경계 측정·클램핑 적용.
  - 토스트 타이머 정리, 동일 이미지 재선택을 위한 `input.value = ''` 초기화 및 `resolveLinkedPeTitle` 매니저 등록 반영.
- **네이티브 DLL · 배치 · 업데이트 체커 · 브릿지 점검 (`ScreensaverCore.c`, `useScreensaver.ts`, `useUpdateChecker.ts`, `App.tsx`, `WebScreensaverPreview.tsx`, `DllInfoModal.tsx`, `platformBridge.ts`, `lib.rs`)**:
  - `ApplyScreensaverSettingsRundll32`의 공백 구분자 파싱 결함 수정 및 배치 파일 `rundll32` 인자 따옴표 보호.
  - 업데이트 배지 수동 점검 stale closure 수정 및 미사용 `simulateUpdateNotification` 제거, `WebScreensaverPreview` 리렌더 초기화 방지.
  - 잔여 `.zip` 안내 문구 정리, `DllInfoModal` `v1.2.0` 표기 통일, `package.json` 미사용 `jszip` 제거.
- **CI/CD · 스크립트 · `docs/` 전면 동기화**:
  - `.github/workflows/release.yml`, `scripts/*`, `docs/` 11개 문서를 `v1.4.5` 기준으로 현행화.

---

## 📅 2026-12-07: v1.4.4 스튜디오 앱 전용 빌드·적용 단일화 (`.zip` · `C# Source` · `Guide` 제거)

### 1. 작업 개요
- **외부 패키지 및 소스/가이드 탭 제거 (`src/components/ScrMakerModal.tsx`, `src/utils/scrGenerator.ts`, `src/i18n.ts`)**:
  - `원클릭 EXE 패키지 (.zip)`, `1-클릭 빌드 패키지 (.zip)` 버튼 및 `JSZip`·`generateBuildBat`·`generateOneClickExeBat`·`generateZipReadme`·`generateInstallBat` 코드를 제거했습니다.
  - 상단 `C# Source` 탭 및 `Guide` 탭, 관련 상태/핸들러(`activeTab`, `copiedCode`, `handleCopyCode`)와 미사용 다국어 키를 정리했습니다.
  - 웹 환경에서 `원클릭 EXE 빌드 & 적용` / `웹 전체화면 시연` 동작 시 `.zip` 내려받기 대신 데스크톱 앱 전용 기능임을 안내하도록 변경했습니다.
  - Semantic Versioning PATCH 승격(`v1.4.3` ➔ `v1.4.4`) 및 `docs/` 문서 동기화.

---

## 📅 2026-12-07: v1.4.3 출력 파일명 ↔ EXE 파일 속성(파일 설명/제목) 자동 연동

### 1. 작업 개요
- **출력 파일명 연동 로직 (`src/types/screensaverMaker.ts`, `src/utils/scrGenerator.ts`)**:
  - `DEFAULT_PE_METADATA.peTitle` 기본값을 `'MyScreensaver'`로 통일하고 `resolveLinkedPeTitle(outputName)` 헬퍼를 추가했습니다.
  - `PE_METADATA_PRO_LOCKED` 상태에서도 `generateCSharpSource`(`[assembly: AssemblyTitle]`)와 `generateZipReadme`의 PE 제목이 사용자 입력 `outputName`과 실시간 연동되도록 개선했습니다.
- **스튜디오 UI 실시간 동기화 (`src/components/ScrMakerModal.tsx`, `src/i18n.ts`)**:
  - `출력 파일명` 입력 변경 시 `peTitle` 상태 및 EXE 파일 속성 접힘 요약·상세 입력란이 즉시 동기화되며 `출력 파일명 연동` 안내 라벨을 추가했습니다.
  - Semantic Versioning PATCH 승격(`v1.4.2` ➔ `v1.4.3`) 및 `docs/` 문서 전체 동기화.

---

## 📅 2026-12-06: v1.4.2 워터마크 및 EXE 파일 속성 수정 잠금 (추후 Pro 예정)

### 1. 작업 개요
- **수정 잠금 플래그 및 생성기 고정 (`src/types/screensaverMaker.ts`, `src/utils/scrGenerator.ts`)**:
  - `WATERMARK_PRO_LOCKED`, `PE_METADATA_PRO_LOCKED` 상수 추가 및 C# 소스·HTML5·ZIP README·캔버스 렌더링에서 공식 기본값 고정 적용.
- **스튜디오 UI 잠금 및 Pro 예정 안내 (`src/components/ScrMakerModal.tsx`, `src/i18n.ts`)**:
  - 워터마크 토글/문구/투명도 슬라이더 및 EXE 파일 속성(자세히) 7개 입력 필드를 읽기 전용(`disabled`/`readOnly`)으로 잠그고 `Pro 예정` 배지·안내 배너 추가 (펼쳐서 기본 메타데이터 확인 가능).
  - Semantic Versioning PATCH 승격(`v1.4.1` ➔ `v1.4.2`) 및 `docs/` 문서 동기화.

---

## 📅 2026-12-06: v1.4.1 기본 워터마크 블로그 주소 변경 및 EXE 파일 속성(자세히) 공식 정보 동기화

### 1. 작업 개요
- **기본 워터마크 문구 변경 (`src/types/screensaverMaker.ts`, `src/components/ScrMakerModal.tsx`)**:
  - 우측 하단 반투명 워터마크 기본 문구 및 입력 플레이스홀더를 공식 구글 블로그 주소(`https://ahbiyoutvibe.blogspot.com/`)로 변경.
- **EXE 파일 속성(자세히) & 공식 채널 정보 동기화 (`src/version.ts`, `src/utils/scrGenerator.ts`, `src-tauri/tauri.conf.json`, `installer/screensavergenerator-setup.iss`, `src/App.tsx`)**:
  - `COMPANY_NAME`을 `(주)청운정보시스템`으로 갱신하고 `GITHUB_PROFILE_URL` 및 `AssemblyInformationalVersion` 추가.
  - 스튜디오 생성 `.exe`/`.scr`, Tauri 앱 `.exe`, Inno Setup 인스톨러 `.exe`(`VersionInfo*`)의 자세히 속성 탭에 `AhBiYout` / `Copyright © 2026 AhBiYout All rights reserved.` / `(주)청운정보시스템 (https://www.cisnet.co.kr)` / `https://ahbiyoutvibe.blogspot.com/` / `https://github.com/AhBiYout-all` 일괄 반영.
  - Semantic Versioning PATCH 승격(`v1.4.0` ➔ `v1.4.1`) 및 `docs/` 문서 동기화.

---

## 📅 2026-12-06: v1.4.0 스튜디오 원클릭 EXE 패키지 빌드·즉시 적용, 워터마크 및 파일 속성(자세히) 구현

### 1. 작업 개요
- **이중 모드 원클릭 EXE 패키지 & Rust/Tauri 빌드 (`src-tauri/src/lib.rs`, `src/utils/scrGenerator.ts`, `src/services/platformBridge.ts`)**:
  - `compile_one_click_exe` 명령 및 UTF-8 BOM + `/utf8output` 컴파일 파이프라인 추가.
  - `.exe` 더블클릭/실행 시 `.scr` 자동 복사(`%LOCALAPPDATA%\AhBiYout\Screensavers`) 및 레지스트리 + `SystemParametersInfoW` 즉시 적용.
  - 웹 ZIP 패키지에 `*_OneClick_Exe_Build.bat` 자동 빌드·적용 스크립트 포함.
- **우측 하단 반투명 워터마크 & Windows PE 파일 속성(자세히) (`src/types/screensaverMaker.ts`, `src/components/ScrMakerModal.tsx`)**:
  - 워터마크 토글/문구/투명도(`10~90%`) 및 실시간 캔버스·HTML5·C# GDI+ 렌더링 통합.
  - `AssemblyTitle`, `AssemblyDescription`, `AssemblyCompany`, `AssemblyProduct`, `AssemblyVersion`/`AssemblyFileVersion`, `AssemblyCopyright`, `AssemblyTrademark` 기본값 자동 채움(개인 이메일 배제) 및 스튜디오 직접 편집 UI 구현.
  - Semantic Versioning MINOR 승격(`v1.3.0` ➔ `v1.4.0`) 및 `docs/` 전체 문서 동기화.

---

## 📅 2026-12-06: v1.3.0 화면 보호기(.scr) 스튜디오 시계 & 날짜 디자인 테마 5종 추가

### 1. 작업 개요
- **시계 & 날짜 디자인 확장 (`src/types/screensaverMaker.ts`, `src/utils/clockRenderer.ts`, `src/utils/scrGenerator.ts`, `src/components/ScrMakerModal.tsx`)**:
  - 5대 시계 디자인 테마(`flip_card`, `analog_classic`, `radial_ring`, `editorial_calendar`, `minimal`) 및 4종 날짜 표기 포맷(`full_kr`, `iso_day`, `dot_kr`, `eng_editorial`) 추가.
  - 듀얼 컬러(텍스트 + 포인트 색상) 및 시계 크기 슬라이더(`36~104px`) 지원, C# 4.0 GDI+ / HTML5 / 웹 미리보기(`WebScreensaverPreview.tsx`) 통합 반영.
  - Semantic Versioning MINOR 승격(`v1.2.0` ➔ `v1.3.0`) 및 `docs/` 문서 전체 동기화.

---

## 📅 2026-12-06: v1.2.0 통합 고도화 (미작동 진단·전원 연동, 프리셋·스캔, 이미지 스튜디오·직접 빌드, 컴팩트 UI 개편)

### 1. 작업 개요
- **컴팩트 `600px` 3-탭 레이아웃 개편 (`src/App.tsx`, `src/index.css`, `index.html`)**:
  - 상단 헤더의 `TEST UPDATE` 디버그 버튼·중복 액션·장식용 점 애니메이션을 제거하고, `설정 & 프리셋` · `진단 & 전원` · `배치 스크립트` 세그먼트 탭 구조로 공간 효율 극대화.
  - `Plus Jakarta Sans` + `JetBrains Mono` 및 `tabular-nums` 타이포그래피 적용.
- **화면 보호기 미작동 진단 및 Windows 전원 연동 (`src-tauri/src/lib.rs`, `src/services/platformBridge.ts`)**:
  - GPO 그룹 정책 키, `powercfg /query` 디스플레이 끄기 시간 충돌, `powercfg /requests` 절전 방해 요청 검사 및 원클릭 자동 교정 구현.
  - 대기 시간을 `0, 1, 2, 3, 5, 10, 15, 20, 30, 45, 60분`으로 세분화하고 `powercfg` 배치 동기화 옵션 추가.
- **원클릭 프로필 프리셋 & 시스템 `.scr` 자동 스캔 (`src/constants/presets.ts`, `src/hooks/useScreensaver.ts`)**:
  - 기본 3종 프리셋 + 사용자 정의 프리셋 저장/삭제(`localStorage`) 및 Windows `System32`/`SysWOW64` `.scr` 스캐너 연동.
- **스튜디오 커스텀 이미지 로고 & 앱 내 `.scr` 직접 빌드 (`src/components/ScrMakerModal.tsx`, `src/utils/scrGenerator.ts`, `src/components/WebScreensaverPreview.tsx`)**:
  - 6번째 템플릿 `image_showcase` 추가(업로드 이미지 자동 최적화 및 Base64 C# 단일 바이너리 임베딩).
  - Tauri `csc.exe` 직접 컴파일 커맨드(`compile_scr_direct`) 및 웹 브라우저용 전체화면 시연기(`WebScreensaverPreview.tsx`) 구축.
- **`docs/` 공식 문서 일괄 현행화 (`v1.2.0`)**:
  - `docs/GITHUB_README.md` 신설 (GitHub 저장소 공식 소개, Inno Setup/방화벽/무인설치, Node.js 22 LTS CI/CD, SemVer 문서화).
  - `docs/BLOG_POST.md` 전면 개편: `[작성 모드]` 및 `[HTML 편집 모드]` 병행 수록, 10단계 필수 순서(제목-본문-업데이트-앱 그림-다운로드-버전정보-시스템 요구 사항-제작자 및 공식 채널 안내-전체 업데이트[기능 개선 전용]-추천 태그[한/영 16개, 149자]) 준수.
  - `docs/README.md`, `MANUAL.md`, `VERSIONING.md`, `SCREENSAVER_SCR_MAKER_GUIDE.md`, `DLL_SPECIFICATION.md`, `PATCH_NOTES.md`, `PATCHNOTES.md` `v1.2.0` 동기화.

---

## 📅 2026-10-10: Inno Setup 개별파일(Unpacked) 패키징, 방화벽 사전 등록, 무인 설치 및 Node.js 22 LTS CI/CD 전환

### 1. 작업 개요
- **Inno Setup 폴더 풀림(Unpacked Multi-File) 표준 설치 스크립트 구축 (`installer/screensavergenerator-setup.iss`)**:
  - 단일 실행 파일 및 핵심 리소스만 개별 압축 해제(`DestDir: "{app}"`)하여 깔끔한 폴더 구조 제공. 불필요한 개발용 문서(`.md`, `docs/`) 및 단독 포터블 압축본 패키징 원천 배제.
  - **기존 설치 감지 및 지능형 업그레이드**: 이전에 설치된 버전을 레지스트리(`UninstallString`)에서 자동 감지하여, 대화형 설치 시에는 사용자에게 기존 버전 삭제 후 신규 설치(권장) / 바로 덮어쓰기 / 취소 선택 팝업 제공.
  - **무인 자동 설치(Silent Install) 완벽 지원**: `/SILENT`, `/VERYSILENT`, `/SUPPRESSMSGBOXES` 스위치 감지 시 대화 상자 없이 자동으로 안전하게 덮어쓰기/업그레이드 수행.
- **방화벽 사전 조용히 등록 (Quiet Pre-configured Firewall Rules)**:
  - 설치(`[Run]`) 시 백그라운드 숨김 모드(`runhidden`)로 `netsh advfirewall`을 호출하여 2가지 명칭 규칙 자동 등록:
    1. 기본 이름: `화면보호기설정` (Inbound & Outbound)
    2. 버전 포함 이름: `화면보호기설정 v1.1.0` (Inbound & Outbound)
  - 프로그램 삭제(`[UninstallRun]`) 시 등록했던 방화벽 규칙을 깔끔하게 자동 제거.
- **GitHub Actions 워크플로우 런타임 최신화 (Node.js 20 EOL 대응)**:
  - Node.js 20 공식 수명 종료(2026 EOL)에 맞춰 워크플로우(`release.yml`) 런타임을 안정적인 **Node.js 22 LTS**로 전면 업그레이드.
  - 릴리즈 자산 엄격 필터링: 오직 공식 인스톨러(`화면보호기설정_Installer_v*.exe`)만 GitHub Release 자산으로 첨부.
- **개인정보 및 보안 강화**:
  - 개인 이메일 업로드 원천 차단 (`AhBiYout-all@users.noreply.github.com` 및 메타데이터 정비).
  - 저장소 경로 `https://github.com/AhBiYout-all/screensavergenerator`로 완전 일원화.

### 2. 세부 산출물
1. `installer/screensavergenerator-setup.iss`: Inno Setup 6 기반 Unpacked Multi-File 인스톨러 스크립트, 방화벽 자동 등록/해제, 이전 설치 감지 및 무인 설치 대응.
2. `.github/workflows/release.yml`: Node.js 22 LTS 기반 크로스 플랫폼 빌드 파이프라인 및 인스톨러 단독 첨부 릴리즈 워크플로우.
3. `scripts/sync-version.js`: `package.json`, `Cargo.toml`, `version.ts`, `installer/screensavergenerator-setup.iss` 동시 버전 동기화 지원.
4. `scripts/github-push.bat` & `push.bat`: 원클릭 자동 커밋/태깅/푸시 및 인스톨러 검증 스크립트.

---

## 📅 2026-10-09: 화면 보호기(.scr) 만들기 스튜디오 개발 및 다중 모니터 (듀얼/트리플) 완벽 대응 아키텍처 구현

### 1. 작업 개요
- 사용자가 직접 나만의 Windows 화면 보호기(`.scr` 실행 파일)를 생성할 수 있는 **화면 보호기 만들기 스튜디오 (`ScrMakerModal.tsx`)** 구축.
- 5대 캔버스 프리셋 (Matrix Rain, Mystic Starfield 3D Warp, Retro Bouncing DVD, Cyber HUD & Clock, Neon Particle Mesh) 구현 및 60FPS 실시간 반응형 프리뷰.
- Win32 화면 보호기 표준 CLI 매개변수 (`/s`, `/c`, `/p <HWND>`) 및 C# P/Invoke 렌더링 엔진(`scrGenerator.ts`) 구현.
- **다중 모니터(듀얼/트리플) 완벽 대응 아키텍처 구현**:
  - `Screen.AllScreens` 기반 모니터별 독립 전체화면 창 생성
  - WinForms의 `WindowState.Maximized` 주 모니터 튕김 버그 방지 (`Manual` + `Bounds` + `Normal`)
  - `SetProcessDpiAwareness(2)` (Per-Monitor v2 DPI) 지원으로 이종 해상도/배율 왜곡 방지
  - 15px 마우스 지터 필터 및 일괄 동시 종료 (Exit Sync)
  - 다중 모니터 운영 모드 (`all_screens` vs `primary_active_black_secondary` OLED 번인 방지 모드) 탑재
- `JSZip` 기반 C# 소스, 아이콘, 리소스, csc.exe 자동 감지 `build.bat`을 포함한 **1-클릭 빌드 패키지 (.zip)** 다운로더 탑재.
- 기술 가이드 `docs/SCREENSAVER_SCR_MAKER_GUIDE.md` 등록 및 `docs/` 전체 문서 최신 동기화 완료.

### 2. 세부 산출물
1. `src/types/screensaverMaker.ts`: 화면 보호기 제작 스펙, 프리셋 정의, 다중 모니터 모드 타입.
2. `src/utils/scrGenerator.ts`: C# 소스코드 실시간 제너레이터 (DPI Aware, 멀티 모니터, 프리뷰 핸들 임베딩, 더블 버퍼링 GDI+).
3. `src/components/ScrMakerModal.tsx`: 스튜디오 UI, 실시간 캔버스 렌더러, 다중 모니터 컨트롤, 원클릭 ZIP 빌더.
4. `docs/SCREENSAVER_SCR_MAKER_GUIDE.md`: 화면 보호기 Win32 스펙 및 다중 모니터 고려사항/해결책 문서.

---

## 📅 2026-10-09: 순수 창작 DLL (`ScreensaverCore.dll`) 개발 및 기존 DLL 문제 분석/개선 완료

### 1. 작업 개요
- 기존 Windows 배치/외부 프로세스(`reg.exe`, `powershell.exe`) 및 레거시 DLL(`desk.cpl`, `user32.dll`)의 오류/한계점 정밀 분석.
- 고속 원자적 Win32 입출력 및 실시간 브로드캐스트를 전담하는 **순수 창작 Win32 네이티브 DLL (`ScreensaverCore.dll`)** C-ABI 구현.
- `docs/DLL_SPECIFICATION.md` 상세 명세서 작성 및 등록.
- 프론트엔드 UI에 `ScreensaverCore.dll` 명세 인스펙터 모달(`DllInfoModal.tsx`) 및 실시간 미리보기 테스트(`handlePreviewScreensaver`) 기능 통합.
- 배치 파일 생성기(`useScreensaver.ts`)에 `ScreensaverCore.dll`이 존재할 경우 rundll32 0ms 고속 처리하도록 우선 분기 탑재.

### 2. 세부 산출물
1. `native/ScreensaverCore/include/ScreensaverCore.h`:
   - C-ABI 내보내기 함수 헤더, 구조체 정의, 에러 코드 정의.
2. `native/ScreensaverCore/src/ScreensaverCore.c`:
   - Win32 API(`Advapi32`, `User32`, `Shell32`) 직접 바인딩 C 구현체.
   - `DllMain` 내 `SetDefaultDllDirectories(LOAD_LIBRARY_SEARCH_SYSTEM32)`를 통한 CWE-427 DLL 하이재킹 원천 방어.
   - `ApplyScreensaverSettingsRundll32` 및 `TriggerPreviewRundll32`로 100% 스택 안전 rundll32 엔트리포인트 제공.
3. `native/ScreensaverCore/ScreensaverCore.def`:
   - C++ 네임 맹글링 없는 C-ABI 표준 심볼 내보내기 정의.
4. `native/ScreensaverCore/build_dll.bat`:
   - MSVC (`cl.exe /MT /O2`) 및 MinGW (`gcc`) 자동 감지 빌드 스크립트 (CRLF 적용).
5. `src-tauri/src/lib.rs`:
   - `preview_screensaver`, `get_dll_engine_info` 네이티브 핸들러 추가.
6. `docs/DLL_SPECIFICATION.md`:
   - 동작 원리 다이어그램, 기존 DLL 결함 분석, API 명세, rundll32 규격, 언어별 연동 예제, 벤치마크 총망라.


## 📅 2026-10-05: GitHub 자동 푸시 및 배포 파이프라인 구축 (v1.1.0)

### 1. 작업 개요
- 모바일(APK) 및 iOS 설정 제거 후 **Windows 전용(PC) 단독 타겟 최적화**.
- GitHub 자동 푸시 스크립트(`scripts/github-push.bat`, `push.bat`, `github-push.bat`, `scripts/github-push.ps1`, `scripts/github-sync.sh`) 구현.
- Single Source of Truth 기반 다단 동적 버전 추출 메커니즘 (Node.js `package.json` ➔ PowerShell ➔ `docs/PATCHNOTES.md` 정규식 파싱 ➔ v%APP_VER%).
- GitHub Actions CI/CD 워크플로우(`.github/workflows/release.yml`)와 태그(`v%APP_VER%`) 연동.
- GitHub Releases 기반 실시간 자동 업데이트 알림 팝업 모달(`UpdateModal.tsx`, `useUpdateChecker.ts`) 탑재.
- 대용량 캐시 및 바이너리 누출 방지를 위한 `.gitignore` 정밀 고도화.

### 2. 세부 산출물
1. `push.bat` / `github-push.bat`:
   - 루트 경로에서 원클릭으로 Git 초기화, 원격 저장소(`origin`) 연결, 커밋, 태깅(`vX.Y.Z`), 푸시를 자동 수행.
2. `scripts/github-push.bat` & `scripts/github-push.ps1`:
   - 콘솔 창 타이틀 동적 동기화 (`title AhBiYout Screensaver Generator - GitHub Push Pipeline [v%APP_VER%]`).
   - Windows CRLF 인코딩 적용.
3. `scripts/ensure-crlf.js`:
   - 모든 배치 스크립트의 CRLF 줄바꿈 규격 자동 검증 및 보정.
4. `.github/workflows/release.yml`:
   - `v*.*.*` 태그 푸시 시 `windows-latest` 러너에서 Tauri 데스크톱 앱(`.exe` / `.msi`) 빌드 및 GitHub Releases 자산 자동 첨부.
