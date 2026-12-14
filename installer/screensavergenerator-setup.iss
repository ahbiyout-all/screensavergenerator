; ========================================================
; AhBiYout Windows 화면 보호기 설정 관리자 - Inno Setup 6 스크립트
; ========================================================
; 개발자     : AhBiYout (AhBiYout-all)
; 저작권     : AhBiYout
; GitHub 저장소: https://github.com/AhBiYout-all
; 공식 블로그 : https://ahbiyoutvibe.blogspot.com/
; 소속       : https://www.cisnet.co.kr
; 소속회사   : (주)청운정보시스템
; ========================================================

#define MyAppName "화면보호기설정"
#define MyAppEnglishName "Screensaver Setup Manager"
#define MyAppVersion "1.4.23"
#define MyAppPublisher "AhBiYout"
#define MyAppPublisherURL "https://www.cisnet.co.kr"
#define MyAppSupportURL "https://ahbiyoutvibe.blogspot.com/"
#define MyAppUpdatesURL "https://github.com/AhBiYout-all/screensavergenerator/releases"
#define MyAppExeName "화면보호기설정.exe"
#define MyAppAppId "kr.co.cisnet.screensavergenerator"

[Setup]
; 기본 식별자 및 앱 정보
AppId={#MyAppAppId}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppVerName={#MyAppName} v{#MyAppVersion}
AppPublisher={#MyAppPublisher}
AppPublisherURL={#MyAppPublisherURL}
AppSupportURL={#MyAppSupportURL}
AppUpdatesURL={#MyAppUpdatesURL}

; EXE 파일 속성(자세히) 메타데이터
VersionInfoVersion={#MyAppVersion}.0
VersionInfoTextVersion={#MyAppVersion}
VersionInfoCompany=AhBiYout
VersionInfoDescription=Windows 화면 보호기 설정 관리자 (개발자: AhBiYout | 블로그: https://ahbiyoutvibe.blogspot.com/ | GitHub: https://github.com/AhBiYout-all)
VersionInfoProductName={#MyAppName}
VersionInfoProductVersion={#MyAppVersion}
VersionInfoCopyright=AhBiYout

; 설치 대상 디렉토리 (표준 프로그램 폴더 개별 풀림 Multi-File 설치)
DefaultDirName={autopf}\{#MyAppName}
DefaultGroupName={#MyAppName}
DisableProgramGroupPage=yes

; 설치 산출물 설정 (인스톨러 파일만 생성)
OutputDir=..\release
OutputBaseFilename=화면보호기설정_Installer_v{#MyAppVersion}
SetupIconFile=..\src-tauri\icons\icon.ico
UninstallDisplayIcon={app}\{#MyAppExeName}
Compression=lzma2/ultra64
SolidCompression=yes

; 권한 및 UI 테마
PrivilegesRequired=lowest
PrivilegesRequiredOverridesAllowed=dialog
WizardStyle=modern
ShowLanguageDialog=auto

; 무인 설치 옵션 최적화 (/SILENT /VERYSILENT 지원)
AlwaysShowDirOnReadyPage=no
DisableDirPage=auto
DisableWelcomePage=no

[Languages]
Name: "korean"; MessagesFile: "compiler:Languages\Korean.isl"
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"; Flags: checkedonce
Name: "quicklaunchicon"; Description: "빠른 실행 아이콘 생성"; GroupDescription: "{cm:AdditionalIcons}"; Flags: unchecked

[Files]
; -----------------------------------------------------------------------------
; 폴더 풀림(Unpacked Multi-File) 개별 파일 설치 구현
; 불필요한 문서(.md, docs/) 및 단독 포터블 압축 파일 추가 금지!
; 오직 실행 파일, 네이티브 DLL, 핵심 리소스만 개별 압축 해제 배치
; -----------------------------------------------------------------------------
Source: "..\src-tauri\target\release\{#MyAppExeName}"; DestDir: "{app}"; Flags: ignoreversion restartreplace uninsrestartdelete
Source: "..\src-tauri\bin\ScreensaverCore.dll"; DestDir: "{app}"; Flags: ignoreversion skipifsourcedoesntexist restartreplace
Source: "..\native\ScreensaverCore.dll"; DestDir: "{app}"; Flags: ignoreversion skipifsourcedoesntexist restartreplace
Source: "..\src-tauri\icons\icon.ico"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{group}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"
Name: "{group}\{cm:UninstallProgram,{#MyAppName}}"; Filename: "{uninstallexe}"
Name: "{autodesktop}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"; Tasks: desktopicon

[Registry]
; 앱 실행 경로 및 버전 정보 등록
Root: HKA; Subkey: "Software\{#MyAppPublisher}\{#MyAppName}"; ValueType: string; ValueName: "InstallPath"; ValueData: "{app}"; Flags: uninsdeletekey
Root: HKA; Subkey: "Software\{#MyAppPublisher}\{#MyAppName}"; ValueType: string; ValueName: "Version"; ValueData: "{#MyAppVersion}"; Flags: uninsdeletekey
Root: HKA; Subkey: "Software\{#MyAppPublisher}\{#MyAppName}"; ValueType: string; ValueName: "Publisher"; ValueData: "{#MyAppPublisher}"; Flags: uninsdeletekey
Root: HKA; Subkey: "Software\{#MyAppPublisher}\{#MyAppName}"; ValueType: string; ValueName: "GitHubRepo"; ValueData: "https://github.com/AhBiYout-all/screensavergenerator"; Flags: uninsdeletekey

[Run]
; -----------------------------------------------------------------------------
; [배포/설치 단계] 방화벽 규칙 사전에 조용히 등록 (Quiet Firewall Registration)
; 1. 기본 이름 등록: '화면보호기설정'
; 2. 버전 정보가 붙은 상태의 앱 이름 등록: '화면보호기설정 v{#MyAppVersion}'
; -----------------------------------------------------------------------------
; 방화벽 규칙 1: 기본 이름 (Inbound & Outbound)
Filename: "{sys}\netsh.exe"; Parameters: "advfirewall firewall add rule name=""{#MyAppName}"" dir=in action=allow program=""{app}\{#MyAppExeName}"" enable=yes"; Flags: runhidden
Filename: "{sys}\netsh.exe"; Parameters: "advfirewall firewall add rule name=""{#MyAppName}"" dir=out action=allow program=""{app}\{#MyAppExeName}"" enable=yes"; Flags: runhidden

; 방화벽 규칙 2: 버전 정보가 붙은 앱 이름 (Inbound & Outbound)
Filename: "{sys}\netsh.exe"; Parameters: "advfirewall firewall add rule name=""{#MyAppName} v{#MyAppVersion}"" dir=in action=allow program=""{app}\{#MyAppExeName}"" enable=yes"; Flags: runhidden
Filename: "{sys}\netsh.exe"; Parameters: "advfirewall firewall add rule name=""{#MyAppName} v{#MyAppVersion}"" dir=out action=allow program=""{app}\{#MyAppExeName}"" enable=yes"; Flags: runhidden

; 설치 완료 후 실행 옵션
Filename: "{app}\{#MyAppExeName}"; Description: "{cm:LaunchProgram,{#StringChange(MyAppName, '&', '&&')}}"; Flags: nowait postinstall skipifsilent

[UninstallRun]
; -----------------------------------------------------------------------------
; 언인스톨 단계: 사전에 등록했던 방화벽 규칙을 조용히 제거
; -----------------------------------------------------------------------------
Filename: "{sys}\netsh.exe"; Parameters: "advfirewall firewall delete rule name=""{#MyAppName}"""; Flags: runhidden
Filename: "{sys}\netsh.exe"; Parameters: "advfirewall firewall delete rule name=""{#MyAppName} v{#MyAppVersion}"""; Flags: runhidden

[Code]
// =============================================================================
// Pascal Script: 기존 앱 인스톨 감지 시 사용자 질의 및 무인 설치(Silent) 처리
// =============================================================================

function GetUninstallString(): String;
var
  sUninstPath: String;
  sAppKey: String;
begin
  Result := '';
  sAppKey := 'Software\Microsoft\Windows\CurrentVersion\Uninstall\{#MyAppAppId}_is1';

  // HKLM 및 HKCU 양쪽 레지스트리에서 이전 설치본 언인스톨 문자열 검색
  if RegQueryStringValue(HKLM, sAppKey, 'UninstallString', sUninstPath) then
  begin
    Result := sUninstPath;
    Exit;
  end;

  if RegQueryStringValue(HKCU, sAppKey, 'UninstallString', sUninstPath) then
  begin
    Result := sUninstPath;
    Exit;
  end;

  Result := '';
end;

function GetPreviousInstallPath(): String;
var
  sInstallPath: String;
  sRegSubkey: String;
begin
  Result := '';
  sRegSubkey := 'Software\{#MyAppPublisher}\{#MyAppName}';

  if RegQueryStringValue(HKCU, sRegSubkey, 'InstallPath', sInstallPath) and (sInstallPath <> '') then
  begin
    Result := sInstallPath;
    Exit;
  end;

  if RegQueryStringValue(HKLM, sRegSubkey, 'InstallPath', sInstallPath) and (sInstallPath <> '') then
  begin
    Result := sInstallPath;
    Exit;
  end;

  // Legacy publisher key fallback
  sRegSubkey := 'Software\(주)청운정보시스템 (AhBiYout)\{#MyAppName}';
  if RegQueryStringValue(HKCU, sRegSubkey, 'InstallPath', sInstallPath) and (sInstallPath <> '') then
  begin
    Result := sInstallPath;
    Exit;
  end;

  if RegQueryStringValue(HKLM, sRegSubkey, 'InstallPath', sInstallPath) and (sInstallPath <> '') then
  begin
    Result := sInstallPath;
    Exit;
  end;
end;

function IsAppAlreadyInstalled(): Boolean;
var
  sPrevInstallDir: String;
begin
  if GetUninstallString() <> '' then
  begin
    Result := True;
    Exit;
  end;

  sPrevInstallDir := GetPreviousInstallPath();
  if (sPrevInstallDir <> '') and FileExists(AddBackslash(sPrevInstallDir) + '{#MyAppExeName}') then
  begin
    Result := True;
    Exit;
  end;

  // NOTE: InitializeSetup() runs before {app} is initialized, so never expand {app} here.
  Result :=
    FileExists(ExpandConstant('{localappdata}\Programs\{#MyAppName}\{#MyAppExeName}')) or
    FileExists(ExpandConstant('{commonpf}\{#MyAppName}\{#MyAppExeName}'));
end;

function InitializeSetup(): Boolean;
var
  iResultCode: Integer;
  sPrevUninstall: String;
  sPromptMsg: String;
  iUserChoice: Integer;
begin
  Result := True;
  sPrevUninstall := RemoveQuotes(GetUninstallString());

  // 기존 앱이 인스톨 되어 있는 경우
  if IsAppAlreadyInstalled() then
  begin
    // 무인 설치(/SILENT, /VERYSILENT)일 때는 팝업창 없이 자동으로 덮어쓰기 진행
    if WizardSilent() then
    begin
      Log('[Silent Setup] Previous installation detected. Proceeding automatically with upgrade.');
      Result := True;
      Exit;
    end;

    // 대화형 일반 설치 시 사용자에게 삭제/덮어쓰기 여부 확인
    sPromptMsg := '컴퓨터에 이미 이전 버전의 [ ' + '{#MyAppName}' + ' ]이(가) 설치되어 있습니다.' + #13#10 + #13#10 +
                  '기존 설치를 안전하게 정리하고 최신 버전(v{#MyAppVersion})으로 새로 설치하시겠습니까?' + #13#10 + #13#10 +
                  '• [예(Y)] : 기존 버전을 제거/정리 후 최신 버전으로 새로 설치 (권장)' + #13#10 +
                  '• [아니오(N)] : 기존 파일에 바로 덮어쓰기 계속' + #13#10 +
                  '• [취소] : 설치 작업 중단';

    iUserChoice := MsgBox(sPromptMsg, mbConfirmation, MB_YESNOCANCEL);

    if iUserChoice = IDYES then
    begin
      // 기존 언인스톨러 조용히 실행 후 계속
      if (sPrevUninstall <> '') and FileExists(sPrevUninstall) then
      begin
        Exec(sPrevUninstall, '/SILENT /NORESTART /SUPPRESSMSGBOXES', '', SW_HIDE, ewWaitUntilTerminated, iResultCode);
      end;
      Result := True;
    end
    else if iUserChoice = IDNO then
    begin
      // 바로 덮어쓰기 계속 진행
      Result := True;
    end
    else
    begin
      // 취소 클릭 시 설치 종료
      Result := False;
      Exit;
    end;
  end;
end;
