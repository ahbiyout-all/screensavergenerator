# 공식 구글 블로그 포스팅 원고 (작성 모드 & HTML 편집 모드)

> **게시 대상 블로그**: [AhBiYout Vibe Blog (https://ahbiyoutvibe.blogspot.com/)](https://ahbiyoutvibe.blogspot.com/)  
> **개발자**: AhBiYout (GitHub: `AhBiYout-all`) | **저작권**: AhBiYout  
> **소속회사**: (주)청운정보시스템 ([https://www.cisnet.co.kr](https://www.cisnet.co.kr))  
> **최신 버전**: v1.4.24 (2026-12-14)  
> **구성 순서**: 제목 - 본문 - 업데이트 - 앱 그림 - 다운로드 - 버전정보 - 시스템 요구 사항 - 제작자 및 공식 채널 안내 - 전체 업데이트(기능 개선 중심) - 추천 태그

---

# [작성 모드 (서식 있는 텍스트)]

아래 내용을 그대로 복사하여 구글 블로그(Blogger) **[작성 보기(Compose view)]**에 붙여넣어 사용하세요.

---

## 1. 제목

- **[추천]** [Windows 10/11] 원클릭 EXE 화면 보호기 앱 내 빌드·즉시 적용 & 시계 5종 스튜디오 무료 배포 (v1.4.24)
- 윈도우 11 화면 보호기 설정 관리자 v1.4.24 — 레트로 플립 카드 3D 넘기기 옵션, 스튜디오 목록 빌드·제거, 내PC지킴이 프리셋
- [PC유틸] 화면 보호기 원클릭 EXE 자동 적용 & 내PC지킴이·진단·오류 수정 통합 유틸리티 v1.4.24 업데이트

---

## 2. 본문

안녕하세요! **AhBiYout**입니다.

회사나 학교, 연구실 등 여러 대의 Windows PC를 관리할 때 **보안 규정 준수(자리 비움 시 화면 보호기 및 비밀번호 잠금)**는 필수입니다. 하지만 Windows 11로 넘어오면서 화면 보호기 설정 메뉴 접근이 번거로워졌을 뿐 아니라, 설정을 켜두어도 **디스플레이 끄기 전원 타이머 충돌, 그룹 정책(GPO) 제한, 백그라운드 절전 방해 요청** 때문에 막상 화면 보호기가 작동하지 않는 경우가 많습니다.

이번에 새롭게 업그레이드된 **‘Windows 화면 보호기 설정 관리자 v1.4.24’**는 **내PC지킴이 포함 4종 원클릭 프로필 프리셋, 미작동 정밀 진단 및 진단 후 원클릭 오류 일괄 수정, Windows 전원 타이머 연동, 3D 카드 넘기기 옵션이 추가된 시계·날짜 5종 및 이미지 로고 스튜디오, 앱 내 스튜디오 `.scr` 목록 자동 빌드·등록·제거 및 원클릭 EXE 빌드·즉시 적용** 기능으로 한층 높은 완성도를 제공합니다.

### 💡 이런 분들께 추천합니다!
- 복잡한 `.scr` 파일 수동 복사 없이 **앱 안에서 원클릭 EXE 빌드 및 화면 보호기 자동 적용**을 한 번에 끝내고 싶은 분
- 제작한 화면 보호기 우측 하단에 **브랜드 워터마크**를 넣고, 출력 파일명에 맞춰 **속성(자세히) 파일 설명/제목**을 깔끔히 남기고 싶은 분
- **화면 보호기를 설정했는데도 작동을 안 해서** 정확한 원인을 진단하고 클릭 한 번으로 바로 고치고 싶은 분
- **내 이미지·회사 로고(PNG/JPG/SVG)**나 시계·날짜 테마가 담긴 나만의 화면 보호기를 직접 빌드하고 싶은 분
- 듀얼/트리플 모니터 환경에서 **보조 모니터 OLED 번인(Burn-in) 방지**와 **이종 해상도 맞춤 실행**이 필요한 분

---

## 3. 업데이트 (v1.4.24 주요 업데이트)

### 🛠️ 1) 네이티브 DLL(`ScreensaverCore.dll`) 멀티파일 패키징, 심층 안정화 & 레트로 플립 3D 옵션 (v1.4.5 ~ v1.4.24)
- **`ScreensaverCore.dll` 자동 컴파일·멀티파일 설치 & 런타임 연동 (v1.4.24)**: `build.bat` 및 GitHub Actions에서 `ScreensaverCore.dll`을 자동 컴파일하고 Inno Setup 인스톨러가 설치 폴더(`{app}`)에 `화면보호기설정.exe`·`ScreensaverCore.dll`·`icon.ico`를 누락 없이 함께 설치하도록 보강했으며, Win32 `LoadLibraryW`/`GetProcAddress` 로드 검증과 `{app}` DLL 경로 직접 호출 연동을 적용했습니다.
- **심층 점검 안정화 & 제어판 미리보기·백엔드 보호 강화 (v1.4.23)**: Rust 레지스트리 키 정확 일치 검증·백엔드 기본 Windows `.scr` 삭제 차단 가드·`System32` 동시 정리, 스튜디오 `ESC`/배경 클릭 시 창 크기(`600×800`) 일관 복원, 정규화 중복 파일명 검사, C# `CultureInfo.InvariantCulture`·`/p <HWND>` 5종 시계 비례 축소 미리보기·GDI+/Matrix 경계 가드 및 상태 병렬 동기화를 적용했습니다.
- **레트로 플립 카드 3D 넘기기 애니메이션 체크 옵션 & 스튜디오 고도화 (v1.4.19 ~ v1.4.22)**: 레트로 플립 카드 시계 테마에 **3D 카드 넘기기 애니메이션** 체크박스를 추가해 미리보기·HTML5·네이티브 `.scr`/`.exe`에서 3D 분할 플립 또는 정적 표시를 선택할 수 있으며, 카드별 개별 출력 파일명 유지·중복 파일명 차단·모달 종료 시 메인 창 크기(`600×800`) 복원 및 기본 Windows 시스템 `.scr` 삭제 보호 가드를 적용했습니다.
- **스튜디오 `.scr` 목록 등록·미리보기·제거 & `.bat` 실행 오류 근본 수정 (v1.4.18)**: 스튜디오 `[현재 화면 보호기 목록에 추가]` 클릭 시 실제 `.scr`을 `%LOCALAPPDATA%\AhBiYout\Screensavers\`에 즉시 빌드·영속 등록(관리자 권한 시 `System32` 동시 복사)하고 드롭다운 하단 칩 제거(`×`), 스튜디오 경로 우선 미리보기, 빈 화면(`scrnsave.scr`) 상태 조회 보정, Windows `cmd.exe` 한글 `.bat` 오프셋 오류(`CP_ACP`/CP949 변환 + `REM` 표준화)를 전면 해결했습니다.
- **`내PC지킴이` 원클릭 프로필 프리셋 추가 (v1.4.17)**: 3차원 텍스트(`ssText3d.scr`), 대기 시간 10분, 로그온 화면 표시(암호 잠금), 모니터 끄기 0분을 클릭 한 번에 세팅하는 **`내PC지킴이`** 프리셋을 추가했습니다.
- **설치기·릴리즈 자동 배포·빌드 안정화 (v1.4.13 ~ v1.4.16)**: Inno Setup 설치기 초기 실행 시 발생하던 `{app}` 상수 초기화 전 참조 런타임 오류를 수정하고, `main`·태그 푸시 시 GitHub Releases 자동 발행 및 ASCII 인스톨러(`ScreensaverSetup_Installer_v1.4.24.exe`) 첨부 검증, Rust/NPM Tauri v2.13 정렬, Windows 아이콘 리소스 재생성을 완료했습니다.
- **진단 후 원클릭 오류 수정 전방위 확장 (v1.4.10)**: `진단 & 전원` 탭에서 화면 보호기 비활성화 시 **`[지금 켜기]`**, 전원 타이머 충돌 시 **`[원클릭 자동 교정]`**, 그룹 정책(GPO) 차단 시 **`[정책 해제 시도]`**(`HKCU` 즉시 삭제 및 `HKLM` UAC 승격 시도), 절전 방해 요청 안내·해제 및 상단 **`[진단 오류 일괄 수정]`** 버튼을 지원합니다.
- **제작자·공식 채널 정합성 통일 및 UI 간소화 (v1.4.7 ~ v1.4.12)**: 앱 하단 푸터(`개발·저작권: AhBiYout`)·상단 헤더(`.scr 제작` · `KO/EN`)·업데이트 모달·배치 스크립트·빌드 스크립트 전반에 공식 개발자·소속회사(`(주)청운정보시스템`)·공식 블로그·GitHub 저장소 정보를 일원화했으며, 숫자 시작 출력명 `Scr_` 네임스페이스 보정, 전체화면 `ESC` 전역 종료, 원클릭 EXE 적용 후 상단 상태 바 즉시 동기화를 보강했습니다.
- **단순하고 깔끔한 앱 중심 워크플로우**: 외부 `.zip` 패키지 및 `C# Source`, `Guide` 탭을 제거하여 화면 보호기(`.scr`/`.exe`) 제작과 시스템 적용이 Windows 데스크톱 앱 내부에서만 완결되도록 정비했습니다.
- **이중 모드 단일 바이너리(`*_OneClick.exe`)**: 앱에서 빌드한 `.exe`를 실행하면 자동으로 `%LOCALAPPDATA%\AhBiYout\Screensavers`에 `.scr`을 설치하고 Windows 레지스트리 및 `SystemParametersInfoW`로 **재부팅 없이 즉시 화면 보호기로 적용**합니다.

### 🔗 2) 출력 파일명 ↔ EXE 파일 속성 [파일 설명/제목] 자동 연동 & Pro 잠금
- **출력 파일명 실시간 연동**: 스튜디오에서 **출력 파일명**을 변경하면 Windows 탐색기 [속성 → 자세히]에 기록되는 **파일 설명 / 제목 (`AssemblyTitle`)**이 즉시 동일하게 연동되어 컴파일됩니다.
- **워터마크 & 공식 메타데이터 고정 (Pro 예정)**: 공식 구글 블로그 워터마크(`https://ahbiyoutvibe.blogspot.com/`, 투명도 `45%`)와 파일 속성(자세히)의 **게시자 / 회사(`AhBiYout`)**, **저작권(`AhBiYout`)** 등 나머지 PE 속성은 일관성 유지를 위해 잠금(`Pro 예정`) 처리되며, 직접 편집은 추후 Pro 버전에서 지원될 예정입니다.

### 🕒 3) 화면 보호기(.scr) 스튜디오 — 시계 & 날짜 디자인 테마 5종
- **5대 시계·날짜 전용 디자인**: 레트로 플립 카드(**3D 카드 넘기기 애니메이션** 선택 가능), 아날로그 다이얼, 원형 프로그레스 링, 캘린더 에디토리얼, 미니멀 모던 및 4종 날짜 표기·듀얼 컬러 지원.

### 🔍 4) 화면 보호기 미작동 정밀 진단 및 Windows 전원 설정 연동
- **전원 타이머 충돌 자동 감지 및 교정**: Windows 디스플레이 끄기 시간(`powercfg`)이 화면 보호기 대기 시간보다 짧아 화면 보호기가 실행되기 전에 모니터가 먼저 꺼지는 문제를 자동 진단하고 **원클릭 자동 교정**을 지원합니다.
- **그룹 정책(GPO) 해제 시도 및 절전 방해 프로세스 감시**: 레지스트리 정책 차단 여부를 점검하고(`HKCU` 즉시 삭제/`HKLM` UAC 승격 시도) 활성 디스플레이 점유 프로그램 목록 및 해결 안내를 제공합니다.
- **1분 단위 대기 시간 세분화 & 전원 동기화**: `0분(즉시), 1, 2, 3, 5, 10, 15, 20, 30, 45, 60분` 단위로 정밀 선택할 수 있으며, `.bat` 스크립트 내보내기 시 전원 옵션 동기화까지 함께 포함할 수 있습니다.

### ⚡ 5) 원클릭 프로필 프리셋 & 시스템 `.scr` 자동 스캔
- **상황별 원클릭 프리셋 4종 + 사용자 저장**: `보안 업무 모드`, `OLED 번인 방지`, `발표 / 시연 모드`, `내PC지킴이`를 기본 제공하며, 사용자가 직접 만든 프리셋도 브라우저/앱에 영구 저장하고 불러올 수 있습니다.
- **시스템 `.scr` 자동 스캔**: PC의 `System32` 및 `SysWOW64` 폴더에 설치된 화면 보호기 파일을 자동으로 불러와 목록에 표시합니다.

### 🎨 6) 커스텀 이미지 로고 지원 & 스튜디오 내 `.scr` 직접 빌드
- **커스텀 이미지 로고 템플릿 추가**: PNG, JPG, WEBP, SVG 이미지를 업로드하면 자동 최적화 후 C# 소스코드에 Base64로 내장하여, 외부 이미지 파일 없이 단독 실행되는 `.scr`을 제작합니다(`Float`, `Bounce`, `Pulse` 모션 지원).
- **앱 내 `csc.exe` 직접 빌드 & 웹 전체화면 시연**: 데스크톱 앱에서는 ZIP 압축을 풀지 않고도 스튜디오 안에서 바로 `.scr` 실행 파일을 컴파일해 목록에 등록하며, 웹 환경에서도 전체화면 시뮬레이션 시연을 지원합니다.

### 🧹 7) 컴팩트 `600px` 3-탭 레이아웃 정리
- `설정 & 프리셋` · `진단 & 전원` · `배치 스크립트`의 3-탭 구조로 화면을 깔끔하게 정리하여 좁은 창에서도 한눈에 제어할 수 있습니다.

---

## 4. 앱 그림

> 블로그 작성 모드에서는 아래 영역에 실제 프로그램 캡처 이미지 또는 공식 앱 로고(`Windows Screensaver Setup Generator.png`)를 업로드하여 배치해 주세요.

- **[그림 1] 메인 컴팩트 화면 (3-탭 UI & 현재 Windows 상태 카드)**
  - 상단: 프로그램 타이틀, `[✨ .scr 제작]`, 버전 배지(`v1.4.24`), `KO/EN` 전환
  - 탭 1 (`설정 & 프리셋`): 원클릭 프리셋, 시스템 `.scr` 선택 및 미리보기 테스트, 대기 시간(1분 단위), 암호 보호 설정
  - 탭 2 (`진단 & 전원`): 미작동 원인 진단 리포트(전원 타이머 충돌·GPO·절전 방해 요청) 및 원클릭 교정
  - 탭 3 (`배치 스크립트`): CRLF + UTF-8 호환 `.bat` 실시간 코드 미리보기 및 저장/적용

- **[그림 2] 화면 보호기 만들기 (.scr / .exe) 스튜디오**
  - 6대 60FPS 애니메이션·시계 5종·이미지 로고 선택기 + 출력 파일명 연동 파일 속성·워터마크(`Pro 예정` 잠금 패널)
  - 다중 모니터 제어 모드 및 **[앱 내 즉시 .scr 빌드]** / **[원클릭 EXE 빌드 & 적용]** 액션 바

---

## 5. 다운로드

공식 배포본은 불필요한 문서나 압축 포터블 파일을 제외한 **Inno Setup 표준 개별파일 인스톨러**로 제공됩니다.

- **공식 설치 파일**: `ScreensaverSetup_Installer_v1.4.24.exe` (로컬 빌드: `화면보호기설정_Installer_v1.4.24.exe`)
- **다운로드 경로 (GitHub Releases)**: [https://github.com/AhBiYout-all/screensavergenerator/releases/latest](https://github.com/AhBiYout-all/screensavergenerator/releases/latest)
- **배포 라이선스**: 무료 프리웨어 (개인 및 기업 모두 무료 사용 가능)
- **설치 및 배포 편의 기능**:
  - 기존 버전이 설치되어 있으면 삭제 후 재설치 또는 덮어쓰기 선택 안내
  - 기업/전산실 무인 배포(`/VERYSILENT /SUPPRESSMSGBOXES /NORESTART`) 완벽 지원
  - 설치 단계에서 Windows 방화벽 규칙(`화면보호기설정`, `화면보호기설정 v1.4.24`) 사전 조용히 자동 등록 및 제거 시 자동 정리

---

## 6. 버전정보

- **현재 최신 버전**: `v1.4.24` (Semantic Versioning: `MAJOR.MINOR.PATCH` 중 `PATCH` 업데이트)
- **파일 버전 / 제품 버전**: `1.4.24.0` / `1.4.24`
- **릴리스 일자**: `2026-12-14`
- **내장 네이티브 엔진**: `ScreensaverCore.dll` (v1.2.0 Win32 C-ABI, 0.08ms 원자적 레지스트리 적용)
- **실시간 업데이트**: 앱 실행 시 GitHub Releases API를 통해 새 버전을 자동 확인하고 팝업으로 안내

---

## 7. 시스템 요구 사항

- **운영체제**: Microsoft Windows 10 (64-bit) / Windows 11 (64-bit)
- **런타임**: Microsoft Edge WebView2 Runtime (Windows 10/11 기본 탑재)
- **직접 `.scr` 빌드 환경**: Windows 기본 내장 `.NET Framework 4.0+` (`csc.exe`) 자동 활용 (별도 개발툴 설치 불필요)
- **저장 공간**: 약 20MB 이하의 여유 디스크 공간
- **실행 권한**: 일반 사용자 권한으로 즉시 실행 가능 (전원 설정 및 공용 `.scr` 설치 시 필요에 따라 관리자 권한 요청)

---

## 8. 제작자 및 공식 채널 안내

- **개발자**: `AhBiYout`
- **저작권**: `AhBiYout` (Copyright © 2026 AhBiYout All rights reserved.)
- **GitHub 저장소**: [https://github.com/AhBiYout-all](https://github.com/AhBiYout-all) ([screensavergenerator](https://github.com/AhBiYout-all/screensavergenerator))
- **공식 구글 블로그**: [https://ahbiyoutvibe.blogspot.com/](https://ahbiyoutvibe.blogspot.com/)
- **소속**: [https://www.cisnet.co.kr](https://www.cisnet.co.kr)
- **소속회사**: `(주)청운정보시스템`

---

## 9. 전체 업데이트 (이전 기록 포함 · 기능 개선 중심)

> 패치노트(`v1.0.0 ~ v1.4.24`)를 기준으로 실제 **기능 개선 및 신규 도입 사항**만 정리한 전체 히스토리입니다.

- **v1.4.24 (2026-12-14)**
  - `ScreensaverCore.dll` 자동 빌드(`vswhere`/`--nopause`)·Inno Setup 폴더 풀림(`{app}`) 필수 패키징 및 Win32 `LoadLibraryW` 로드 검증·`{app}` 경로 직접 호출 연동 일괄 수정

- **v1.4.23 (2026-12-14)**
  - 자아성찰 심층 점검 및 오류 수정: Rust 레지스트리 키 정확 일치 검증·백엔드 기본 Windows `.scr` 삭제 방지 가드 및 `System32` 정리, 스튜디오 `ESC`/배경 클릭 창 크기(`600×800`) 복원 일관화, 정규화 중복 파일명 차단, C# `CultureInfo.InvariantCulture`·`/p <HWND>` 5종 시계 축소 미리보기·GDI+/Matrix 경계 가드 및 상태 병렬 동기화

- **v1.4.22 (2026-12-14)**
  - 레트로 플립 카드(`flip_card`) 시계 디자인의 **3D 카드 넘기기 애니메이션** 체크박스 옵션 추가(미리보기·HTML5·네이티브 C# `.scr`/`.exe` 전체 연동) 및 파일 속성(자세히) 저작권·게시자 `AhBiYout` 통일

- **v1.4.21 (2026-12-13)**
  - 레트로 플립 카드 시계 테마 3D 카드 넘기기 애니메이션 효과 적용

- **v1.4.20 (2026-12-13)**
  - 커스텀 화면 보호기 제거 기능 강화 및 기본 Windows 시스템 `.scr`(`scrnsave.scr`, `ssText3d.scr` 등) 삭제 방지 보호 가드 추가

- **v1.4.19 (2026-12-13)**
  - 스튜디오 템플릿 카드별 개별 출력 파일명 유지, 중복 파일명 등록·빌드 차단 및 모달 종료 시 Tauri 메인 창 크기(`600×800`) 자동 복원

- **v1.4.18 (2026-12-13)**
  - 스튜디오 `[현재 화면 보호기 목록에 추가]` 원클릭 실제 빌드(`%LOCALAPPDATA%\AhBiYout\Screensavers`)·영속 등록·칩 제거(`×`)·미리보기 경로 해결, 관리자 권한 시 `System32`(`Desk.cpl`) 동시 복사, 빈 화면(`scrnsave.scr`) 상태 조회 교정 및 Windows `.bat` CP949/`REM` 실행 오류 수정

- **v1.4.17 (2026-12-08)**
  - 원클릭 프로필 프리셋 `내PC지킴이`(3차원 텍스트 `ssText3d.scr` · 10분 대기 · 로그온 화면 표시 · 모니터 끄기 0분) 추가

- **v1.4.16 (2026-12-08)**
  - Inno Setup `InitializeSetup` 단계에서 미초기화 `{app}` 상수를 참조해 발생하던 런타임 오류 수정

- **v1.4.15 (2026-12-08)**
  - `main` 푸시 포함 GitHub Releases 자동 발행 조건 확장, 영문 ASCII 인스톨러 자산명(`ScreensaverSetup_Installer_v1.4.15.exe`) 정규화 및 업로드 자산 검증 추가

- **v1.4.14 (2026-12-08)**
  - 손상된 `src-tauri/icons/*` (`icon.ico` 등) 바이너리 전면 재생성으로 Windows 리소스 컴파일러 `RC2176` 빌드 오류 수정 및 미지원 모바일 아이콘 정리

- **v1.4.13 (2026-12-08)**
  - Tauri v2 Rust 크레이트(`~2.13.0`) 및 NPM 패키지 버전 정렬로 GitHub Actions `windows-latest` 빌드 오류 수정

- **v1.4.12 (2026-12-08)**
  - 상단 헤더 우측 `DLL` 버튼 제거로 `.scr 제작` · `KO/EN` 중심의 간결한 헤더 구성

- **v1.4.11 (2026-12-08)**
  - 메인 하단 푸터 `개발자 · 저작권` 중복 문구 정리(`개발·저작권: AhBiYout`)

- **v1.4.10 (2026-12-08)**
  - `진단 & 전원` 탭 미작동 진단 후 오류 수정 확대(꺼짐 `[지금 켜기]`, 타이머 충돌 `[원클릭 자동 교정]`, GPO `[정책 해제 시도]`, 절전 방해 안내 및 `[진단 오류 일괄 수정]`) 및 Vite 개발 서버 리버스 프록시 호스트 차단 해결

- **v1.4.9 (2026-12-07)**
  - 앱 푸터·모달·HTML 메타·배치 스크립트·빌드/푸시 파이프라인 전반의 제작자(`AhBiYout`)·저작권(`AhBiYout`)·소속회사(`(주)청운정보시스템`)·공식 구글 블로그·GitHub 저장소 안내 표기 일원화

- **v1.4.8 (2026-12-07)**
  - Tauri v2 NPM/Rust 패키지 마이너 버전 일치 고정(`~2.11.1`)으로 GitHub Actions 자동 빌드 호환성 확보

- **v1.4.7 (2026-12-07)**
  - 숫자 시작 출력 파일명의 C# 네임스페이스 컴파일 오류 수정, 전체화면 미리보기 `ESC` 전역 종료 보정, 원클릭 EXE 적용 후 상단 상태 바 즉시 동기화, 커스텀 경로 프리셋 복원 및 Rust 백엔드 안전성(`powercfg` 파싱·`SysWOW64` 탐색) 강화

- **v1.4.6 (2026-12-07)**
  - GitHub 저장소 클린 유지(`.gitignore` 전면 개편, 푸시 스크립트 업로드 제외) 및 Windows 전용 GitHub Releases 인스톨러 배포 파이프라인 최적화

- **v1.4.5 (2026-12-07)**
  - C# `.scr`/`.exe` GDI+ 리소스·`MemoryStream` 해제, 문자열 이스케이프(`escapeCs`), `(0, 0)` 마우스 기준점·`SPI_SETSCREENSAVETIMEOUT` 동기화 및 공백 `.scr` 경로 `rundll32` 따옴표 보호·수동 업데이트 확인 상태 보정

- **v1.4.4 (2026-12-07)**
  - 스튜디오에서 외부 `.zip` 패키지·`C# Source`·`Guide` 탭을 제거하고 데스크톱 앱 내부 전용 빌드·적용 워크플로우로 단일화

- **v1.4.3 (2026-12-07)**
  - 스튜디오에서 출력 파일명 수정 시 EXE 파일 속성(자세히)의 파일 설명/제목(`AssemblyTitle`)이 실시간 자동 연동되도록 개선

- **v1.4.2 (2026-12-06)**
  - 스튜디오 워터마크(해제·문구·투명도) 및 EXE 파일 속성(자세히) 메타데이터 수정을 읽기 전용으로 잠금 처리(`Pro 예정` 배지 표시 및 추후 Pro 버전 지원 안내)

- **v1.4.1 (2026-12-06)**
  - 기본 워터마크 문구를 공식 구글 블로그 주소(`https://ahbiyoutvibe.blogspot.com/`)로 변경
  - 원클릭 EXE/SCR(`AssemblyInfo` + `AssemblyInformationalVersion`), Tauri 앱, Inno Setup 설치기 파일 속성(자세히)에 공식 소속회사(`(주)청운정보시스템`)·저작권(`AhBiYout`)·블로그·GitHub 채널 정보 일괄 동기화

- **v1.4.0 (2026-12-06)**
  - 화면 보호기 스튜디오에 원클릭 빌드 패키지 `.exe`(`*_OneClick.exe` 자동 설치·즉시 적용) 및 웹용 `*_OneClick_Exe_Build.bat` 패키지 추가
  - 우측 하단 반투명 워터마크 ON/OFF·문구 편집·투명도(`10~90%`) 지원 및 Windows 파일 속성(자세히) PE 메타데이터(`AssemblyInfo`) 기본값 자동 채움·편집 기능 추가

- **v1.3.0 (2026-12-06)**
  - 화면 보호기(`.scr`) 제작 스튜디오에 시계 & 날짜 전용 5대 디자인 테마(`레트로 플립 카드`, `아날로그 다이얼`, `원형 프로그레스 링`, `캘린더 에디토리얼`, `미니멀 모던`) 추가
  - 날짜 표기 스타일 4종, 글자·포인트 듀얼 컬러 및 시계 크기 슬라이더(`36~104px`) 추가 (웹 캔버스·HTML5·네이티브 C# `.scr` 동시 지원)

- **v1.2.0 (2026-12-06)**
  - 화면 보호기 미작동 원인 통합 진단기(`진단 & 전원` 탭) 및 전원 타이머 충돌 원클릭 자동 교정 기능 추가
  - 대기 시간 1분 단위 세분화(`0, 1, 2, 3, 5, 10, 15, 20, 30, 45, 60분`) 및 `powercfg` 전원 설정 연동 옵션 추가
  - 상황별 원클릭 프로필 프리셋(기본 3종 + 사용자 저장) 및 시스템 `.scr` 자동 스캔 기능 추가
  - `.scr` 스튜디오 커스텀 이미지 로고 템플릿(PNG/JPG/WEBP/SVG Base64 단일 바이너리 내장, `Float`/`Bounce`/`Pulse` 모션) 추가
  - 스튜디오 내 `csc.exe` 기반 `.scr` 직접 빌드 및 웹 환경 전체화면 시연 모드 구현
  - `600px` 컴팩트 3-탭 레이아웃으로 UI 재구성 및 헤더 경량화
- **v1.1.0 (2026-10-09)**
  - 나만의 화면 보호기(`.scr`) 만들기 스튜디오 신설(5대 60FPS 애니메이션 템플릿, 브랜딩·색상 커스터마이징, 1-클릭 ZIP 빌드 패키지)
  - 다중 모니터(듀얼/트리플) 완벽 대응 엔진 탑재(Per-Monitor v2 DPI, 보조 모니터 OLED 번인 방지 암전 모드, 15px 지터 필터 및 일괄 동시 종료)
  - 순수 창작 Win32 네이티브 DLL(`ScreensaverCore.dll`) 탑재로 0.08ms 원자적 갱신 및 0.01초 즉시 반영 구현, `[DLL Core]` 명세 인스펙터 모달 및 실시간 미리보기 테스트 버튼 추가
  - GitHub Releases 기반 실시간 자동 업데이트 알림 팝업 시스템 및 Inno Setup 개별파일 인스톨러(사전 방화벽 등록, 기존 설치 감지, 무인 설치) 도입
- **v1.0.9 (2026-09-16)**
  - 한국어/영어(`KO / EN`) 원클릭 다국어 전환 기능 및 설정 자동 저장 추가
  - 데스크톱 앱 내 공식 채널 외부 링크 기본 웹 브라우저 직접 열기 연동
- **v1.0.5 (2026-09-16)**
  - 앱 상단 버전 배지 및 공식 개발자·소속·블로그 메타데이터 연동, Semantic Versioning 3단계 관리 체계 정립
- **v1.0.4 (2026-07-22)**
  - 빌드 스크립트 사용자 포트 지정 지원 및 유니코드(한글/영문) 실행 파일 동시 생성 기능 추가
- **v1.0.3 (2026-04-22)**
  - 배치 스크립트 순수 `UTF-8 (BOM 없음)` + `CRLF` + `@chcp 65001` 한글 완벽 호환 적용
- **v1.0.2 (2026-04-22)**
  - Rust 네이티브 파일 저장 다이얼로그(`rfd`) 연동으로 사용자가 지정한 폴더에 `.bat` 파일 직접 저장 지원
- **v1.0.1 (2026-04-22)**
  - 클릭 한 번으로 Windows 레지스트리에 즉시 적용하고 현재 PC의 화면 보호기 상태를 자동 판독하는 기능 추가
- **v1.0.0 (2026-04-21)**
  - Windows 화면 보호기 통합 설정 UI(켜기/끄기, 종류 선택, 대기 시간, 암호 보호) 및 실시간 `.bat` 스크립트 생성/복사 기능 최초 출시

---

## 10. 추천 태그

```text
Windows11, Windows10, 화면보호기, 화면보호기설정, 화면보호기만들기, 원클릭EXE, 워터마크, 파일속성, Screensaver, ScreensaverMaker, scr파일, 듀얼모니터, OLED번인방지, 전원설정, 배치파일, AhBiYout
```
> 검증 기준: 총 **16개** 태그(20개 이하), 공백 포함 **149자**(200글자 이내), 한글·영문 혼합

---
---

# [HTML 편집 모드]

아래 HTML 코드를 그대로 복사하여 구글 블로그(Blogger) 글쓰기 화면 좌측 상단의 **[HTML 보기(HTML view)]**에 붙여넣으세요.

```html
<!-- Windows 화면 보호기 설정 관리자 v1.4.24 구글 블로그 HTML 원고 -->
<!-- 1. 제목 (블로그 제목 입력란에 복사하여 입력하세요)
[Windows 10/11] 원클릭 EXE 화면 보호기 앱 내 빌드·즉시 적용 & 시계 5종 스튜디오 무료 배포 (v1.4.24)
-->

<div style="font-family: 'Pretendard', 'Noto Sans KR', 'Segoe UI', sans-serif; color: #1e293b; line-height: 1.75; max-width: 820px; margin: 0 auto; font-size: 15.5px;">

  <!-- 1. 제목 배너 -->
  <div style="background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%); color: #ffffff; padding: 28px 24px; border-radius: 14px; margin-bottom: 28px; box-shadow: 0 10px 25px rgba(15, 23, 42, 0.15);">
    <div style="font-size: 12px; font-weight: 700; letter-spacing: 0.08em; color: #93c5fd; margin-bottom: 8px; text-transform: uppercase;">WINDOWS 10 / 11 UTILITIES &bull; v1.4.24 RELEASE</div>
    <h2 style="margin: 0 0 10px 0; font-size: 22px; font-weight: 800; line-height: 1.35; color: #ffffff;">Windows 화면 보호기 설정 관리자 &amp; .scr/.exe 스튜디오 v1.4.24</h2>
    <p style="margin: 0; font-size: 14px; color: #cbd5e1;">레트로 플립 3D 넘기기 옵션 · 스튜디오 목록 빌드·제거 · 내PC지킴이 프리셋 · 원클릭 EXE</p>
  </div>

  <!-- 2. 본문 -->
  <h3 style="font-size: 19px; font-weight: 800; color: #0f172a; border-left: 4px solid #2563eb; padding-left: 12px; margin: 28px 0 14px 0;">본문 (소개 및 추천 대상)</h3>
  <p style="margin: 0 0 14px 0;">안녕하세요! <strong>AhBiYout</strong>입니다.</p>
  <p style="margin: 0 0 14px 0;">회사나 학교, 연구실 등 여러 대의 Windows PC를 관리할 때 <strong>보안 규정 준수(자리 비움 시 화면 보호기 작동 및 비밀번호 잠금)</strong>는 기본입니다. 하지만 Windows 11에서는 화면 보호기 메뉴를 찾기도 어렵고, 설정을 켜두더라도 <strong>디스플레이 끄기 전원 타이머 충돌, 그룹 정책(GPO) 제한, 절전 방해 프로그램</strong> 때문에 화면 보호기가 작동하지 않는 경우가 빈번합니다.</p>
  <p style="margin: 0 0 18px 0;">이번 <strong>Windows 화면 보호기 설정 관리자 v1.4.24</strong>에서는 <strong><code>ScreensaverCore.dll</code> 자동 빌드·멀티파일 설치 및 런타임 연동</strong>, <strong>심층 점검을 통한 제어판 미리보기(`/p`)·백엔드 보호 강화</strong>, <strong>레트로 플립 카드 3D 넘기기 애니메이션 체크 옵션</strong>, <strong>스튜디오 <code>.scr</code> 원클릭 목록 빌드·영속 등록·제거 및 기본 <code>.scr</code> 보호</strong>, <strong>내PC지킴이 원클릭 프리셋</strong> 및 <strong>진단 후 원클릭 오류 수정</strong>을 완료해 더욱 안정적으로 제공합니다.</p>

  <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px 20px; margin-bottom: 26px;">
    <div style="font-weight: 700; color: #1e3a8a; margin-bottom: 10px; font-size: 15px;">💡 이런 분들께 적극 추천합니다</div>
    <ul style="margin: 0; padding-left: 20px; color: #334155;">
      <li style="margin-bottom: 6px;">별도 수동 복사 없이 <strong>앱 안에서 원클릭 EXE 빌드 및 화면 보호기 자동 적용</strong>을 한 번에 끝내고 싶은 분</li>
      <li style="margin-bottom: 6px;">3D 플립 카드·아날로그·캘린더 등 <strong>세련된 시계·날짜 및 이미지 로고 화면 보호기</strong>를 직접 만들어 쓰고 싶은 분</li>
      <li style="margin-bottom: 6px;">화면 보호기를 설정했는데도 <strong>작동하지 않아 원인을 진단하고 즉시 교정</strong>하고 싶은 분</li>
      <li style="margin-bottom: 0;">듀얼·트리플 모니터 환경에서 <strong>보조 모니터 OLED 번인 방지</strong>와 맞춤 실행이 필요한 분</li>
    </ul>
  </div>

  <!-- 3. 업데이트 -->
  <h3 style="font-size: 19px; font-weight: 800; color: #0f172a; border-left: 4px solid #2563eb; padding-left: 12px; margin: 28px 0 14px 0;">업데이트 (v1.4.24 핵심 개선)</h3>

  <div style="border: 1px solid #a7f3d0; background-color: #ecfdf5; border-radius: 10px; padding: 16px 18px; margin-bottom: 14px;">
    <div style="font-weight: 700; color: #047857; font-size: 15.5px; margin-bottom: 6px;">🛡️ 네이티브 DLL 멀티파일 패키징, 심층 안정화, 레트로 플립 3D 옵션 &amp; 내PC지킴이 프리셋</div>
    <ul style="margin: 0; padding-left: 18px; color: #1e293b; font-size: 14.5px;">
      <li><strong><code>ScreensaverCore.dll</code> 자동 빌드·패키징 &amp; 런타임 연동 (v1.4.24)</strong>: <code>build.bat</code> 및 GitHub Actions에서 <code>ScreensaverCore.dll</code>을 자동 컴파일해 Inno Setup 설치 폴더(<code>{app}</code>)에 필수 포함하고, Win32 <code>LoadLibraryW</code>/<code>GetProcAddress</code> 로드 검증 및 <code>{app}</code> DLL 경로 직접 호출을 연동했습니다.</li>
      <li><strong>심층 점검 안정화 &amp; 제어판 미리보기·백엔드 보호 강화 (v1.4.23)</strong>: Rust 레지스트리 키 정확 일치 검증·백엔드 기본 Windows <code>.scr</code> 삭제 방지 가드 및 <code>System32</code> 정리, 스튜디오 <code>ESC</code>/배경 클릭 창 크기(<code>600&times;800</code>) 일관 복원, 정규화 중복 파일명 검사, C# <code>CultureInfo.InvariantCulture</code>·<code>/p &lt;HWND&gt;</code> 5종 시계 비례 축소 미리보기·GDI+/Matrix 경계 가드 및 상태 병렬 동기화를 적용했습니다.</li>
      <li><strong>레트로 플립 3D 애니메이션 옵션 &amp; 스튜디오 고도화 (v1.4.19 ~ v1.4.22)</strong>: <code>flip_card</code> 테마에 <strong>3D 카드 넘기기 애니메이션</strong> 체크 옵션을 추가해 미리보기·HTML5·네이티브 C# <code>.scr</code>/<code>.exe</code>에서 모두 동일하게 동작하며, 카드별 개별 출력명·중복 금지·스튜디오 닫기 시 창 크기(<code>600&times;800</code>) 복원 및 기본 Windows 시스템 <code>.scr</code> 삭제 보호 가드를 적용했습니다.</li>
      <li><strong>스튜디오 목록 빌드·제거 &amp; <code>.bat</code> 실행 안정화 (v1.4.18)</strong>: 스튜디오 <code>[현재 화면 보호기 목록에 추가]</code> 클릭 시 <code>%LOCALAPPDATA%\AhBiYout\Screensavers\</code>에 실제 <code>.scr</code>을 즉시 빌드·영속 등록(관리자 권한 시 <code>System32</code> 동시 복사)하며, 칩 제거(<code>×</code>), 스튜디오 경로 우선 미리보기, 빈 화면(<code>scrnsave.scr</code>) 상태 조회 교정 및 <code>CP_ACP</code>(CP949)/<code>REM</code> 기반 <code>.bat</code> 오류 수정을 적용했습니다.</li>
      <li><strong>내PC지킴이 프리셋 &amp; 설치·배포 안정화 (v1.4.7 ~ v1.4.17)</strong>: 3차원 텍스트(<code>ssText3d.scr</code>)·10분 대기·로그온 화면 표시·모니터 끄기 0분을 원클릭 적용하는 <strong>내PC지킴이</strong> 프리셋을 추가하고, Inno Setup <code>InitializeSetup</code> <code>{app}</code> 참조 오류 수정, Tauri v2.13 정렬, Windows 아이콘 리소스 재생성(<code>RC2176</code> 해결), GitHub Releases 자동 발행·ASCII 인스톨러 자산 검증을 적용했습니다.</li>
      <li><strong>앱 전용 제작·적용 단일화</strong>: 외부 <code>.zip</code> 패키지 및 <code>C# Source</code>·<code>Guide</code> 탭 없이 Windows 데스크톱 앱 내부에서만 직접 빌드·적용하도록 단순화했습니다.</li>
      <li><strong>출력 파일명 실시간 연동</strong>: 스튜디오에서 출력 파일명을 수정하면 EXE 파일 속성(자세히)의 <strong>파일 설명 / 제목(<code>AssemblyTitle</code>)</strong>이 즉시 자동 동기화되어 컴파일됩니다.</li>
      <li><strong>원클릭 EXE 자동 설치·적용</strong>: <code>*_OneClick.exe</code> 실행 시 <code>%LOCALAPPDATA%\AhBiYout\Screensavers\*.scr</code> 설치 및 <code>SystemParametersInfoW</code> 즉시 활성화</li>
      <li><strong>우측 하단 워터마크 &amp; 공식 PE 메타데이터 (Pro 예정)</strong>: 공식 블로그 워터마크(<code>https://ahbiyoutvibe.blogspot.com/</code>, <code>45%</code>)와 파일 속성(자세히)의 <strong>게시자 / 회사(<code>AhBiYout</code>)</strong>·<strong>저작권(<code>AhBiYout</code>)</strong> 메타데이터는 고정 잠금되며 편집 기능은 추후 Pro 버전 지원 예정</li>
    </ul>
  </div>

  <div style="border: 1px solid #dbeafe; background-color: #eff6ff; border-radius: 10px; padding: 16px 18px; margin-bottom: 14px;">
    <div style="font-weight: 700; color: #1d4ed8; font-size: 15.5px; margin-bottom: 6px;">🕒 화면 보호기(.scr) 스튜디오 — 시계 &amp; 날짜 5종 + 이미지 로고</div>
    <ul style="margin: 0; padding-left: 18px; color: #1e293b; font-size: 14.5px;">
      <li><strong>5대 시계 디자인 테마</strong>: 레트로 플립 카드, 아날로그 다이얼(스윕 초침), 원형 프로그레스 링, 캘린더 에디토리얼, 미니멀 모던</li>
      <li><strong>날짜 4종 &amp; 이미지 로고 쇼케이스</strong>: 4가지 날짜 포맷, 듀얼 컬러·크기 조절 및 Base64 이미지 내장(<code>Float / Bounce / Pulse</code>) 지원</li>
    </ul>
  </div>

  <div style="border: 1px solid #e2e8f0; background-color: #ffffff; border-radius: 10px; padding: 16px 18px; margin-bottom: 26px;">
    <div style="font-weight: 700; color: #0f172a; font-size: 15.5px; margin-bottom: 6px;">⚡ 미작동 진단·전원 연동 &amp; 원클릭 프리셋 4종 + 3-탭 컴팩트 UI</div>
    <ul style="margin: 0; padding-left: 18px; color: #334155; font-size: 14.5px;">
      <li><strong>전원 타이머 충돌 자동 교정 &amp; 진단 오류 일괄 수정</strong>, 그룹 정책(GPO) 점검 및 해제 시도(<code>HKCU</code>/<code>HKLM</code>), <code>powercfg /requests</code> 절전 방해 감시 및 해결 안내 지원</li>
      <li><strong>보안 업무 / OLED 번인 방지 / 발표·시연 모드 / 내PC지킴이</strong> 프리셋 및 <code>System32</code> / <code>SysWOW64</code> <code>.scr</code> 자동 스캔</li>
    </ul>
  </div>

  <!-- 4. 앱 그림 -->
  <h3 style="font-size: 19px; font-weight: 800; color: #0f172a; border-left: 4px solid #2563eb; padding-left: 12px; margin: 28px 0 14px 0;">앱 그림 (화면 미리보기)</h3>
  <p style="margin: 0 0 12px 0; font-size: 14px; color: #475569;">※ 실제 스크린샷 이미지를 아래 안내 카드 위치에 업로드하거나, 아래 인터랙티브 구조도를 참고해 화면 구성을 확인할 수 있습니다.</p>

  <div style="background: #0f172a; color: #e2e8f0; border-radius: 12px; padding: 18px; margin-bottom: 26px; border: 1px solid #334155;">
    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #1e293b; padding-bottom: 10px; margin-bottom: 14px; font-size: 13px;">
      <strong style="color: #ffffff;">🖥️ 화면 보호기 설정 관리자 v1.4.24 (600px Compact UI)</strong>
      <span style="color: #60a5fa; font-weight: 600;">[✨ .scr 제작] &bull; [v1.4.24] &bull; [KO/EN]</span>
    </div>
    <div style="background: #1e293b; border-radius: 8px; padding: 10px 14px; font-size: 12.5px; margin-bottom: 12px; color: #93c5fd;">
      현재 Windows 설정: <strong>켜짐</strong> &nbsp;|&nbsp; 종류: <strong>Mystify.scr</strong> &nbsp;|&nbsp; 대기: <strong>5분</strong> &nbsp;|&nbsp; 암호 잠금: <strong>사용</strong>
    </div>
    <div style="display: flex; gap: 6px; margin-bottom: 12px; font-size: 12.5px; font-weight: 700; text-align: center;">
      <div style="flex: 1; background: #2563eb; color: #ffffff; padding: 7px; border-radius: 6px;">설정 &amp; 프리셋</div>
      <div style="flex: 1; background: #1e293b; color: #94a3b8; padding: 7px; border-radius: 6px;">진단 &amp; 전원</div>
      <div style="flex: 1; background: #1e293b; color: #94a3b8; padding: 7px; border-radius: 6px;">배치 스크립트</div>
    </div>
    <div style="background: #020617; border: 1px dashed #334155; border-radius: 8px; padding: 14px; text-align: center; font-size: 13px; color: #94a3b8;">
      [이 영역에 실제 실행 화면 캡처 또는 공식 로고 이미지를 삽입하세요]<br/>
      <span style="font-size: 12px; color: #64748b;">앱 내 원클릭 EXE 빌드·적용 · 출력 파일명/속성 연동 · 시계 5종 스튜디오</span>
    </div>
  </div>

  <!-- 5. 다운로드 -->
  <h3 style="font-size: 19px; font-weight: 800; color: #0f172a; border-left: 4px solid #2563eb; padding-left: 12px; margin: 28px 0 14px 0;">다운로드</h3>
  <div style="background: linear-gradient(135deg, #eff6ff 0%, #f0fdf4 100%); border: 1px solid #bfdbfe; border-radius: 12px; padding: 20px; margin-bottom: 26px;">
    <p style="margin: 0 0 10px 0;"><strong>공식 인스톨러:</strong> <code>ScreensaverSetup_Installer_v1.4.24.exe</code> (Inno Setup 개별 파일 설치, 무료 프리웨어)</p>
    <p style="margin: 0 0 14px 0; font-size: 14px; color: #334155;">• 기존 설치 감지 시 삭제/덮어쓰기 안내 · 무인 설치(<code>/VERYSILENT /SUPPRESSMSGBOXES /NORESTART</code>) 지원<br/>• 설치 단계에서 Windows 방화벽 규칙(<code>화면보호기설정</code> / <code>화면보호기설정 v1.4.24</code>) 사전 조용히 자동 등록</p>
    <a href="https://github.com/AhBiYout-all/screensavergenerator/releases/latest" target="_blank" rel="noopener noreferrer" style="display: inline-block; background-color: #2563eb; color: #ffffff; text-decoration: none; font-weight: 700; padding: 11px 22px; border-radius: 8px; font-size: 14.5px;">⬇️ GitHub Releases 최신 버전 다운로드</a>
  </div>

  <!-- 6. 버전정보 -->
  <h3 style="font-size: 19px; font-weight: 800; color: #0f172a; border-left: 4px solid #2563eb; padding-left: 12px; margin: 28px 0 14px 0;">버전정보</h3>
  <table style="width: 100%; border-collapse: collapse; margin-bottom: 26px; font-size: 14.5px;">
    <tbody>
      <tr style="background-color: #f8fafc;">
        <th style="text-align: left; padding: 10px 14px; border: 1px solid #e2e8f0; width: 32%; color: #0f172a;">제품 버전 / 파일 버전</th>
        <td style="padding: 10px 14px; border: 1px solid #e2e8f0;"><strong>v1.4.24</strong> (File Version: 1.4.24.0)</td>
      </tr>
      <tr>
        <th style="text-align: left; padding: 10px 14px; border: 1px solid #e2e8f0; color: #0f172a;">릴리스 날짜</th>
        <td style="padding: 10px 14px; border: 1px solid #e2e8f0;">2026-12-14</td>
      </tr>
      <tr style="background-color: #f8fafc;">
        <th style="text-align: left; padding: 10px 14px; border: 1px solid #e2e8f0; color: #0f172a;">버전 관리 체계</th>
        <td style="padding: 10px 14px; border: 1px solid #e2e8f0;">Semantic Versioning 3단계 (MAJOR.MINOR.PATCH)</td>
      </tr>
      <tr>
        <th style="text-align: left; padding: 10px 14px; border: 1px solid #e2e8f0; color: #0f172a;">네이티브 코어 엔진</th>
        <td style="padding: 10px 14px; border: 1px solid #e2e8f0;">ScreensaverCore.dll (v1.2.0, 0.08ms Win32 C-ABI) + GitHub Releases 자동 업데이트 알림</td>
      </tr>
    </tbody>
  </table>

  <!-- 7. 시스템 요구 사항 -->
  <h3 style="font-size: 19px; font-weight: 800; color: #0f172a; border-left: 4px solid #2563eb; padding-left: 12px; margin: 28px 0 14px 0;">시스템 요구 사항</h3>
  <ul style="margin: 0 0 26px 0; padding-left: 20px; color: #334155;">
    <li><strong>운영체제</strong>: Microsoft Windows 10 (64-bit) / Windows 11 (64-bit)</li>
    <li><strong>웹뷰 런타임</strong>: Microsoft Edge WebView2 Runtime (Windows 10/11 기본 탑재)</li>
    <li><strong>직접 .exe / .scr 빌드</strong>: Windows 기본 내장 <code>.NET Framework 4.0+ (csc.exe)</code> 자동 활용 (별도 SDK 불필요)</li>
    <li><strong>저장 공간 / 권한</strong>: 여유 공간 20MB 이하 · 일반 사용자 권한 실행 가능</li>
  </ul>

  <!-- 8. 제작자 및 공식 채널 안내 -->
  <h3 style="font-size: 19px; font-weight: 800; color: #0f172a; border-left: 4px solid #2563eb; padding-left: 12px; margin: 28px 0 14px 0;">제작자 및 공식 채널 안내</h3>
  <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px 20px; margin-bottom: 26px; font-size: 14.5px;">
    <p style="margin: 0 0 6px 0;"><strong>개발자 / 저작권</strong>: AhBiYout (Copyright &copy; 2026 AhBiYout All rights reserved.)</p>
    <p style="margin: 0 0 6px 0;"><strong>GitHub 저장소</strong>: <a href="https://github.com/AhBiYout-all" target="_blank" rel="noopener noreferrer" style="color: #2563eb;">https://github.com/AhBiYout-all</a> (<a href="https://github.com/AhBiYout-all/screensavergenerator" target="_blank" rel="noopener noreferrer" style="color: #2563eb;">screensavergenerator</a>)</p>
    <p style="margin: 0 0 6px 0;"><strong>공식 구글 블로그</strong>: <a href="https://ahbiyoutvibe.blogspot.com/" target="_blank" rel="noopener noreferrer" style="color: #2563eb;">https://ahbiyoutvibe.blogspot.com/</a></p>
    <p style="margin: 0 0 6px 0;"><strong>소속회사</strong>: (주)청운정보시스템 (<a href="https://www.cisnet.co.kr" target="_blank" rel="noopener noreferrer" style="color: #2563eb;">https://www.cisnet.co.kr</a>)</p>
  </div>

  <!-- 9. 전체 업데이트 (기능 개선 중심) -->
  <h3 style="font-size: 19px; font-weight: 800; color: #0f172a; border-left: 4px solid #2563eb; padding-left: 12px; margin: 28px 0 14px 0;">전체 업데이트 (기능 개선 히스토리)</h3>
  <details open style="border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px 18px; background-color: #ffffff; margin-bottom: 26px;">
    <summary style="font-weight: 700; cursor: pointer; color: #0f172a; margin-bottom: 10px;">전체 버전 기능 개선 이력 보기 (v1.0.0 ~ v1.4.24)</summary>
    <ul style="margin: 8px 0 0 0; padding-left: 18px; color: #334155; font-size: 14px;">
      <li style="margin-bottom: 8px;"><strong>v1.4.24 (2026-12-14)</strong>: <code>ScreensaverCore.dll</code> 자동 빌드(<code>vswhere</code>/<code>--nopause</code>)·Inno Setup 폴더 풀림(<code>{app}</code>) 필수 패키징 및 Win32 <code>LoadLibraryW</code> 로드 검증·<code>{app}</code> 경로 직접 호출 연동 일괄 수정</li>
      <li style="margin-bottom: 8px;"><strong>v1.4.23 (2026-12-14)</strong>: 자아성찰 심층 점검 및 오류 수정 — Rust 레지스트리 키 정확 일치·백엔드 기본 Windows <code>.scr</code> 삭제 차단 가드 및 <code>System32</code> 정리, 스튜디오 <code>ESC</code>/배경 클릭 창 크기(<code>600&times;800</code>) 복원, 정규화 중복 파일명 차단, C# <code>CultureInfo.InvariantCulture</code>·<code>/p &lt;HWND&gt;</code> 5종 시계 축소 미리보기·GDI+/Matrix 가드 및 상태 병렬 동기화</li>
      <li style="margin-bottom: 8px;"><strong>v1.4.22 (2026-12-14)</strong>: 레트로 플립 카드(<code>flip_card</code>) 시계 디자인의 <strong>3D 카드 넘기기 애니메이션</strong> 체크박스 옵션 추가(미리보기·HTML5·네이티브 C# <code>.scr</code>/<code>.exe</code> 전체 연동) 및 파일 속성(자세히) 저작권·게시자 <code>AhBiYout</code> 통일</li>
      <li style="margin-bottom: 8px;"><strong>v1.4.21 (2026-12-13)</strong>: 레트로 플립 카드 시계 테마 3D 카드 넘기기 애니메이션 효과 적용</li>
      <li style="margin-bottom: 8px;"><strong>v1.4.20 (2026-12-13)</strong>: 커스텀 화면 보호기 제거 기능 강화 및 기본 Windows 시스템 <code>.scr</code>(<code>scrnsave.scr</code>, <code>ssText3d.scr</code> 등) 삭제 방지 보호 가드 추가</li>
      <li style="margin-bottom: 8px;"><strong>v1.4.19 (2026-12-13)</strong>: 스튜디오 템플릿 카드별 개별 출력 파일명 유지, 중복 파일명 차단 및 모달 종료 시 Tauri 메인 창 크기(<code>600&times;800</code>) 자동 복원</li>
      <li style="margin-bottom: 8px;"><strong>v1.4.18 (2026-12-13)</strong>: 스튜디오 <code>[현재 화면 보호기 목록에 추가]</code> 원클릭 실제 빌드·영속 등록·칩 제거(<code>×</code>)·미리보기 경로 해결, 관리자 권한 시 <code>System32</code>(<code>Desk.cpl</code>) 동시 복사, 빈 화면(<code>scrnsave.scr</code>) 상태 조회 교정 및 Windows <code>.bat</code> CP949/<code>REM</code> 실행 오류 수정</li>
      <li style="margin-bottom: 8px;"><strong>v1.4.17 (2026-12-08)</strong>: 원클릭 프로필 프리셋 <code>내PC지킴이</code>(3차원 텍스트 <code>ssText3d.scr</code> · 10분 대기 · 로그온 화면 표시 · 모니터 끄기 0분) 추가</li>
      <li style="margin-bottom: 8px;"><strong>v1.4.16 (2026-12-08)</strong>: Inno Setup <code>InitializeSetup</code> 단계에서 미초기화 <code>{app}</code> 상수를 참조해 발생하던 런타임 오류 수정</li>
      <li style="margin-bottom: 8px;"><strong>v1.4.15 (2026-12-08)</strong>: <code>main</code> 푸시 포함 GitHub Releases 자동 발행 조건 확장, 영문 ASCII 인스톨러 자산명(<code>ScreensaverSetup_Installer_v1.4.15.exe</code>) 정규화 및 업로드 자산 검증 추가</li>
      <li style="margin-bottom: 8px;"><strong>v1.4.14 (2026-12-08)</strong>: 손상된 <code>src-tauri/icons/*</code> (<code>icon.ico</code> 등) 바이너리 전면 재생성으로 Windows 리소스 컴파일러 <code>RC2176</code> 빌드 오류 수정</li>
      <li style="margin-bottom: 8px;"><strong>v1.4.13 (2026-12-08)</strong>: Tauri v2 Rust(<code>~2.13.0</code>) 및 NPM 패키지 버전 일괄 통일로 GitHub Actions 빌드 오류 수정</li>
      <li style="margin-bottom: 8px;"><strong>v1.4.12 (2026-12-08)</strong>: 상단 헤더 우측 <code>DLL</code> 버튼 제거로 헤더 UI 간소화</li>
      <li style="margin-bottom: 8px;"><strong>v1.4.11 (2026-12-08)</strong>: 메인 하단 푸터 개발자·저작권 중복 문구 간소화(<code>개발·저작권: AhBiYout</code>)</li>
      <li style="margin-bottom: 8px;"><strong>v1.4.10 (2026-12-08)</strong>: <code>진단 &amp; 전원</code> 탭 진단 후 원클릭 오류 수정 확대(꺼짐 <code>[지금 켜기]</code>, 타이머 충돌 <code>[원클릭 자동 교정]</code>, GPO <code>[정책 해제 시도]</code>, 절전 방해 안내 및 <code>[진단 오류 일괄 수정]</code>) 및 Vite 개발 서버 호스트 차단 수정</li>
      <li style="margin-bottom: 8px;"><strong>v1.4.9 (2026-12-07)</strong>: 앱 UI·모달·웹 메타·배치·빌드 스크립트 전반의 공식 제작자(<code>AhBiYout</code>)·저작권·소속회사(<code>(주)청운정보시스템</code>)·공식 블로그·GitHub 저장소 안내 표기 일원화</li>
      <li style="margin-bottom: 8px;"><strong>v1.4.8 (2026-12-07)</strong>: Tauri v2 NPM/Rust 패키지 마이너 버전 일치 고정(<code>~2.11.1</code>)으로 GitHub Actions 자동 빌드 호환성 확보</li>
      <li style="margin-bottom: 8px;"><strong>v1.4.7 (2026-12-07)</strong>: 숫자 시작 출력명 C# 네임스페이스 오류 수정, 전체화면 미리보기 <code>ESC</code> 전역 종료 보정, 원클릭 EXE 적용 후 상단 상태 바 즉시 동기화, 커스텀 경로 프리셋 복원 및 Rust 백엔드 안정성 강화</li>
      <li style="margin-bottom: 8px;"><strong>v1.4.6 (2026-12-07)</strong>: GitHub 저장소 클린 유지(<code>.gitignore</code> 전면 개편 및 푸시 스크립트 업로드 제외) 및 Windows 전용 인스톨러 CI/CD 릴리스 파이프라인 최적화</li>
      <li style="margin-bottom: 8px;"><strong>v1.4.5 (2026-12-07)</strong>: C# <code>.scr</code>/<code>.exe</code> GDI+ 리소스·<code>MemoryStream</code> 해제, 문자열 이스케이프(<code>escapeCs</code>), <code>(0, 0)</code> 마우스 기준점·<code>SPI_SETSCREENSAVETIMEOUT</code> 동기화 및 공백 <code>.scr</code> 경로 <code>rundll32</code> 따옴표 보호·수동 업데이트 확인 상태 보정</li>
      <li style="margin-bottom: 8px;"><strong>v1.4.4 (2026-12-07)</strong>: 스튜디오에서 외부 <code>.zip</code> 패키지·<code>C# Source</code>·<code>Guide</code> 탭을 제거하고 데스크톱 앱 내부 전용 빌드·적용 워크플로우로 단일화</li>
      <li style="margin-bottom: 8px;"><strong>v1.4.3 (2026-12-07)</strong>: 스튜디오에서 출력 파일명 수정 시 EXE 파일 속성(자세히)의 파일 설명/제목(<code>AssemblyTitle</code>)이 실시간 자동 연동되도록 개선</li>
      <li style="margin-bottom: 8px;"><strong>v1.4.2 (2026-12-06)</strong>: 스튜디오 워터마크(해제·문구·투명도) 및 EXE 파일 속성(자세히) 메타데이터 수정을 읽기 전용으로 잠금 처리(<code>Pro 예정</code> 배지 표시 및 추후 Pro 버전 지원 안내)</li>
      <li style="margin-bottom: 8px;"><strong>v1.4.1 (2026-12-06)</strong>: 기본 워터마크 문구를 공식 구글 블로그 주소(<code>https://ahbiyoutvibe.blogspot.com/</code>)로 변경하고 원클릭 EXE/SCR·Tauri·인스톨러 파일 속성(자세히)에 <code>(주)청운정보시스템</code>·<code>AhBiYout</code>·공식 채널 정보 일괄 동기화</li>
      <li style="margin-bottom: 8px;"><strong>v1.4.0 (2026-12-06)</strong>: 스튜디오 원클릭 EXE 빌드·자동 설치·즉시 적용(<code>*_OneClick.exe</code> / <code>*_OneClick_Exe_Build.bat</code>), 우측 하단 반투명 워터마크 편집, Windows 파일 속성(자세히) PE 메타데이터(<code>AssemblyInfo</code>) 기본값 채움·편집 기능 추가</li>
      <li style="margin-bottom: 8px;"><strong>v1.3.0 (2026-12-06)</strong>: 화면 보호기(<code>.scr</code>) 스튜디오에 시계 &amp; 날짜 전용 5대 디자인 테마(레트로 플립 카드, 아날로그 다이얼, 원형 프로그레스 링, 캘린더 에디토리얼, 미니멀 모던), 날짜 표기 4종, 듀얼 컬러 및 시계 크기 슬라이더 추가</li>
      <li style="margin-bottom: 8px;"><strong>v1.2.0 (2026-12-06)</strong>: 미작동 원인 통합 진단기 및 전원 타이머 충돌 원클릭 자동 교정, 1분 단위 대기 시간 세분화 &amp; <code>powercfg</code> 동기화, 상황별 원클릭 프로필 프리셋(기본 3종 + 사용자 저장) &amp; 시스템 <code>.scr</code> 자동 스캔, 커스텀 이미지 로고 템플릿 &amp; 앱 내 <code>.scr</code> 직접 빌드/웹 전체화면 시연, 600px 3-탭 컴팩트 UI 개편</li>
      <li style="margin-bottom: 8px;"><strong>v1.1.0 (2026-10-09)</strong>: Windows 화면 보호기(<code>.scr</code>) 만들기 스튜디오 신설(5대 60FPS 프리셋, 1-클릭 ZIP 빌드), 다중 모니터(듀얼/트리플) Per-Monitor DPI v2 및 보조 모니터 암전(OLED 번인 방지) 모드 지원, 순수 창작 <code>ScreensaverCore.dll</code> 0.08ms 원자적 갱신 및 실시간 미리보기 테스트 추가, GitHub Releases 실시간 자동 업데이트 팝업 및 Inno Setup 개별파일 인스톨러(방화벽 사전 등록, 무인 설치) 도입</li>
      <li style="margin-bottom: 8px;"><strong>v1.0.9 (2026-09-16)</strong>: 한국어/영어(KO/EN) 원클릭 다국어 전환 기능 및 설정 자동 저장 추가, 공식 채널 외부 링크 기본 브라우저 직접 열기 지원</li>
      <li style="margin-bottom: 8px;"><strong>v1.0.5 (2026-09-16)</strong>: 앱 상단 버전 배지 및 공식 개발자·소속·블로그 메타데이터 연동, Semantic Versioning 3단계 체계 도입</li>
      <li style="margin-bottom: 8px;"><strong>v1.0.4 (2026-07-22)</strong>: 사용자 지정 빌드 포트 입력 지원 및 유니코드(한글/영문) 릴리스 실행 파일 동시 생성</li>
      <li style="margin-bottom: 8px;"><strong>v1.0.3 (2026-04-22)</strong>: 배치 스크립트 순수 UTF-8(BOM 없음) + CRLF + <code>@chcp 65001</code> 한글 완벽 호환 적용</li>
      <li style="margin-bottom: 8px;"><strong>v1.0.2 (2026-04-22)</strong>: Rust 네이티브 저장 다이얼로그 연동으로 사용자 지정 폴더 직접 저장 기능 추가</li>
      <li style="margin-bottom: 8px;"><strong>v1.0.1 (2026-04-22)</strong>: 클릭 한 번으로 Windows 레지스트리 즉시 적용 및 현재 PC 상태 자동 조회 기능 추가</li>
      <li style="margin-bottom: 0;"><strong>v1.0.0 (2026-04-21)</strong>: Windows 화면 보호기 통합 설정 인터페이스 및 실시간 <code>.bat</code> 배치 스크립트 생성·복사 최초 출시</li>
    </ul>
  </details>

  <!-- 10. 추천 태그 (블로그 태그 입력란에 쉼표로 구분하여 입력) -->
  <h3 style="font-size: 19px; font-weight: 800; color: #0f172a; border-left: 4px solid #2563eb; padding-left: 12px; margin: 28px 0 12px 0;">추천 태그</h3>
  <div style="background-color: #f1f5f9; border-radius: 8px; padding: 12px 16px; font-size: 13.5px; color: #334155;">
    Windows11, Windows10, 화면보호기, 화면보호기설정, 화면보호기만들기, 원클릭EXE, 워터마크, 파일속성, Screensaver, ScreensaverMaker, scr파일, 듀얼모니터, OLED번인방지, 전원설정, 배치파일, AhBiYout
  </div>

</div>
```
