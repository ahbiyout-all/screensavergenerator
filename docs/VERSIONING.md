# 소프트웨어 버전 관리 규정 (Semantic Versioning Guide)

> **Copyright © 2026 AhBiYout All rights reserved.**  
> **개발자**: AhBiYout (GitHub: `AhBiYout-all`) | **저작권**: AhBiYout  
> **GitHub 저장소**: [https://github.com/AhBiYout-all](https://github.com/AhBiYout-all) ([screensavergenerator](https://github.com/AhBiYout-all/screensavergenerator))  
> **공식 구글 블로그**: [https://ahbiyoutvibe.blogspot.com/](https://ahbiyoutvibe.blogspot.com/) | **소속회사**: (주)청운정보시스템 ([https://www.cisnet.co.kr](https://www.cisnet.co.kr))

본 프로젝트는 **유의적 버전(Semantic Versioning 2.0.0, MAJOR.MINOR.PATCH)** 표준 명세를 준수하여 코드 변경 규모에 따라 버전을 3단계로 명확히 분리하여 관리합니다.

---

## 1. 버전 체계 (Semantic Versioning 3단계)

버전 번호 형식: `MAJOR.MINOR.PATCH` (예: `1.2.0`)

```text
 v 1 . 2 . 0
   │   │   └── PATCH: 하위 호환 버그 수정, 문서/메타데이터 업데이트, 소규모 최적화
   │   └────── MINOR: 하위 호환되는 신규 기능 추가, UI/UX 개편
   └────────── MAJOR: 기존 버전과 호환되지 않는 중대한 아키텍처/API/구조 변경
```

### 1) MAJOR 버전 (`x.0.0`)
- **적용 기준**:
  - 기존 레지스트리/배치 스크립트 규격과 호환되지 않는 대대적인 브레이킹 체인지(Breaking Changes) 발생 시
  - 프레임워크 또는 백엔드 코어(예: Tauri v2 → v3) 전면 재설계
  - 지원 OS 아키텍처 대규모 변경
- **예시**: `1.2.0` → `2.0.0`

### 2) MINOR 버전 (`1.x.0`)
- **적용 기준**:
  - 기존 동작 및 호환성을 유지하면서 새로운 화면 보호기 제어·진단·스튜디오 기능이 추가될 때
  - 새로운 내보내기 포맷, 프리셋 시스템, 전원 설정 연동 등 유의미한 기능 확장 및 UI 개편
- **예시**: `1.1.0` → `1.2.0`

### 3) PATCH 버전 (`1.2.x`)
- **적용 기준**:
  - 기존 기능의 버그 수정 (한글 인코딩, 파일 다이얼로그 경로 오류, 빌드 스크립트 호환성 등)
  - 소속, 개발자, 블로그 링크 등 메타데이터 및 UI 문구 보강
  - 문서(`docs/` 폴더) 업데이트 및 자동 빌드 스크립트 최적화
- **예시**: `1.2.0` → `1.2.1`

---

## 2. 코드 수정 및 특이점 발생 시 자동 기록·동기화 체크리스트

코드 수정 시 특이점(기능 추가, 버그 수정, 빌드 스크립트 변경, 메타데이터 갱신 등)이 발생하면 **즉시 패치노트에 기록하고** 아래 파일들의 버전 정보를 일괄 동기화해야 합니다:

| 순번 | 대상 파일 | 수정 항목 | 설명 |
|---|---|---|---|
| 1 | `package.json` | `"version": "x.y.z"` | Node.js 프로젝트 기준 버전 (Single Source of Truth) |
| 2 | `src-tauri/tauri.conf.json` | `"version": "x.y.z"` | Tauri 실행 파일 메타데이터 버전 |
| 3 | `src-tauri/Cargo.toml` | `version = "x.y.z"` | Rust 패키지 메타데이터 버전 |
| 4 | `src/version.ts` | `APP_VERSION = 'x.y.z'` | 프론트엔드 UI 및 자동 업데이트 체커 버전 상수 |
| 5 | `installer/screensavergenerator-setup.iss` | `#define MyAppVersion "x.y.z"` | Inno Setup 공식 인스톨러 및 방화벽 버전 매크로 |
| 6 | `scripts/sync-version.js` | 자동 동기화 엔진 | `npm run version:sync` 실행 시 1~5번 파일 자동 일괄 동기화 |
| 7 | `docs/PATCH_NOTES.md` & `docs/PATCHNOTES.md` | `## 📌 vx.y.z (YYYY-MM-DD)` | 변경 사항, 원인 및 해결책 자동 기록 |
| 8 | `docs/README.md`, `docs/GITHUB_README.md`, `docs/MANUAL.md` | 버전 및 변경 내역 안내 | GitHub/프로젝트 안내문 및 사용자 매뉴얼 동기화 |
| 9 | `docs/WorkLog.md` | 작업 로그 갱신 | 개발 작업 내역 및 산출물 파일 기록 |
| 10 | `docs/BLOG_POST.md` | 블로그 게시 원고 동기화 | 공식 구글 블로그 작성 모드 / HTML 편집 모드 원고 및 기능 개선 히스토리 갱신 |

---

## 3. 자동 빌드 및 릴리스 파일 생성 흐름

1. Windows 환경에서 `build.bat` 실행 (또는 `npm run build:exe`)
2. `scripts/sync-version.js`가 `package.json`의 버전을 기준으로 모든 설정 및 Inno Setup 스크립트를 동기화
3. Web 빌드(`npm run build`) 및 바이너리 컴파일 수행
4. Inno Setup 6 컴파일러(`iscc.exe`)가 `installer/screensavergenerator-setup.iss`를 컴파일:
   - `release/화면보호기설정_Installer_v${APP_VERSION}.exe` (공식 폴더 풀림 개별파일 설치 인스톨러 생성)
5. 로컬 GitHub 푸시 스크립트(`push.bat` 등 — `.gitignore`에 의해 원격 저장소 업로드에서는 자동 제외) 실행 시:
   - 비핵심 파일 인덱스 자동 정리, 개인 이메일 차단(`AhBiYout-all@users.noreply.github.com`), Git Commit & Git Tag (`v${APP_VERSION}`) 발행 및 GitHub (`https://github.com/AhBiYout-all/screensavergenerator`) 푸시
   - GitHub Actions (`.github/workflows/release.yml`, Node.js 22 LTS · Windows 전용)가 동작하여 GitHub Release에 공식 Windows 인스톨러 파일(`*_Installer_*.exe`)만 단독 첨부 배포.
