use serde::Serialize;
#[cfg(target_os = "windows")]
use std::os::windows::process::CommandExt;
use std::process::Command;

#[derive(Serialize)]
struct ScreensaverSettings {
    is_active: bool,
    screensaver: String,
    screensaver_path: String,
    timeout_minutes: u32,
    is_secure: bool,
}

#[derive(Serialize)]
struct ScannedScreensaver {
    id: String,
    name: String,
    full_path: String,
    source: String,
}

#[derive(Serialize)]
struct SystemDiagnostics {
    gpo_blocked: bool,
    gpo_detail: String,
    display_off_minutes: u32,
    has_timeout_conflict: bool,
    wake_locks: Vec<String>,
    native_dll_available: bool,
    current_timeout_minutes: u32,
    is_active: bool,
}

#[derive(Serialize)]
struct CompileScrResult {
    success: bool,
    file_path: String,
    file_name: String,
    message: String,
}

#[derive(Serialize)]
struct CompileOneClickExeResult {
    success: bool,
    exe_path: String,
    exe_file_name: String,
    installed_scr_path: String,
    installed_scr_name: String,
    applied_to_system: bool,
    message: String,
}

#[cfg(target_os = "windows")]
fn query_desktop_reg(key_path: &str, value: &str) -> Option<String> {
    const CREATE_NO_WINDOW: u32 = 0x08000000;
    let output = Command::new("reg")
        .args(["query", key_path, "/v", value])
        .creation_flags(CREATE_NO_WINDOW)
        .output()
        .ok()?;

    if !output.status.success() {
        return None;
    }

    let stdout = String::from_utf8_lossy(&output.stdout);
    for line in stdout.lines() {
        let parts: Vec<&str> = line.split_whitespace().collect();
        if parts.len() >= 3 && parts[0].eq_ignore_ascii_case(value) {
            return Some(parts[2..].join(" "));
        }
    }
    None
}

#[cfg(target_os = "windows")]
fn resolve_native_dll_path() -> Option<std::path::PathBuf> {
    if let Some(p) = std::env::current_exe()
        .ok()
        .and_then(|exe| exe.parent().map(|dir| dir.join("ScreensaverCore.dll")))
    {
        if p.is_file() {
            return Some(p);
        }
    }
    if let Ok(local_app) = std::env::var("LOCALAPPDATA") {
        let p = std::path::PathBuf::from(local_app)
            .join("Programs")
            .join("화면보호기설정")
            .join("ScreensaverCore.dll");
        if p.is_file() {
            return Some(p);
        }
    }
    if let Ok(pf) = std::env::var("ProgramFiles") {
        let p = std::path::PathBuf::from(pf)
            .join("화면보호기설정")
            .join("ScreensaverCore.dll");
        if p.is_file() {
            return Some(p);
        }
    }
    None
}

#[cfg(target_os = "windows")]
fn verify_native_dll_loadable(path: &std::path::Path) -> bool {
    use std::os::windows::ffi::OsStrExt;

    #[link(name = "kernel32")]
    extern "system" {
        fn LoadLibraryW(lp_lib_file_name: *const u16) -> *mut std::ffi::c_void;
        fn GetProcAddress(
            h_module: *mut std::ffi::c_void,
            lp_proc_name: *const u8,
        ) -> *const std::ffi::c_void;
        fn FreeLibrary(h_lib_module: *mut std::ffi::c_void) -> i32;
    }

    let wide: Vec<u16> = path
        .as_os_str()
        .encode_wide()
        .chain(std::iter::once(0))
        .collect();
    unsafe {
        let handle = LoadLibraryW(wide.as_ptr());
        if handle.is_null() {
            return false;
        }
        let proc = GetProcAddress(handle, b"ApplyScreensaverSettingsNative\0".as_ptr());
        let ok = !proc.is_null();
        FreeLibrary(handle);
        ok
    }
}

#[tauri::command]
fn get_current_settings() -> Result<ScreensaverSettings, String> {
    #[cfg(target_os = "windows")]
    {
        let is_active = query_desktop_reg("HKCU\\Control Panel\\Desktop", "ScreenSaveActive")
            .unwrap_or_else(|| "0".to_string())
            == "1";

        let screensaver_path =
            query_desktop_reg("HKCU\\Control Panel\\Desktop", "SCRNSAVE.EXE").unwrap_or_default();
        let screensaver = if screensaver_path.is_empty() {
            "scrnsave.scr".to_string()
        } else {
            std::path::Path::new(&screensaver_path)
                .file_name()
                .and_then(|n| n.to_str())
                .unwrap_or("scrnsave.scr")
                .to_string()
        };

        let timeout_seconds: u32 =
            query_desktop_reg("HKCU\\Control Panel\\Desktop", "ScreenSaveTimeOut")
                .unwrap_or_else(|| "600".to_string())
                .parse()
                .unwrap_or(600);
        let timeout_minutes = timeout_seconds / 60;

        let is_secure = query_desktop_reg("HKCU\\Control Panel\\Desktop", "ScreenSaverIsSecure")
            .unwrap_or_else(|| "0".to_string())
            == "1";

        Ok(ScreensaverSettings {
            is_active,
            screensaver,
            screensaver_path,
            timeout_minutes,
            is_secure,
        })
    }
    #[cfg(not(target_os = "windows"))]
    {
        Ok(ScreensaverSettings {
            is_active: true,
            screensaver: "Mystify.scr".to_string(),
            screensaver_path: "C:\\Windows\\System32\\Mystify.scr".to_string(),
            timeout_minutes: 10,
            is_secure: false,
        })
    }
}

#[tauri::command]
fn scan_system_screensavers() -> Result<Vec<ScannedScreensaver>, String> {
    #[cfg(target_os = "windows")]
    {
        use std::collections::HashSet;
        use std::fs;

        let sys_root = std::env::var("SystemRoot").unwrap_or_else(|_| "C:\\Windows".to_string());
        let local_app_data = std::env::var("LOCALAPPDATA").unwrap_or_default();
        let studio_dir = format!("{}\\AhBiYout\\Screensavers", local_app_data);
        let dirs = [
            ("studio", studio_dir),
            ("system32", format!("{}\\System32", sys_root)),
            ("syswow64", format!("{}\\SysWOW64", sys_root)),
        ];

        let mut seen = HashSet::new();
        let mut results = Vec::new();

        for (source, dir_path) in dirs {
            if let Ok(entries) = fs::read_dir(&dir_path) {
                for entry in entries.flatten() {
                    let path = entry.path();
                    if path.is_file() {
                        if let Some(ext) = path.extension().and_then(|e| e.to_str()) {
                            if ext.eq_ignore_ascii_case("scr") {
                                if let Some(file_name) = path.file_name().and_then(|n| n.to_str()) {
                                    let lower = file_name.to_lowercase();
                                    if seen.insert(lower) {
                                        let stem = path
                                            .file_stem()
                                            .and_then(|s| s.to_str())
                                            .unwrap_or(file_name)
                                            .to_string();
                                        results.push(ScannedScreensaver {
                                            id: file_name.to_string(),
                                            name: stem,
                                            full_path: path.to_string_lossy().to_string(),
                                            source: source.to_string(),
                                        });
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        results.sort_by(|a, b| a.id.to_lowercase().cmp(&b.id.to_lowercase()));
        Ok(results)
    }
    #[cfg(not(target_os = "windows"))]
    {
        Ok(vec![
            ScannedScreensaver {
                id: "scrnsave.scr".to_string(),
                name: "Blank".to_string(),
                full_path: "C:\\Windows\\System32\\scrnsave.scr".to_string(),
                source: "system32".to_string(),
            },
            ScannedScreensaver {
                id: "ssText3d.scr".to_string(),
                name: "3D Text".to_string(),
                full_path: "C:\\Windows\\System32\\ssText3d.scr".to_string(),
                source: "system32".to_string(),
            },
            ScannedScreensaver {
                id: "Bubbles.scr".to_string(),
                name: "Bubbles".to_string(),
                full_path: "C:\\Windows\\System32\\Bubbles.scr".to_string(),
                source: "system32".to_string(),
            },
            ScannedScreensaver {
                id: "Mystify.scr".to_string(),
                name: "Mystify".to_string(),
                full_path: "C:\\Windows\\System32\\Mystify.scr".to_string(),
                source: "system32".to_string(),
            },
            ScannedScreensaver {
                id: "PhotoScreensaver.scr".to_string(),
                name: "Photos".to_string(),
                full_path: "C:\\Windows\\System32\\PhotoScreensaver.scr".to_string(),
                source: "system32".to_string(),
            },
            ScannedScreensaver {
                id: "Ribbons.scr".to_string(),
                name: "Ribbons".to_string(),
                full_path: "C:\\Windows\\System32\\Ribbons.scr".to_string(),
                source: "system32".to_string(),
            },
        ])
    }
}

#[tauri::command]
fn pick_scr_file() -> Result<Option<String>, String> {
    let path = rfd::FileDialog::new()
        .add_filter("Windows Screensaver (.scr)", &["scr"])
        .pick_file();

    Ok(path.map(|p| p.to_string_lossy().to_string()))
}

#[tauri::command]
fn diagnose_system() -> Result<SystemDiagnostics, String> {
    #[cfg(target_os = "windows")]
    {
        const CREATE_NO_WINDOW: u32 = 0x08000000;

        // 1. GPO Policy Check (HKCU & HKLM)
        let mut gpo_blocked = false;
        let mut gpo_reasons = Vec::new();
        for (hive, label) in [
            (
                "HKCU\\Software\\Policies\\Microsoft\\Windows\\Control Panel\\Desktop",
                "HKCU Policy",
            ),
            (
                "HKLM\\Software\\Policies\\Microsoft\\Windows\\Control Panel\\Desktop",
                "HKLM Policy",
            ),
        ] {
            for val in ["ScreenSaveActive", "SCRNSAVE.EXE", "ScreenSaveTimeOut"] {
                if let Some(v) = query_desktop_reg(hive, val) {
                    gpo_blocked = true;
                    gpo_reasons.push(format!("{}: {}={}", label, val, v));
                }
            }
        }

        // 2. Current screensaver settings
        let is_active = query_desktop_reg("HKCU\\Control Panel\\Desktop", "ScreenSaveActive")
            .unwrap_or_else(|| "0".to_string())
            == "1";
        let timeout_seconds: u32 =
            query_desktop_reg("HKCU\\Control Panel\\Desktop", "ScreenSaveTimeOut")
                .unwrap_or_else(|| "600".to_string())
                .parse()
                .unwrap_or(600);
        let current_timeout_minutes = timeout_seconds / 60;

        // 3. Powercfg display off timeout (AC)
        let mut display_off_minutes: u32 = 15;
        if let Ok(output) = Command::new("powercfg")
            .args(["/query", "SCHEME_CURRENT", "SUB_VIDEO", "VIDEOIDLE"])
            .creation_flags(CREATE_NO_WINDOW)
            .output()
        {
            let text = String::from_utf8_lossy(&output.stdout);
            for line in text.lines() {
                let lower = line.to_lowercase();
                if (lower.contains("current ac power setting index")
                    || lower.contains("현재 ac 전원 설정 인덱스"))
                    && line.contains("0x")
                {
                    if let Some(hex_part) = line.split("0x").nth(1) {
                        let clean_hex: String = hex_part
                            .trim()
                            .chars()
                            .take_while(|c| c.is_ascii_hexdigit())
                            .collect();
                        if !clean_hex.is_empty() {
                            if let Ok(secs) = u32::from_str_radix(&clean_hex, 16) {
                                display_off_minutes = secs / 60;
                                break;
                            }
                        }
                    }
                }
            }
        }

        let has_timeout_conflict = is_active
            && display_off_minutes > 0
            && current_timeout_minutes > 0
            && display_off_minutes <= current_timeout_minutes;

        // 4. Powercfg wake locks
        let mut wake_locks = Vec::new();
        if let Ok(output) = Command::new("powercfg")
            .args(["/requests"])
            .creation_flags(CREATE_NO_WINDOW)
            .output()
        {
            let text = String::from_utf8_lossy(&output.stdout);
            let mut current_section = String::new();
            for raw_line in text.lines() {
                let line = raw_line.trim();
                if line.is_empty() {
                    continue;
                }
                if line.ends_with(':')
                    && (line.starts_with("DISPLAY")
                        || line.starts_with("SYSTEM")
                        || line.starts_with("AWAYMODE")
                        || line.starts_with("EXECUTION"))
                {
                    current_section = line.trim_end_matches(':').to_string();
                    continue;
                }
                let lower = line.to_lowercase();
                if lower == "none." || line == "없음." {
                    continue;
                }
                if !current_section.is_empty()
                    && (current_section == "DISPLAY" || current_section == "SYSTEM")
                {
                    wake_locks.push(format!("[{}] {}", current_section, line));
                }
            }
        }

        // 5. Native DLL Check
        let native_dll_available = resolve_native_dll_path()
            .map(|p| verify_native_dll_loadable(&p))
            .unwrap_or(false);

        Ok(SystemDiagnostics {
            gpo_blocked,
            gpo_detail: gpo_reasons.join(", "),
            display_off_minutes,
            has_timeout_conflict,
            wake_locks,
            native_dll_available,
            current_timeout_minutes,
            is_active,
        })
    }
    #[cfg(not(target_os = "windows"))]
    {
        Ok(SystemDiagnostics {
            gpo_blocked: false,
            gpo_detail: String::new(),
            display_off_minutes: 15,
            has_timeout_conflict: false,
            wake_locks: Vec::new(),
            native_dll_available: true,
            current_timeout_minutes: 10,
            is_active: true,
        })
    }
}

#[tauri::command]
fn set_display_off_timeout(minutes: u32) -> Result<String, String> {
    #[cfg(target_os = "windows")]
    {
        const CREATE_NO_WINDOW: u32 = 0x08000000;
        let clamped = std::cmp::min(minutes, 480);
        let output = Command::new("powercfg")
            .args(["/change", "monitor-timeout-ac", &clamped.to_string()])
            .creation_flags(CREATE_NO_WINDOW)
            .output()
            .map_err(|e| format!("powercfg 실행 실패: {}", e))?;

        if output.status.success() {
            Ok(format!("디스플레이 끄기 시간이 {}분으로 설정되었습니다.", clamped))
        } else {
            let err = String::from_utf8_lossy(&output.stderr);
            Err(format!("전원 설정 변경 실패: {}", err.trim()))
        }
    }
    #[cfg(not(target_os = "windows"))]
    {
        let _ = minutes;
        Err("Windows PC에서만 실제 전원 설정을 변경할 수 있습니다.".to_string())
    }
}

#[tauri::command]
fn clear_gpo_policy() -> Result<String, String> {
    #[cfg(target_os = "windows")]
    {
        const CREATE_NO_WINDOW: u32 = 0x08000000;
        let hkcu_key = "HKCU\\Software\\Policies\\Microsoft\\Windows\\Control Panel\\Desktop";
        let hklm_key = "HKLM\\Software\\Policies\\Microsoft\\Windows\\Control Panel\\Desktop";
        let values = ["ScreenSaveActive", "SCRNSAVE.EXE", "ScreenSaveTimeOut"];

        let mut removed_hkcu = 0usize;
        for val in values {
            if query_desktop_reg(hkcu_key, val).is_some() {
                let out = Command::new("reg")
                    .args(["delete", hkcu_key, "/v", val, "/f"])
                    .creation_flags(CREATE_NO_WINDOW)
                    .output();
                if let Ok(o) = out {
                    if o.status.success() {
                        removed_hkcu += 1;
                    }
                }
            }
        }

        let mut hklm_remaining = Vec::new();
        for val in values {
            if query_desktop_reg(hklm_key, val).is_some() {
                hklm_remaining.push(val);
            }
        }

        if !hklm_remaining.is_empty() {
            // Attempt UAC-elevated cleanup for HKLM policy keys
            let elevated = Command::new("powershell")
                .args([
                    "-NoProfile",
                    "-ExecutionPolicy",
                    "Bypass",
                    "-Command",
                    "Start-Process -FilePath 'cmd.exe' -ArgumentList '/c reg delete \"HKLM\\Software\\Policies\\Microsoft\\Windows\\Control Panel\\Desktop\" /v ScreenSaveActive /f & reg delete \"HKLM\\Software\\Policies\\Microsoft\\Windows\\Control Panel\\Desktop\" /v SCRNSAVE.EXE /f & reg delete \"HKLM\\Software\\Policies\\Microsoft\\Windows\\Control Panel\\Desktop\" /v ScreenSaveTimeOut /f' -Verb RunAs -WindowStyle Hidden -Wait",
                ])
                .creation_flags(CREATE_NO_WINDOW)
                .output();

            let still_blocked = values.iter().any(|val| query_desktop_reg(hklm_key, val).is_some());
            if still_blocked {
                return Err(format!(
                    "HKLM 시스템 그룹 정책({}) 해제를 위해 관리자 권한 승인이 필요합니다. 관리자 권한 CMD 또는 gpedit.msc에서 정책을 해제해 주세요.",
                    hklm_remaining.join(", ")
                ));
            }
            let _ = elevated;
            return Ok("HKCU 및 HKLM 그룹 정책(GPO) 제한이 해제되었습니다.".to_string());
        }

        if removed_hkcu > 0 {
            Ok(format!("사용자 그룹 정책(HKCU GPO) {}개 제한 항목을 해제했습니다.", removed_hkcu))
        } else {
            Ok("현재 차단된 그룹 정책(GPO) 항목이 없습니다.".to_string())
        }
    }
    #[cfg(not(target_os = "windows"))]
    {
        Err("Windows PC에서만 실제 그룹 정책(GPO)을 수정할 수 있습니다.".to_string())
    }
}

#[tauri::command]
fn compile_scr_direct(cs_source: String, output_name: String) -> Result<CompileScrResult, String> {
    #[cfg(target_os = "windows")]
    {
        use std::env;
        use std::fs;
        use std::path::Path;

        const CREATE_NO_WINDOW: u32 = 0x08000000;

        let safe_name: String = output_name
            .chars()
            .filter(|c| c.is_ascii_alphanumeric() || *c == '_')
            .collect();
        let safe_name = if safe_name.is_empty() {
            "MyScreensaver".to_string()
        } else {
            safe_name
        };

        let win_dir = env::var("windir").unwrap_or_else(|_| "C:\\Windows".to_string());
        let candidates = [
            format!("{}\\Microsoft.NET\\Framework64\\v4.0.30319\\csc.exe", win_dir),
            format!("{}\\Microsoft.NET\\Framework\\v4.0.30319\\csc.exe", win_dir),
        ];

        let csc_path = candidates
            .iter()
            .find(|p| Path::new(p).exists())
            .ok_or_else(|| "Windows 내장 C# 컴파일러(csc.exe)를 찾을 수 없습니다. .NET Framework 4.x가 필요합니다.".to_string())?;

        let dest_path = rfd::FileDialog::new()
            .add_filter("Windows Screensaver (.scr)", &["scr"])
            .set_file_name(&format!("{}.scr", safe_name))
            .save_file()
            .ok_or_else(|| "빌드가 취소되었습니다.".to_string())?;

        let mut temp_cs = env::temp_dir();
        temp_cs.push(format!("{}_build.cs", safe_name));

        let mut bom_bytes = vec![0xEF, 0xBB, 0xBF];
        bom_bytes.extend_from_slice(cs_source.as_bytes());
        fs::write(&temp_cs, &bom_bytes)
            .map_err(|e| format!("임시 소스 파일 생성 실패: {}", e))?;

        let out_arg = format!("/out:{}", dest_path.to_string_lossy());
        let output = Command::new(csc_path)
            .args([
                "/utf8output",
                "/target:winexe",
                "/optimize+",
                "/platform:anycpu",
                &out_arg,
                "/reference:System.Windows.Forms.dll,System.Drawing.dll",
                &temp_cs.to_string_lossy(),
            ])
            .creation_flags(CREATE_NO_WINDOW)
            .output();

        let _ = fs::remove_file(&temp_cs);

        match output {
            Ok(out) if out.status.success() => {
                let file_name = dest_path
                    .file_name()
                    .and_then(|n| n.to_str())
                    .unwrap_or("MyScreensaver.scr")
                    .to_string();
                Ok(CompileScrResult {
                    success: true,
                    file_path: dest_path.to_string_lossy().to_string(),
                    file_name,
                    message: "네이티브 .scr 컴파일이 완료되었습니다.".to_string(),
                })
            }
            Ok(out) => {
                let stderr = String::from_utf8_lossy(&out.stderr);
                let stdout = String::from_utf8_lossy(&out.stdout);
                Err(format!("컴파일 오류: {} {}", stderr.trim(), stdout.trim()))
            }
            Err(e) => Err(format!("csc.exe 실행 실패: {}", e)),
        }
    }
    #[cfg(not(target_os = "windows"))]
    {
        let _ = (cs_source, output_name);
        Err("네이티브 .scr 직접 컴파일은 Windows 데스크톱 앱 전용 기능입니다.".to_string())
    }
}

#[tauri::command]
fn compile_one_click_exe(
    cs_source: String,
    output_name: String,
) -> Result<CompileOneClickExeResult, String> {
    #[cfg(target_os = "windows")]
    {
        use std::env;
        use std::fs;
        use std::path::Path;

        const CREATE_NO_WINDOW: u32 = 0x08000000;

        let safe_name: String = output_name
            .chars()
            .filter(|c| c.is_ascii_alphanumeric() || *c == '_')
            .collect();
        let safe_name = if safe_name.is_empty() {
            "MyScreensaver".to_string()
        } else {
            safe_name
        };

        let win_dir = env::var("windir").unwrap_or_else(|_| "C:\\Windows".to_string());
        let candidates = [
            format!("{}\\Microsoft.NET\\Framework64\\v4.0.30319\\csc.exe", win_dir),
            format!("{}\\Microsoft.NET\\Framework\\v4.0.30319\\csc.exe", win_dir),
        ];

        let csc_path = candidates
            .iter()
            .find(|p| Path::new(p).exists())
            .ok_or_else(|| "Windows 내장 C# 컴파일러(csc.exe)를 찾을 수 없습니다. .NET Framework 4.x가 필요합니다.".to_string())?;

        let dest_exe = rfd::FileDialog::new()
            .add_filter("Windows One-Click Package (.exe)", &["exe"])
            .set_file_name(&format!("{}_OneClick.exe", safe_name))
            .save_file()
            .ok_or_else(|| "원클릭 EXE 빌드가 취소되었습니다.".to_string())?;

        let mut temp_cs = env::temp_dir();
        temp_cs.push(format!("{}_oneclick_build.cs", safe_name));

        let mut bom_bytes = vec![0xEF, 0xBB, 0xBF];
        bom_bytes.extend_from_slice(cs_source.as_bytes());
        fs::write(&temp_cs, &bom_bytes)
            .map_err(|e| format!("임시 소스 파일 생성 실패: {}", e))?;

        let out_arg = format!("/out:{}", dest_exe.to_string_lossy());
        let compile_output = Command::new(csc_path)
            .args([
                "/utf8output",
                "/target:winexe",
                "/optimize+",
                "/platform:anycpu",
                &out_arg,
                "/reference:System.Windows.Forms.dll,System.Drawing.dll",
                &temp_cs.to_string_lossy(),
            ])
            .creation_flags(CREATE_NO_WINDOW)
            .output();

        let _ = fs::remove_file(&temp_cs);

        match compile_output {
            Ok(out) if out.status.success() => {
                let apply_output = Command::new(&dest_exe)
                    .arg("/apply-silent")
                    .creation_flags(CREATE_NO_WINDOW)
                    .output()
                    .map_err(|e| format!("원클릭 EXE 자동 적용 실행 실패: {}", e))?;

                if !apply_output.status.success() {
                    return Err("EXE 빌드는 완료되었으나 화면 보호기 자동 적용에 실패했습니다.".to_string());
                }

                let local_app_data = env::var("LOCALAPPDATA").unwrap_or_default();
                let installed_scr_name = format!("{}.scr", safe_name);
                let installed_scr_path = format!(
                    "{}\\AhBiYout\\Screensavers\\{}",
                    local_app_data, installed_scr_name
                );
                let exe_file_name = dest_exe
                    .file_name()
                    .and_then(|n| n.to_str())
                    .unwrap_or("MyScreensaver_OneClick.exe")
                    .to_string();

                Ok(CompileOneClickExeResult {
                    success: true,
                    exe_path: dest_exe.to_string_lossy().to_string(),
                    exe_file_name,
                    installed_scr_path,
                    installed_scr_name,
                    applied_to_system: true,
                    message: "원클릭 EXE 빌드 및 시스템 화면 보호기 적용이 완료되었습니다.".to_string(),
                })
            }
            Ok(out) => {
                let stderr = String::from_utf8_lossy(&out.stderr);
                let stdout = String::from_utf8_lossy(&out.stdout);
                Err(format!("EXE 컴파일 오류: {} {}", stderr.trim(), stdout.trim()))
            }
            Err(e) => Err(format!("csc.exe 실행 실패: {}", e)),
        }
    }
    #[cfg(not(target_os = "windows"))]
    {
        let _ = (cs_source, output_name);
        Err("네이티브 원클릭 EXE 빌드 및 적용은 Windows 데스크톱 앱 전용 기능입니다.".to_string())
    }
}

#[cfg(target_os = "windows")]
fn encode_bat_bytes_for_windows(script: &str) -> Vec<u8> {
    let normalized = script.replace("\r\n", "\n");
    let filtered_lines: Vec<&str> = normalized
        .lines()
        .filter(|line| line.trim().to_ascii_lowercase() != "chcp 65001 >nul")
        .collect();
    let acp_candidate = filtered_lines.join("\r\n") + "\r\n";

    #[link(name = "kernel32")]
    extern "system" {
        fn MultiByteToWideChar(
            code_page: u32,
            dw_flags: u32,
            lp_multi_byte_str: *const u8,
            cb_multi_byte: i32,
            lp_wide_char_str: *mut u16,
            cch_wide_char: i32,
        ) -> i32;
        fn WideCharToMultiByte(
            code_page: u32,
            dw_flags: u32,
            lp_wide_char_str: *const u16,
            cch_wide_char: i32,
            lp_multi_byte_str: *mut u8,
            cb_multi_byte: i32,
            lp_default_char: *const u8,
            lp_used_default_char: *mut i32,
        ) -> i32;
    }

    const CP_UTF8: u32 = 65001;
    const CP_ACP: u32 = 0;

    unsafe {
        let utf8_bytes = acp_candidate.as_bytes();
        if utf8_bytes.is_empty() {
            return Vec::new();
        }
        let wlen = MultiByteToWideChar(
            CP_UTF8,
            0,
            utf8_bytes.as_ptr(),
            utf8_bytes.len() as i32,
            std::ptr::null_mut(),
            0,
        );
        if wlen <= 0 {
            return normalized.replace("\n", "\r\n").into_bytes();
        }
        let mut wide = vec![0u16; wlen as usize];
        MultiByteToWideChar(
            CP_UTF8,
            0,
            utf8_bytes.as_ptr(),
            utf8_bytes.len() as i32,
            wide.as_mut_ptr(),
            wlen,
        );

        let mut used_default: i32 = 0;
        let alen = WideCharToMultiByte(
            CP_ACP,
            0,
            wide.as_ptr(),
            wlen,
            std::ptr::null_mut(),
            0,
            std::ptr::null(),
            &mut used_default,
        );
        if alen <= 0 || used_default != 0 {
            return normalized.replace("\n", "\r\n").into_bytes();
        }
        let mut acp = vec![0u8; alen as usize];
        WideCharToMultiByte(
            CP_ACP,
            0,
            wide.as_ptr(),
            wlen,
            acp.as_mut_ptr(),
            alen,
            std::ptr::null(),
            std::ptr::null_mut(),
        );
        acp
    }
}

#[tauri::command]
fn install_studio_scr_to_manager(
    cs_source: String,
    output_name: String,
) -> Result<CompileScrResult, String> {
    #[cfg(target_os = "windows")]
    {
        use std::env;
        use std::fs;
        use std::path::Path;

        const CREATE_NO_WINDOW: u32 = 0x08000000;

        let safe_name: String = output_name
            .chars()
            .filter(|c| c.is_ascii_alphanumeric() || *c == '_')
            .collect();
        let safe_name = if safe_name.is_empty() {
            "MyScreensaver".to_string()
        } else {
            safe_name
        };

        let win_dir = env::var("windir").unwrap_or_else(|_| "C:\\Windows".to_string());
        let candidates = [
            format!("{}\\Microsoft.NET\\Framework64\\v4.0.30319\\csc.exe", win_dir),
            format!("{}\\Microsoft.NET\\Framework\\v4.0.30319\\csc.exe", win_dir),
        ];

        let csc_path = candidates
            .iter()
            .find(|p| Path::new(p).exists())
            .ok_or_else(|| "Windows 내장 C# 컴파일러(csc.exe)를 찾을 수 없습니다. .NET Framework 4.x가 필요합니다.".to_string())?;

        let local_app_data = env::var("LOCALAPPDATA").unwrap_or_default();
        let studio_dir = format!("{}\\AhBiYout\\Screensavers", local_app_data);
        fs::create_dir_all(&studio_dir)
            .map_err(|e| format!("스튜디오 저장 폴더 생성 실패: {}", e))?;

        let file_name = format!("{}.scr", safe_name);
        let dest_path = Path::new(&studio_dir).join(&file_name);

        let mut temp_cs = env::temp_dir();
        temp_cs.push(format!("{}_manager_build.cs", safe_name));

        let mut bom_bytes = vec![0xEF, 0xBB, 0xBF];
        bom_bytes.extend_from_slice(cs_source.as_bytes());
        fs::write(&temp_cs, &bom_bytes)
            .map_err(|e| format!("임시 소스 파일 생성 실패: {}", e))?;

        let out_arg = format!("/out:{}", dest_path.to_string_lossy());
        let output = Command::new(csc_path)
            .args([
                "/utf8output",
                "/target:winexe",
                "/optimize+",
                "/platform:anycpu",
                &out_arg,
                "/reference:System.Windows.Forms.dll,System.Drawing.dll",
                &temp_cs.to_string_lossy(),
            ])
            .creation_flags(CREATE_NO_WINDOW)
            .output();

        let _ = fs::remove_file(&temp_cs);

        match output {
            Ok(out) if out.status.success() => {
                // Best-effort copy to System32 so Windows Desk.cpl lists it when running elevated
                let sys32_dest = Path::new(&win_dir).join("System32").join(&file_name);
                let _ = fs::copy(&dest_path, &sys32_dest);

                Ok(CompileScrResult {
                    success: true,
                    file_path: dest_path.to_string_lossy().to_string(),
                    file_name,
                    message: "화면 보호기 빌드 및 목록 등록이 완료되었습니다.".to_string(),
                })
            }
            Ok(out) => {
                let stderr = String::from_utf8_lossy(&out.stderr);
                let stdout = String::from_utf8_lossy(&out.stdout);
                Err(format!("컴파일 오류: {} {}", stderr.trim(), stdout.trim()))
            }
            Err(e) => Err(format!("csc.exe 실행 실패: {}", e)),
        }
    }
    #[cfg(not(target_os = "windows"))]
    {
        let _ = (cs_source, output_name);
        Err("네이티브 .scr 목록 자동 빌드는 Windows 데스크톱 앱 전용 기능입니다.".to_string())
    }
}

#[tauri::command]
fn remove_studio_scr_file(target_path: String) -> Result<bool, String> {
    #[cfg(target_os = "windows")]
    {
        use std::env;
        use std::fs;
        use std::path::Path;

        const BUILTIN_SCR: &[&str] = &[
            "scrnsave.scr",
            "sstext3d.scr",
            "bubbles.scr",
            "mystify.scr",
            "ribbons.scr",
            "photoscreensaver.scr",
            "aurora.scr",
        ];

        let file_name = Path::new(&target_path)
            .file_name()
            .and_then(|n| n.to_str())
            .unwrap_or_default();

        if file_name.is_empty() || !file_name.to_ascii_lowercase().ends_with(".scr") {
            return Ok(false);
        }

        let lower_name = file_name.to_ascii_lowercase();
        if BUILTIN_SCR.contains(&lower_name.as_str()) {
            return Err("기본 Windows 화면 보호기는 제거할 수 없습니다.".to_string());
        }

        let mut removed_from_studio = false;
        let target_lower = target_path.to_ascii_lowercase();
        let mut is_studio_target = false;

        let local_app_data = env::var("LOCALAPPDATA").unwrap_or_default();
        if !local_app_data.is_empty() {
            let studio_dir = Path::new(&local_app_data).join("AhBiYout").join("Screensavers");
            let studio_prefix = studio_dir.to_string_lossy().to_ascii_lowercase();
            if !studio_prefix.is_empty() && target_lower.starts_with(&studio_prefix) {
                is_studio_target = true;
            }
            let candidate = studio_dir.join(file_name);
            if candidate.exists() && candidate.is_file() {
                fs::remove_file(&candidate)
                    .map_err(|e| format!("스튜디오 .scr 삭제 실패: {}", e))?;
                removed_from_studio = true;
            }
        }

        let mut removed_from_sys32 = false;
        if removed_from_studio || is_studio_target {
            let win_dir = env::var("windir").unwrap_or_else(|_| "C:\\Windows".to_string());
            let sys32_candidate = Path::new(&win_dir).join("System32").join(file_name);
            if sys32_candidate.exists() && sys32_candidate.is_file() {
                if fs::remove_file(&sys32_candidate).is_ok() {
                    removed_from_sys32 = true;
                }
            }
        }

        Ok(removed_from_studio || removed_from_sys32)
    }
    #[cfg(not(target_os = "windows"))]
    {
        let _ = target_path;
        Ok(false)
    }
}

#[tauri::command]
fn apply_settings(script: String) -> Result<String, String> {
    #[cfg(target_os = "windows")]
    {
        use std::env;
        use std::fs;

        let mut temp_path = env::temp_dir();
        temp_path.push("apply_screensaver.bat");

        let resolved_script = if let Some(dll_path) = resolve_native_dll_path() {
            script.replace("%~dp0ScreensaverCore.dll", &dll_path.to_string_lossy())
        } else {
            script
        };
        let content = encode_bat_bytes_for_windows(&resolved_script);

        if let Err(e) = fs::write(&temp_path, &content) {
            return Err(format!("Failed to write script: {}", e));
        }

        const CREATE_NO_WINDOW: u32 = 0x08000000;

        let temp_path_str = temp_path.to_string_lossy().to_string();
        let output = Command::new("cmd")
            .args(["/C", "call", &temp_path_str, "TAURI_AUTO_APPLY"])
            .creation_flags(CREATE_NO_WINDOW)
            .stdin(std::process::Stdio::null())
            .output();

        let _ = fs::remove_file(&temp_path);

        match output {
            Ok(out) => {
                if out.status.success() {
                    Ok("Settings applied successfully".to_string())
                } else {
                    let stdout_str = String::from_utf8_lossy(&out.stdout);
                    let stderr_str = String::from_utf8_lossy(&out.stderr);

                    let mut specific_error = String::new();
                    for line in stderr_str.lines().chain(stdout_str.lines()) {
                        if line.contains("ERROR:") {
                            specific_error = line.trim().to_string();
                            break;
                        }
                    }

                    if !specific_error.is_empty() {
                        Err(specific_error)
                    } else if !stderr_str.trim().is_empty() {
                        Err(stderr_str.trim().to_string())
                    } else {
                        Err(format!("Script exited with status: {}", out.status))
                    }
                }
            }
            Err(e) => Err(format!("Failed to execute script: {}", e)),
        }
    }
    #[cfg(not(target_os = "windows"))]
    {
        let _ = script;
        Err("화면 보호기 직접 적용은 Windows PC에서만 지원됩니다. .bat 파일을 다운로드하여 Windows PC에서 실행하세요.".to_string())
    }
}

#[tauri::command]
fn save_bat_with_dialog(_app_handle: tauri::AppHandle, content: String) -> Result<String, String> {
    use std::fs;

    let now = chrono::Local::now();
    let filename = format!("Apply_Screensaver_{}.bat", now.format("%Y%m%d_%H%M%S"));

    let path = rfd::FileDialog::new()
        .add_filter("Batch File", &["bat"])
        .set_file_name(&filename)
        .save_file();

    if let Some(path) = path {
        #[cfg(target_os = "windows")]
        let data = encode_bat_bytes_for_windows(&content);
        #[cfg(not(target_os = "windows"))]
        let data = content.replace("\r\n", "\n").replace("\n", "\r\n").into_bytes();

        fs::write(&path, &data).map_err(|e| format!("파일 저장 실패: {}", e))?;
        Ok(format!("파일이 성공적으로 저장되었습니다: {:?}", path))
    } else {
        Err("저장이 취소되었습니다.".to_string())
    }
}

#[derive(Serialize)]
struct DllEngineInfo {
    dll_name: String,
    version: String,
    is_available: bool,
    architecture: String,
    exported_functions: Vec<String>,
    features: Vec<String>,
}

#[tauri::command]
fn get_dll_engine_info() -> Result<DllEngineInfo, String> {
    #[cfg(target_os = "windows")]
    let is_available = resolve_native_dll_path()
        .map(|p| verify_native_dll_loadable(&p))
        .unwrap_or(false);
    #[cfg(not(target_os = "windows"))]
    let is_available = true;

    Ok(DllEngineInfo {
        dll_name: "ScreensaverCore.dll".to_string(),
        version: "1.2.0".to_string(),
        is_available,
        architecture: "Windows x64 / x86 C-ABI Native".to_string(),
        exported_functions: vec![
            "GetScreensaverSettingsNative".to_string(),
            "ApplyScreensaverSettingsNative".to_string(),
            "TriggerScreensaverPreview".to_string(),
            "BroadcastScreensaverSettingChange".to_string(),
            "DiagnoseScreensaverBlockers".to_string(),
            "ApplyScreensaverSettingsRundll32".to_string(),
            "TriggerPreviewRundll32".to_string(),
        ],
        features: vec![
            "Direct Win32 Registry atomic I/O (<0.1ms)".to_string(),
            "SystemParametersInfoW SPI_SETSCREENSAVEACTIVE instant sync".to_string(),
            "SystemParametersInfoW SPI_SETSCREENSAVETIMEOUT instant sync".to_string(),
            "Zero temporary file execution".to_string(),
            "100% stack-safe rundll32 entry points".to_string(),
            "DLL Hijacking protection (SetDefaultDllDirectories)".to_string(),
        ],
    })
}

#[tauri::command]
fn preview_screensaver(screensaver: String) -> Result<String, String> {
    #[cfg(target_os = "windows")]
    {
        let sys_root = std::env::var("SystemRoot").unwrap_or_else(|_| "C:\\Windows".to_string());
        let local_app_data = std::env::var("LOCALAPPDATA").unwrap_or_default();
        let app_scr_dir = format!("{}\\AhBiYout\\Screensavers", local_app_data);

        let base_name = std::path::Path::new(&screensaver)
            .file_name()
            .and_then(|n| n.to_str())
            .unwrap_or(&screensaver)
            .to_string();

        let scr_path = if (screensaver.contains('\\') || screensaver.contains('/'))
            && std::path::Path::new(&screensaver).exists()
        {
            screensaver
        } else {
            let app_dir_scr = format!("{}\\{}", app_scr_dir, base_name);
            let sys32 = format!("{}\\System32\\{}", sys_root, base_name);
            let syswow = format!("{}\\SysWOW64\\{}", sys_root, base_name);
            if std::path::Path::new(&app_dir_scr).exists() {
                app_dir_scr
            } else if std::path::Path::new(&sys32).exists() {
                sys32
            } else if std::path::Path::new(&syswow).exists() {
                syswow
            } else {
                screensaver
            }
        };

        if !std::path::Path::new(&scr_path).exists() {
            return Err(format!(
                "화면 보호기 파일을 찾을 수 없습니다: {} (스튜디오에서 빌드하거나 .scr 파일 경로를 확인해 주세요)",
                scr_path
            ));
        }

        let output = Command::new(&scr_path).arg("/s").spawn();

        match output {
            Ok(_) => Ok(format!("화면 보호기 실시간 테스트가 실행되었습니다: {}", scr_path)),
            Err(e) => Err(format!("화면 보호기 실행 실패: {}", e)),
        }
    }
    #[cfg(not(target_os = "windows"))]
    {
        let _ = screensaver;
        Err("화면 보호기 실시간 테스트는 Windows PC에서만 지원됩니다.".to_string())
    }
}

#[tauri::command]
fn open_url(url: String) -> Result<String, String> {
    if !url.starts_with("https://") && !url.starts_with("http://") {
        return Err("허용되지 않은 URL 형식입니다.".to_string());
    }

    #[cfg(target_os = "windows")]
    {
        const CREATE_NO_WINDOW: u32 = 0x08000000;

        let res = Command::new("cmd")
            .args(["/C", "start", "", &url])
            .creation_flags(CREATE_NO_WINDOW)
            .spawn();

        match res {
            Ok(_) => Ok("URL 열기 성공".to_string()),
            Err(e) => {
                Command::new("explorer.exe")
                    .arg(&url)
                    .spawn()
                    .map_err(|e2| format!("웹사이트 열기 실패: {} / {}", e, e2))?;
                Ok("URL 열기 성공 (explorer)".to_string())
            }
        }
    }
    #[cfg(target_os = "macos")]
    {
        Command::new("open")
            .arg(&url)
            .spawn()
            .map_err(|e| format!("URL 열기 실패: {}", e))?;
        Ok("URL 열기 성공 (macOS)".to_string())
    }
    #[cfg(target_os = "linux")]
    {
        Command::new("xdg-open")
            .arg(&url)
            .spawn()
            .map_err(|e| format!("URL 열기 실패: {}", e))?;
        Ok("URL 열기 성공 (Linux)".to_string())
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![
            apply_settings,
            get_current_settings,
            save_bat_with_dialog,
            open_url,
            preview_screensaver,
            get_dll_engine_info,
            scan_system_screensavers,
            pick_scr_file,
            diagnose_system,
            set_display_off_timeout,
            clear_gpo_policy,
            compile_scr_direct,
            compile_one_click_exe,
            install_studio_scr_to_manager,
            remove_studio_scr_file
        ])
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
