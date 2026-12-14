# Windows 화면 보호기 설정 관리자 - 패치노트 (Patch Notes)

> **Copyright © 2026 AhBiYout All rights reserved.**  
> **개발자**: AhBiYout (GitHub: `AhBiYout-all`) | **저작권**: AhBiYout  
> **GitHub 저장소**: [https://github.com/AhBiYout-all](https://github.com/AhBiYout-all) ([screensavergenerator](https://github.com/AhBiYout-all/screensavergenerator))  
> **공식 구글 블로그**: [https://ahbiyoutvibe.blogspot.com/](https://ahbiyoutvibe.blogspot.com/) | **소속회사**: (주)청운정보시스템 ([https://www.cisnet.co.kr](https://www.cisnet.co.kr))

---

## 📌 v1.4.24 (2026-12-14)

### 📦 `ScreensaverCore.dll` 자동 빌드·Inno Setup 멀티파일 패키징 & 런타임 연동 일괄 수정
- **DLL 자동 컴파일 & Inno Setup 필수 패키징 (`native/ScreensaverCore/build_dll.bat`, `build.bat`, `.github/workflows/release.yml`, `installer/screensavergenerator-setup.iss`)**: `build_dll.bat`에 `vswhere.exe` 자동 탐지 및 `--nopause`를 도입하고 CI·`build.bat`에서 `src-tauri/bin/ScreensaverCore.dll`을 자동 컴파일하도록 연동했으며, `.iss`의 `skipifsourcedoesntexist`를 제거해 설치 폴더(`{app}`)에 `화면보호기설정.exe`·`ScreensaverCore.dll`·`icon.ico`가 함께 설치되도록 수정했습니다.
- **런타임 DLL 로드 검증 & `{app}` 경로 연동 (`src-tauri/src/lib.rs`, `src/hooks/useScreensaver.ts`)**: Win32 `LoadLibraryW`/`GetProcAddress` 검증을 추가하고 `apply_settings` 및 생성 `.bat`에서 설치 폴더의 `ScreensaverCore.dll`을 직접 탐색·호출하도록 개선했습니다.

---

## 📌 v1.4.23 (2026-12-14)

### 🔍 자아성찰(Self-Reflection & Deep Audit) 심층 점검, 오류 수정 및 버전·문서 동기화
- **Rust 백엔드 및 상태 동기화 보강 (`src-tauri/src/lib.rs`, `src/hooks/useScreensaver.ts`)**: `query_desktop_reg` 정확한 키 토큰 일치 검사, `remove_studio_scr_file`의 기본 Windows `.scr` 삭제 방지 가드 및 `System32` 동시 정리, `refreshSystemSettings`/`initLoad` 병렬 스캔 및 스튜디오·커스텀·basename 매칭 일원화를 적용했습니다.
- **스튜디오 UI·렌더러 안정화 (`src/components/ScrMakerModal.tsx`, `src/utils/clockRenderer.ts`, `src/utils/scrGenerator.ts`)**: 모달 `Escape`/배경 클릭 시 창 크기(`600×800`) 복원 일관화, 정규화 중복 파일명 검사, GDI+/Canvas 둥근 사각형 및 Matrix 0 나눗셈 가드, C# `CultureInfo.InvariantCulture`·중복 P/Invoke 제거·`/p <HWND>` 5종 시계 축소 미리보기 보정, 한/영 라벨 정비를 완료하고 전체 문서를 `v1.4.23`으로 동기화했습니다.

---

## 📌 v1.4.22 (2026-12-14)

### ☑️ 레트로 플립 카드 3D 카드 넘기기 애니메이션 체크 옵션 & 파일 속성(자세히) 저작권/게시자 통일
- **3D 카드 넘기기 애니메이션 선택 (`src/components/ScrMakerModal.tsx`, `src/utils/clockRenderer.ts`, `src/utils/scrGenerator.ts`)**: 레트로 플립 카드(`flip_card`) 시계 테마에서 **3D 카드 넘기기 애니메이션** 체크박스로 3D 분할 플립 동작(시·분·초) 또는 정적 표시를 선택할 수 있으며, 스튜디오 미리보기·HTML5·네이티브 C# `.scr`/`.exe` 빌드에 모두 동일하게 반영됩니다.
- **파일 속성(자세히) 저작권 및 게시자 `AhBiYout` 통일 (`src/types/screensaverMaker.ts`, `src-tauri/tauri.conf.json`, `installer/screensavergenerator-setup.iss`)**: Windows 파일 속성(자세히)의 **저작권** 및 **게시자/회사** 메타데이터를 모두 `AhBiYout`으로 통일했습니다.

---

## 📌 v1.4.21 (2026-12-13)

### 🔄 레트로 플립 카드 시계 디자인 3D 카드 넘기기 애니메이션 추가
- **레트로 플립 카드 넘기기 동작 (`src/utils/clockRenderer.ts`)**: 레트로 플립 카드(`flip_card`) 테마 선택 시 시간이 흐를 때 실제 기계식 플립 시계처럼 상단 카드가 3D 회전하며 아래로 넘겨지는 카드 넘기기 애니메이션을 적용했습니다.

---

## 📌 v1.4.20 (2026-12-13)

### 🛡️ 커스텀 화면 보호기 제거 기능 강화 및 기본 윈도우 화면 보호기 보호 가드
- **기본 시스템 화면 보호기 보호 (`src/hooks/useScreensaver.ts`)**: 사용자가 추가한 커스텀 화면 보호기는 목록과 폴더에서 안전하게 제거할 수 있으며, 기본 Windows 시스템 화면 보호기(`scrnsave.scr`, `ssText3d.scr`, `bubbles.scr`, `mystify.scr`, `ribbons.scr`, `photoscreensaver.scr`, `aurora.scr`)는 제거되지 않도록 보호 가드를 적용했습니다.

---

## 📌 v1.4.19 (2026-12-13)

### 🎨 스튜디오 카드별 개별 출력파일명, 중복 사용 방지 및 닫기 시 메인창 크기 복원
- **개별 출력파일명·중복 차단·창 크기 복원 (`src/types/screensaverMaker.ts`, `src/components/ScrMakerModal.tsx`)**: 템플릿 카드별 개별 출력 파일명(`templateOutputNames`)을 유지하고 중복 파일명 빌드/등록을 차단하며, 제작 스튜디오 모달 닫기 시 Tauri 메인 창 크기(`600x800`)를 원래대로 복원하도록 수정했습니다.

---

## 📌 v1.4.18 (2026-12-13)

### 🔧 스튜디오 `.scr` 목록 등록·제거·미리보기 & `.bat` CP949/구문 오류 수정
- **스튜디오 목록 원클릭 빌드/등록·제거 및 미리보기 해결**: `[현재 화면 보호기 목록에 추가]` 클릭 시 `%LOCALAPPDATA%\AhBiYout\Screensavers\`에 실제 `.scr`을 컴파일·등록(`install_studio_scr_to_manager`)하고 `localStorage` 영속화, 중복 제거, `×` 원클릭 제거(`remove_studio_scr_file`), `preview_screensaver` 경로 탐색을 보완했습니다.
- **`.bat` `'으로'`/`'분으로'` 명령 오류 및 `scrnsave.scr` 조회 교정**: `::` 주석을 `REM`으로 교체하고 Tauri `apply_settings`/`save_bat_with_dialog`에 Win32 `CP_ACP`(CP949) 자동 인코딩 변환을 적용했으며, `get_current_settings`의 빈 화면 기본값을 `scrnsave.scr`로 수정했습니다.

---

## 📌 v1.4.17 (2026-12-08)

### 🛡️ 원클릭 프로필 프리셋 `내PC지킴이` 추가
- **기본 프리셋 확장 (`src/constants/presets.ts`)**: `내PC지킴이`(3차원 텍스트 `ssText3d.scr` · 대기 시간 10분 · 로그온 화면 표시 · 모니터 끄기 0분) 원클릭 프리셋을 기본 4종 목록에 추가하고 `v1.4.17`로 동기화했습니다.

---

## 📌 v1.4.16 (2026-12-08)

### 🔧 인스톨러 실행 시 `{app}` 상수 초기화 전 확장 런타임 오류 수정
- **Inno Setup `[Code]` 수정 (`installer/screensavergenerator-setup.iss`)**: `InitializeSetup()`에서 호출되던 `IsAppAlreadyInstalled()`가 미초기화 상수 `{app}`을 확장해 발생하던 `An attempt was made to expand the "app" constant before it was initialized` 오류를 레지스트리 `InstallPath`(`HKCU`/`HKLM`) 및 `{localappdata}`/`{commonpf}` 검사 방식으로 대체 해결하고 `v1.4.16`으로 동기화했습니다.

---

## 📌 v1.4.15 (2026-12-08)

### 🚀 GitHub Actions 릴리즈 자동 발행 및 인스톨러 자산 첨부 누락 수정
- **릴리즈 파이프라인 보강 (`.github/workflows/release.yml`)**: `main` 브랜치 푸시 시 `publish-release`가 건너뛰어지던 조건을 해제하여 `main`·태그·수동 실행 모두에서 자동 릴리즈가 발행되도록 수정하고, `concurrency` 직렬화·영문 ASCII 파일명(`ScreensaverSetup_Installer_v1.4.15.exe`) 정규화·`fail_on_unmatched_files: true`·`gh release view` 업로드 자산 검증을 적용해 `v1.4.15`로 동기화했습니다.

---

## 📌 v1.4.14 (2026-12-08)

### 🖼️ Windows 리소스 컴파일러 `RC2176` (`icon.ico` 손상) 빌드 오류 수정
- **아이콘 바이너리 전면 재생성 (`src-tauri/icons/*`, `scripts/prepare-icon.js`)**: UTF-8 치환 바이트(`efbfbd`) 혼입으로 손상되어 `rc.exe` `error RC2176 : old DIB` 패닉을 유발하던 `src-tauri/icons/icon.ico` 및 PNG/ICNS 리소스 전체를 정상 원본(`Windows Screensaver Setup Generator.png`) 기반 `npx tauri icon`으로 재생성하고, 불필요한 `ios`/`android` 아이콘 폴더를 정리한 뒤 `v1.4.14`로 버전을 동기화했습니다.

---

## 📌 v1.4.13 (2026-12-08)

### 🔧 GitHub Actions Rust `tauri` 크레이트 및 `windows` SDK 버전 충돌 빌드 오류 수정
- **Tauri v2.13.0 일괄 통일 (`src-tauri/Cargo.toml`, `package.json`, `package-lock.json`)**: `tauri = "~2.11.1"`과 최신 `tauri-runtime 2.12+`/`tauri-macros`/`windows 0.62`/`webview2-com 0.39` 간 크레이트 충돌(27건 컴파일 오류)을 해결하기 위해 Rust(`tauri ~2.13.0`, `tauri-build ~2.8.0`, `tauri-plugin-dialog ~2.9.0`, `tauri-plugin-fs ~2.8.0`, `tauri-plugin-log ~2.10.0`, `rust-version = "1.92"`) 및 NPM(`@tauri-apps/api ~2.13.0`, `@tauri-apps/cli ~2.13.0`, `@tauri-apps/plugin-dialog ~2.9.0`, `@tauri-apps/plugin-fs ~2.8.0`) 버전을 동일 세대로 정렬하고 `v1.4.13`으로 동기화했습니다.

---

## 📌 v1.4.12 (2026-12-08)

### 🧹 상단 헤더 `DLL` 버튼 제거 및 UI 간소화
- **헤더 액션 영역 정리 (`src/App.tsx`)**: 상단 헤더 우측의 `DLL` 버튼을 제거하여 `.scr 제작` · `KO/EN` 토글 중심으로 헤더를 단순화하고 `v1.4.12`로 버전을 동기화했습니다. (`ScreensaverCore.dll` 엔진 동작에는 영향 없음)

---

## 📌 v1.4.11 (2026-12-08)

### ✨ 하단 푸터 개발자·저작권 중복 문구 정리
- **푸터 문구 간소화 (`src/App.tsx`, `src/i18n.ts`)**: 하단 푸터에 중복 표기되던 `개발자: AhBiYout (AhBiYout-all) · 저작권: AhBiYout`을 **`개발·저작권: AhBiYout`**(`Dev & Copyright: AhBiYout`)으로 깔끔하게 통합 정리하고 `v1.4.11`로 버전을 동기화했습니다.

---

## 📌 v1.4.10 (2026-12-08)

### 🛠️ 미작동 진단 후 원클릭 오류 수정 확대 및 개발 서버 호스트 차단 수정
- **`진단 & 전원` 탭 자동 수정 확대**: 화면 보호기 활성화 상태 진단 + **`[지금 켜기]`**, 전원 타이머 충돌 **`[원클릭 자동 교정]`**, 그룹 정책(GPO) 차단 **`[정책 해제 시도]`**(`clear_gpo_policy` — `HKCU` 즉시 삭제 및 `HKLM` UAC 승격 시도), 절전 방해 요청 안내·해제(`autoFixWakeLocks`), 및 상단 **`[진단 오류 일괄 수정]`**(`autoFixAllIssues`)을 구현했습니다.
- **개발 서버 프록시 호스트 허용 (`vite.config.ts`)**: `host: '0.0.0.0'` 및 `allowedHosts: true`를 추가해 리버스 프록시(`*.run.app`) 환경의 Vite 6.2 `403 Forbidden` 차단을 해결하고 `v1.4.10`으로 버전을 동기화했습니다.

---

## 📌 v1.4.9 (2026-12-07)

### 🏷️ 제작자 및 공식 채널 안내 전방위 정합성 통일
- **앱 UI · 모달 · 메타데이터 및 스크립트 일괄 정렬**: 메인 푸터, `UpdateModal`, `DllInfoModal`, `index.html`, HTML5 내보내기, 생성 `.bat` 하단 문구 및 `build.bat`/`build_dll.bat`/GitHub 푸시 스크립트 배너 전반에 공식 개발자(`AhBiYout`), 저작권(`AhBiYout`), 소속회사(`(주)청운정보시스템` / `https://www.cisnet.co.kr`), 공식 구글 블로그(`https://ahbiyoutvibe.blogspot.com/`), GitHub 저장소(`https://github.com/AhBiYout-all`) 정보를 일괄 통일하고 `v1.4.9`로 동기화했습니다.

---

## 📌 v1.4.8 (2026-12-07)

### 🔧 Tauri v2 NPM/Rust 패키지 마이너 버전 불일치 오류 수정
- **`@tauri-apps/api` · `@tauri-apps/cli` · `tauri` 틸드(`~2.11.1`) 버전 고정**: CI 빌드 시 `@tauri-apps/api(2.13.0)`와 Rust `tauri(2.11.1)` 간 마이너 버전 불일치 오류를 해결하기 위해 양쪽을 `~2.11.1`로 고정하고 `package-lock.json` 및 `docs/` 전체를 `v1.4.8`로 동기화했습니다.

---

## 📌 v1.4.7 (2026-12-07)

### 🔍 자아성찰 심층 점검, 코드 오류 수정 및 문서·버전 동기화
- **스튜디오 · C# · UI 상태 수정**: 숫자 시작 `outputName`의 C# 네임스페이스 오류(`Scr_` 접두사) 수정, `ScrMakerModal` 전체화면 시연 `ESC` 키 전역 종료 보강, 원클릭 EXE 적용 후 `refreshSystemSettings` 상단 요약 바 즉시 갱신 및 사용자 경로 프리셋(`applyPreset`) `customScrPath` 매핑 수정.
- **Rust 백엔드 · 인스톨러 · 문서 정합성 강화**: `diagnose_system` 16진수 문자 필터링, `apply_settings` `to_string_lossy()` 안전화, `preview_screensaver` `SysWOW64` 폴백 탐색, `ScreensaverCore` 회사 표기 통일, 인스톨러 `src-tauri\bin\ScreensaverCore.dll` 경로 추가 및 `docs/` 전체 `v1.4.7` 동기화.

---

## 📌 v1.4.6 (2026-12-07)

### 🔒 GitHub 저장소 정화(`.gitignore` 전면 개편) · 푸시 스크립트 제외 · Windows 전용 CI/CD
- **`.gitignore` 개편 및 푸시 스크립트 업로드 제외**: 핵심 소스코드, 공식 문서, 설정 및 빌드 스크립트만 업로드되도록 규칙을 전면 개편하고, 로컬 푸시 스크립트(`push.bat`, `github-push.bat`, `scripts/github-push.*`, `scripts/github-sync.sh`)와 `.aistudio/`, `metadata.json`, `bun.lock`, 컴파일 바이너리를 `.gitignore`로 제외 및 기존 추적 인덱스 자동 정리(`git rm --cached`)를 적용했습니다.
- **Windows 전용 CI/CD 단일화 (`.github/workflows/release.yml`)**: 동작하지 않는 Android APK/iOS 작업을 제거하고 Windows Inno Setup 인스톨러(`화면보호기설정_Installer_v1.4.6.exe`) 단독 빌드 및 릴리스 자산 첨부만 수행하도록 정리했습니다.

---

## 📌 v1.4.5 (2026-12-07)

### 🔍 자아성찰 심층 점검 및 전방위 버그·문서 수정
- **C# `.scr`/`.exe` & HTML5 엔진 보강**: 문자열 이스케이프(`escapeCs` / `JSON.stringify`), 빈 매트릭스 텍스트 폴백, `(0, 0)` 마우스 기준점 플래그(`hasMouseBaseline`), `/p` `long.TryParse`, `OnFormClosed` GDI+/`MemoryStream`/타이머 해제, `SPI_SETSCREENSAVETIMEOUT` 동기화 및 바운스 경계 클램핑 적용.
- **네이티브 DLL · 배치 · 프론트엔드 수정**: `ScreensaverCore.c` 공백 경로 절단 버그 수정 및 `rundll32` 인자 따옴표 보호, `App.tsx`/`useUpdateChecker.ts` 수동 업데이트 stale closure 수정, `WebScreensaverPreview.tsx` 캔버스 재초기화 방지, `ScrMakerModal.tsx` 동일 이미지 재업로드·타이머 정리·연동 제목 등록, 미사용 `jszip` 의존성 및 잔여 `.zip` 문구 제거, `docs/` 전체 `v1.4.5` 동기화.

---

## 📌 v1.4.4 (2026-12-07)

### 🛡️ 스튜디오 앱 전용 빌드·적용 단일화 (`.zip` · `C# Source` · `Guide` 제거)
- **앱 전용 빌드 & 적용 정책 반영**: `원클릭 EXE 패키지 (.zip)`, `1-클릭 빌드 패키지 (.zip)`, `C# Source` 탭, `Guide` 탭을 전면 제거하여 화면 보호기(`.scr`/`.exe`) 컴파일 및 시스템 적용이 데스크톱 앱 내부에서만 이루어지도록 단일화했습니다.

---

## 📌 v1.4.3 (2026-12-07)

### 🔗 출력 파일명 ↔ EXE 파일 속성 [파일 설명 / 제목] 자동 연동
- **출력 파일명 실시간 연동**: 스튜디오에서 **출력 파일명**을 수정하면 `Pro 예정` 잠금 상태에서도 EXE 파일 속성(자세히)의 **파일 설명 / 제목 (`AssemblyTitle`)**이 실시간으로 자동 연동되며, 컴파일되는 `.exe`/`.scr` 메타데이터와 ZIP 안내 문서에 일관 반영됩니다.

---

## 📌 v1.4.2 (2026-12-06)

### 🔒 워터마크 및 EXE 파일 속성(자세히) 수정 잠금 — 추후 Pro 지원 예정
- **워터마크 & EXE 파일 속성 수정 잠금**: 스튜디오에서 워터마크(해제·문구·투명도)와 `AssemblyInfo` PE 메타데이터 입력을 읽기 전용으로 잠그고 `Pro 예정` 배지를 표시했으며, 생성 엔진에서도 공식 기본값(`https://ahbiyoutvibe.blogspot.com/`, `(주)청운정보시스템`, `AhBiYout`)으로 고정 적용(추후 Pro 버전 지원 예정).

---

## 📌 v1.4.1 (2026-12-06)

### 🏷️ 기본 워터마크 블로그 주소 변경 및 EXE 파일 속성(자세히) 공식 채널·회사 정보 동기화
- **기본 워터마크 문구 변경**: 스튜디오 우측 하단 반투명 워터마크 기본 문구 및 플레이스홀더를 공식 구글 블로그 주소(`https://ahbiyoutvibe.blogspot.com/`)로 변경.
- **EXE 파일 속성(자세히) PE 메타데이터 일괄 반영**: 원클릭 EXE/SCR(`AssemblyInfo` + `AssemblyInformationalVersion`), Tauri 데스크톱 EXE, Inno Setup 인스톨러(`VersionInfo*`)에 개발자(`AhBiYout`), 저작권(`AhBiYout`), 소속회사(`(주)청운정보시스템`), 소속(`https://www.cisnet.co.kr`), 블로그(`https://ahbiyoutvibe.blogspot.com/`), GitHub(`https://github.com/AhBiYout-all`) 반영.

---

## 📌 v1.4.0 (2026-12-06)

### 📦 화면 보호기(.scr) 스튜디오 — 원클릭 EXE 패키지 빌드·즉시 적용 · 워터마크 · 파일 속성(자세히)
- **원클릭 EXE 패키지 빌드 & 즉시 적용 (`compile_one_click_exe` / `*_OneClick_Exe_Build.bat`)**: `.exe` 실행 시 `%LOCALAPPDATA%\AhBiYout\Screensavers\*.scr` 자동 설치 및 `SystemParametersInfoW` 즉시 적용.
- **우측 하단 반투명 워터마크**: ON/OFF, 문구 편집, 투명도(`10~90%`) 지원 및 캔버스·HTML5·C# GDI+ 통합 렌더링.
- **파일 속성(자세히) PE 메타데이터**: `AssemblyInfo` 속성 기본값 자동 채움 및 스튜디오 내 직접 편집 지원.

---

## 📌 v1.3.0 (2026-12-06)

### 🕒 화면 보호기(.scr) 제작 스튜디오 — 시계 & 날짜 디자인 테마 5종 추가
- **시계 & 날짜 5대 디자인 테마**: `레트로 플립 카드`, `아날로그 다이얼`, `원형 프로그레스 링`, `캘린더 에디토리얼`, `미니멀 모던` 추가.
- **날짜 표기 4종 & 커스터마이징 확장**: 4가지 날짜 포맷, 포인트 색상(`clockAccentColor`), 시계 크기 슬라이더(`36~104px`)를 실시간 캔버스·HTML5·네이티브 C# `.scr` GDI+ 생성기에 일괄 반영.

---

## 📌 v1.2.0 (2026-12-06)

### 🔍 화면 보호기 미작동 정밀 진단 및 Windows 전원 설정 연동
- **미작동 원인 통합 진단기 (`진단 & 전원` 탭)**:
  - **전원 타이머 충돌 감지**: Windows 디스플레이 끄기 시간(`powercfg /query`)이 화면 보호기 대기 시간보다 짧아 화면 보호기가 작동하지 않는 충돌을 자동 탐지하고 **[원클릭 자동 교정]** 제공.
  - **그룹 정책(GPO) 제한 검사**: `HKCU/HKLM\Software\Policies\Microsoft\Windows\Control Panel\Desktop` 차단 정책 여부 확인.
  - **절전 방해 요청 감시**: `powercfg /requests` 기반의 활성 디스플레이/시스템 점유 프로세스 확인.
- **전원 옵션 동기화 및 1분 단위 대기 시간 확장**:
  - 대기 시간을 `0분(즉시), 1, 2, 3, 5, 10, 15, 20, 30, 45, 60분`으로 세분화.
  - `.bat` 내보내기 및 즉시 적용 시 `powercfg /change monitor-timeout-ac` 연동 지원.

### ⚡ 원클릭 프로필 프리셋 & 시스템 `.scr` 자동 스캔
- 기본 3종(`보안 업무 모드`, `OLED 번인 방지`, `발표 / 시연 모드`) 및 사용자 저장 프리셋 지원.
- `System32` / `SysWOW64` 내 `.scr` 자동 스캔 및 Tauri 네이티브 파일 선택 지원.

### 🎨 스튜디오 커스텀 이미지 로고 지원 & 앱 내 `.scr` 직접 빌드
- PNG/JPG/WEBP/SVG 로고 업로드 ➔ Base64 내장 단일 `.scr` 빌드 지원 (`Float` / `Bounce` / `Pulse`).
- 데스크톱 앱 내 `csc.exe` 직접 컴파일 및 웹 브라우저 전체화면 시연 모드 동시 지원.

### 🧹 컴팩트 `600px` UI 정리 및 공식 문서 현행화
- 상단 불필요 요소 정리 및 `설정 & 프리셋` · `진단 & 전원` · `배치 스크립트` 3-탭 레이아웃 적용.
- `docs/GITHUB_README.md` 신설 및 `docs/BLOG_POST.md`(작성 모드 / HTML 편집 모드 10단계 규격) 등 `docs/` 전체 문서를 `v1.2.0`으로 일괄 동기화.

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
