import React, { useState } from 'react';
import {
  Monitor, Download, Copy, Check, Shield, Clock, FileCode2, Upload,
  Trash2, Loader2, Info, AlertTriangle, ExternalLink, Sparkles,
  RefreshCw, Play, Activity, CheckCircle2, ShieldAlert,
  BookmarkPlus, FolderOpen, Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Toggle } from './components/Toggle';
import { LanguageSwitch } from './components/LanguageSwitch';
import { UpdateModal } from './components/UpdateModal';
import { ScrMakerModal } from './components/ScrMakerModal';
import { WebScreensaverPreview } from './components/WebScreensaverPreview';
import { useScreensaver } from './hooks/useScreensaver';
import { useUpdateChecker } from './hooks/useUpdateChecker';
import { Language, TRANSLATIONS, SCREENSAVERS_DATA } from './i18n';
import {
  APP_VERSION,
  BLOG_URL,
  COMPANY_NAME,
  COMPANY_URL,
  COPYRIGHT_TEXT,
  DEVELOPER_NAME,
  GITHUB_OWNER,
  GITHUB_PROFILE_URL,
  GITHUB_REPO,
  GITHUB_REPO_URL,
} from './version';
import { DISPLAY_OFF_OPTIONS, GRANULAR_TIMEOUT_OPTIONS } from './constants/presets';
import { isTauriEnvironment } from './services/platformBridge';

type WorkspaceTab = 'settings' | 'diagnostics' | 'script';

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('settings');
  const [showConfirm, setShowConfirm] = useState(false);
  const [showScrMakerModal, setShowScrMakerModal] = useState(false);
  const [showPresetForm, setShowPresetForm] = useState(false);
  const [newPresetName, setNewPresetName] = useState('');

  const [lang, setLang] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('app_language');
      if (saved === 'ko' || saved === 'en') return saved;
    }
    return 'ko';
  });

  const handleLanguageChange = (newLang: Language) => {
    setLang(newLang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('app_language', newLang);
    }
  };

  const t = TRANSLATIONS[lang];
  const isTauri = isTauriEnvironment();

  const {
    isChecking: isCheckingUpdate,
    hasNewUpdate,
    releaseInfo,
    showUpdateModal,
    checkForUpdates,
    dismissUpdate,
    currentVersion,
    setShowUpdateModal,
  } = useUpdateChecker();

  const {
    isActive,
    setIsActive,
    screensaver,
    setScreensaver,
    customFile,
    setCustomFile,
    customScrPath,
    setCustomScrPath,
    timeoutMinutes,
    setTimeoutMinutes,
    isSecure,
    setIsSecure,
    includePowerSync,
    setIncludePowerSync,
    displayOffMinutes,
    handleDisplayOffChange,
    diagnostics,
    isDiagnosing,
    refreshDiagnostics,
    autoFixTimeoutConflict,
    autoFixGpoPolicy,
    autoFixEnableScreensaver,
    autoFixWakeLocks,
    autoFixAllIssues,
    simGpoBlocked,
    setSimGpoBlocked,
    simWakeLock,
    setSimWakeLock,
    scannedScreensavers,
    extraScreensavers,
    registerCustomScreensaver,
    removeCustomScreensaver,
    isScanningScr,
    refreshScannedScreensavers,
    allPresets,
    applyPreset,
    saveCustomPreset,
    deleteCustomPreset,
    activeWebPreviewScr,
    setActiveWebPreviewScr,
    batchScript,
    copied,
    toastMessage,
    isApplying,
    isFetching,
    systemSettings,
    refreshSystemSettings,
    showToast,
    handleDownload,
    handleCopy,
    handleApply,
    handlePreviewScreensaver,
    handlePickNativeCustomScr,
  } = useScreensaver(lang);

  if (isFetching) {
    return (
      <div className="h-screen w-full bg-neutral-100 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-neutral-500">
          <Loader2 className="w-7 h-7 animate-spin text-blue-600" />
          <p className="text-sm font-medium">{t.loading}</p>
        </div>
      </div>
    );
  }

  // Merge built-in, registered studio/custom, and scanned System32/SysWOW64/AppData
  const getBaseName = (pathOrName: string) => {
    const parts = pathOrName.split(/[\\/]/);
    return (parts[parts.length - 1] || pathOrName).toLowerCase();
  };

  const mergedScreensavers: Array<{ id: string; label: string; group: 'builtin' | 'scanned' | 'custom' }> = [];
  const seenIds = new Set<string>();
  const seenBases = new Set<string>();

  SCREENSAVERS_DATA.filter((s) => s.id !== 'custom').forEach((s) => {
    seenIds.add(s.id.toLowerCase());
    seenBases.add(getBaseName(s.id));
    mergedScreensavers.push({ id: s.id, label: s.name[lang], group: 'builtin' });
  });

  extraScreensavers.forEach((item) => {
    const lower = item.id.toLowerCase();
    const base = getBaseName(item.id);
    if (!seenIds.has(lower) && !seenBases.has(base)) {
      seenIds.add(lower);
      seenBases.add(base);
      mergedScreensavers.push({
        id: item.id,
        label: item.name[lang],
        group: 'custom',
      });
    }
  });

  scannedScreensavers.forEach((item) => {
    const isStudio = item.source === 'studio';
    const targetId = isStudio && item.fullPath ? item.fullPath : item.id;
    const lower = targetId.toLowerCase();
    const base = getBaseName(item.id);
    if (!seenIds.has(lower) && !seenBases.has(base)) {
      seenIds.add(lower);
      seenBases.add(base);
      mergedScreensavers.push({
        id: targetId,
        label: isStudio
          ? `${item.name} (${item.id} · Studio)`
          : `${item.name} (${item.id} · ${item.source})`,
        group: isStudio ? 'custom' : 'scanned',
      });
    }
  });

  const customRegisteredItems = mergedScreensavers.filter((s) => s.group === 'custom');

  const getScreensaverName = (id: string) => {
    const found = mergedScreensavers.find(
      (s) => s.id.toLowerCase() === id.toLowerCase() || getBaseName(s.id) === getBaseName(id),
    );
    if (found) return found.label.split(' (')[0];
    const parts = id.split(/[\\/]/);
    return parts[parts.length - 1] || id;
  };

  const handleRegisterCustomScreensaver = (scrFileOrPath: string, displayName: string) => {
    registerCustomScreensaver(scrFileOrPath, displayName);
  };

  const handleOpenExternalUrl = async (e: React.MouseEvent, url: string) => {
    e.preventDefault();
    if (isTauri) {
      try {
        const { invoke } = await import('@tauri-apps/api/core');
        await invoke('open_url', { url });
        showToast(t.siteOpened);
        return;
      } catch (err) {
        console.error('Tauri open_url error:', err);
      }
    }

    try {
      const win = window.open(url, '_blank', 'noopener,noreferrer');
      if (!win || win.closed || typeof win.closed === 'undefined') {
        await navigator.clipboard.writeText(url);
        showToast(t.popupBlocked);
      } else {
        showToast(t.navigatingSite);
      }
    } catch {
      try {
        await navigator.clipboard.writeText(url);
        showToast(t.linkCopied);
      } catch {
        showToast(url);
      }
    }
  };

  const handleVersionBadgeClick = async () => {
    if (hasNewUpdate && releaseInfo) {
      setShowUpdateModal(true);
    } else {
      showToast(t.checkingUpdates);
      const status = await checkForUpdates(true);
      if (status === 'up_to_date') {
        showToast(`${t.upToDate} (v${APP_VERSION})`);
      } else if (status === 'no_release' || status === 'error') {
        showToast(t.updateCheckFailed);
      }
    }
  };

  const handleSavePresetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPresetName.trim()) return;
    saveCustomPreset(newPresetName);
    setNewPresetName('');
    setShowPresetForm(false);
  };

  const hasDiagnosticAlert = Boolean(
    !isActive ||
      diagnostics?.hasTimeoutConflict ||
      diagnostics?.gpoBlocked ||
      (diagnostics && diagnostics.wakeLocks.length > 0),
  );

  const hasAutoFixableIssue = Boolean(
    !isActive ||
      diagnostics?.hasTimeoutConflict ||
      diagnostics?.gpoBlocked ||
      (diagnostics?.isSimulated && (diagnostics?.wakeLocks.length ?? 0) > 0),
  );

  return (
    <div className="h-screen w-full bg-neutral-100 text-neutral-900 p-4 flex flex-col overflow-hidden max-w-[600px] mx-auto">
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -16, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -16, x: '-50%' }}
            transition={{ duration: 0.16 }}
            className="fixed top-3 left-1/2 z-50 bg-neutral-900 text-white px-3.5 py-2 rounded-lg shadow-lg flex items-center gap-2 text-xs font-medium max-w-[90vw]"
          >
            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="truncate">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Clean Compact 3-Zone Header */}
      <header className="mb-3 shrink-0 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="bg-blue-50 border border-blue-200/80 p-1.5 rounded-lg shrink-0">
            <Monitor className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex items-baseline gap-2 min-w-0">
            <h1 className="text-base font-bold tracking-tight text-neutral-900 whitespace-nowrap">
              {t.title}
            </h1>
            <button
              type="button"
              onClick={handleVersionBadgeClick}
              title={`${t.checkUpdates} (v${APP_VERSION})`}
              className={`text-xs font-mono tabular-nums whitespace-nowrap shrink-0 hover:underline cursor-pointer flex items-center gap-1 ${
                hasNewUpdate ? 'text-amber-600 font-semibold' : 'text-neutral-500 hover:text-blue-600'
              }`}
            >
              {isCheckingUpdate && <RefreshCw className="w-3 h-3 animate-spin" />}
              <span>v{APP_VERSION}</span>
              {hasNewUpdate && <span>· Update</span>}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowScrMakerModal(true)}
            title={t.scrMakerTitle}
            className="text-xs bg-blue-600 hover:bg-blue-700 text-white font-semibold px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{lang === 'ko' ? '.scr 제작' : 'Studio'}</span>
          </button>

          <LanguageSwitch currentLanguage={lang} onLanguageChange={handleLanguageChange} />
        </div>
      </header>

      {/* Current Windows Status Bar (Clean Unboxed Metadata) */}
      {systemSettings && (
        <div className="bg-white border border-neutral-200 rounded-xl px-3.5 py-2.5 mb-2.5 shrink-0">
          <div className="flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 text-neutral-700 min-w-0 truncate tabular-nums">
              <Info className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span className="font-semibold text-neutral-900 shrink-0">{t.currentSettings}:</span>
              <span className="truncate">
                {systemSettings.is_active ? t.on : t.off}
                <span className="mx-1.5 text-neutral-300">·</span>
                {getScreensaverName(systemSettings.screensaver)}
                <span className="mx-1.5 text-neutral-300">·</span>
                {systemSettings.timeout_minutes === 0
                  ? t.immediate
                  : `${systemSettings.timeout_minutes}${t.minutes}`}
                <span className="mx-1.5 text-neutral-300">·</span>
                {systemSettings.is_secure ? t.used : t.notUsed}
              </span>
            </div>
          </div>

          {hasDiagnosticAlert && (
            <div className="mt-2 pt-2 border-t border-neutral-100 flex items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-1.5 text-amber-700 font-medium min-w-0 truncate">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span className="truncate">
                  {diagnostics?.gpoBlocked
                    ? t.gpoPolicyLabel
                    : diagnostics?.hasTimeoutConflict
                      ? t.diagConflictWarning
                      : `${t.wakeLocksLabel} (${diagnostics?.wakeLocks.length})`}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('diagnostics')}
                className="text-blue-600 hover:underline font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                {lang === 'ko' ? '진단 보기 →' : 'Inspect →'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Segmented 3-Tab Navigation */}
      <div
        className="grid grid-cols-3 gap-1 p-1 bg-neutral-200/80 rounded-xl mb-2.5 shrink-0"
        role="tablist"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'settings'}
          onClick={() => setActiveTab('settings')}
          className={`py-1.5 px-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeTab === 'settings'
              ? 'bg-white text-neutral-900 shadow-sm'
              : 'text-neutral-600 hover:text-neutral-900'
          }`}
        >
          <Monitor className="w-3.5 h-3.5 shrink-0" />
          <span>{t.tabSettings}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'diagnostics'}
          onClick={() => setActiveTab('diagnostics')}
          className={`py-1.5 px-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeTab === 'diagnostics'
              ? 'bg-white text-neutral-900 shadow-sm'
              : 'text-neutral-600 hover:text-neutral-900'
          }`}
        >
          <Activity
            className={`w-3.5 h-3.5 shrink-0 ${hasDiagnosticAlert ? 'text-amber-600' : ''}`}
          />
          <span>{t.tabDiagnostics}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'script'}
          onClick={() => setActiveTab('script')}
          className={`py-1.5 px-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeTab === 'script'
              ? 'bg-white text-neutral-900 shadow-sm'
              : 'text-neutral-600 hover:text-neutral-900'
          }`}
        >
          <FileCode2 className="w-3.5 h-3.5 shrink-0" />
          <span>{t.tabScript}</span>
        </button>
      </div>

      {/* Main Tabbed Content Area */}
      <div className="flex-1 flex flex-col min-h-0 overflow-y-auto pr-0.5 space-y-2.5">
        {activeTab === 'settings' && (
          <>
            {/* One-Click Presets Section */}
            <div className="bg-white rounded-xl border border-neutral-200 p-3 shrink-0 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-neutral-800 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-blue-600" />
                  {t.quickPresets}
                </span>
                <button
                  type="button"
                  onClick={() => setShowPresetForm((v) => !v)}
                  className="text-[11px] font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <BookmarkPlus className="w-3.5 h-3.5" />
                  <span>{t.saveCurrentPreset}</span>
                </button>
              </div>

              {showPresetForm && (
                <form onSubmit={handleSavePresetSubmit} className="flex gap-1.5 pt-1">
                  <input
                    type="text"
                    value={newPresetName}
                    onChange={(e) => setNewPresetName(e.target.value)}
                    placeholder={t.presetNamePrompt}
                    maxLength={24}
                    className="flex-1 text-xs px-2.5 py-1.5 rounded-lg border border-neutral-300 bg-neutral-50 focus:outline-none focus:border-blue-500"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 text-xs font-semibold bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer whitespace-nowrap"
                  >
                    {lang === 'ko' ? '저장' : 'Save'}
                  </button>
                </form>
              )}

              <div className="flex flex-wrap gap-1.5">
                {allPresets.map((preset) => (
                  <div
                    key={preset.id}
                    className="inline-flex items-center rounded-lg border border-neutral-200 bg-neutral-50 hover:border-blue-300 hover:bg-blue-50/50 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => applyPreset(preset)}
                      title={preset.description[lang]}
                      className="px-2.5 py-1.5 text-xs font-medium text-neutral-800 hover:text-blue-700 cursor-pointer whitespace-nowrap"
                    >
                      {preset.name[lang]}
                    </button>
                    {!preset.isBuiltIn && (
                      <button
                        type="button"
                        onClick={() => deleteCustomPreset(preset.id)}
                        title="Delete"
                        className="pr-2 pl-0.5 text-neutral-400 hover:text-red-600 cursor-pointer text-xs"
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Core Screensaver Configuration Card */}
            <div className="bg-white rounded-xl border border-neutral-200 p-3.5 space-y-3.5 shrink-0">
              <Toggle
                checked={isActive}
                onChange={setIsActive}
                label={t.enableScreensaver}
                description={t.enableScreensaverDesc}
              />

              <div
                className={`space-y-3 transition-opacity duration-150 ${
                  !isActive ? 'opacity-50 pointer-events-none' : ''
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="font-medium text-xs text-neutral-800 flex items-center gap-1.5">
                      <Monitor className="w-3.5 h-3.5 text-neutral-500" />
                      {t.screensaverType}
                    </label>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => refreshScannedScreensavers(true)}
                        disabled={isScanningScr}
                        title={t.scanSystemScr}
                        className="text-[11px] font-medium text-neutral-600 hover:text-neutral-900 bg-neutral-100 hover:bg-neutral-200 border border-neutral-200 px-2 py-0.5 rounded-md flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <RefreshCw className={`w-3 h-3 ${isScanningScr ? 'animate-spin' : ''}`} />
                        <span>{isScanningScr ? t.scanningScr : t.scanSystemScr}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handlePreviewScreensaver}
                        title={t.testPreviewDesc}
                        className="text-[11px] font-medium text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2 py-0.5 rounded-md flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        <span>{t.testPreview}</span>
                      </button>
                    </div>
                  </div>

                  <select
                    value={screensaver}
                    onChange={(e) => setScreensaver(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-300 text-neutral-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2 transition-colors"
                  >
                    <optgroup label={lang === 'ko' ? 'Windows 기본 / 시스템 스캔 (.scr)' : 'Windows & Scanned (.scr)'}>
                      {mergedScreensavers
                        .filter((s) => s.group !== 'custom')
                        .map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.label}
                          </option>
                        ))}
                    </optgroup>
                    {mergedScreensavers.some((s) => s.group === 'custom') && (
                      <optgroup label={lang === 'ko' ? '스튜디오 제작 (.scr)' : 'Studio Created (.scr)'}>
                        {mergedScreensavers
                          .filter((s) => s.group === 'custom')
                          .map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.label}
                            </option>
                          ))}
                      </optgroup>
                    )}
                    <option value="custom">
                      {lang === 'ko' ? '직접 파일 선택 (Custom .scr)' : 'Custom (.scr file)'}
                    </option>
                  </select>

                  {customRegisteredItems.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      {customRegisteredItems.map((item) => {
                        const isSelected =
                          screensaver.toLowerCase() === item.id.toLowerCase() ||
                          getBaseName(screensaver) === getBaseName(item.id);
                        return (
                          <div
                            key={item.id}
                            className={`inline-flex items-center rounded-md border text-[11px] transition-colors ${
                              isSelected
                                ? 'bg-blue-50 border-blue-300 text-blue-800 font-semibold'
                                : 'bg-neutral-50 border-neutral-200 text-neutral-700 hover:border-neutral-300'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => setScreensaver(item.id)}
                              title={item.id}
                              className="px-2 py-0.5 cursor-pointer truncate max-w-[200px]"
                            >
                              {item.label}
                            </button>
                            <button
                              type="button"
                              onClick={() => removeCustomScreensaver(item.id)}
                              title={lang === 'ko' ? '목록에서 제거' : 'Remove from list'}
                              className="pr-1.5 pl-0.5 text-neutral-400 hover:text-red-600 cursor-pointer"
                            >
                              ×
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {screensaver === 'custom' && (
                    <div className="pt-1">
                      {isTauri ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={handlePickNativeCustomScr}
                            className="flex-1 flex items-center justify-center gap-2 bg-neutral-50 border border-neutral-300 border-dashed text-neutral-800 text-xs rounded-lg hover:bg-neutral-100 cursor-pointer p-2 transition-colors"
                          >
                            <FolderOpen className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                            <span className="truncate font-medium">
                              {customScrPath || t.pickNativeScr}
                            </span>
                          </button>
                          {customScrPath && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  const base = customScrPath.split(/[\\/]/).pop() || customScrPath;
                                  const stem = base.replace(/\.scr$/i, '');
                                  registerCustomScreensaver(customScrPath, `${stem} (${base})`);
                                  showToast(t.addedToManagerToast);
                                }}
                                title={lang === 'ko' ? '드롭다운 목록에 영구 추가' : 'Add to dropdown list'}
                                className="px-2.5 py-2 bg-blue-50 text-blue-700 text-xs font-semibold rounded-lg hover:bg-blue-100 border border-blue-200 cursor-pointer whitespace-nowrap"
                              >
                                {lang === 'ko' ? '목록 추가' : 'Add'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setCustomScrPath('')}
                                className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 border border-red-200 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <div className="relative flex-1">
                            <input
                              type="file"
                              accept=".scr"
                              onChange={(e) => setCustomFile(e.target.files?.[0] || null)}
                              className="hidden"
                              id="scr-upload"
                            />
                            <label
                              htmlFor="scr-upload"
                              className="flex items-center justify-center gap-2 w-full bg-neutral-50 border border-neutral-300 border-dashed text-neutral-900 text-xs rounded-lg hover:bg-neutral-100 cursor-pointer p-2 transition-colors"
                            >
                              <Upload className="w-3.5 h-3.5 text-neutral-500" />
                              <span className="font-medium truncate">
                                {customFile ? customFile.name : t.selectScrFile}
                              </span>
                            </label>
                          </div>
                          {customFile && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  const stem = customFile.name.replace(/\.scr$/i, '');
                                  registerCustomScreensaver(customFile.name, `${stem} (${customFile.name})`);
                                  showToast(t.addedToManagerToast);
                                }}
                                className="px-2.5 py-2 bg-blue-50 text-blue-700 text-xs font-semibold rounded-lg hover:bg-blue-100 border border-blue-200 cursor-pointer whitespace-nowrap"
                              >
                                {lang === 'ko' ? '목록 추가' : 'Add'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setCustomFile(null)}
                                className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 border border-red-200 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="font-medium text-xs text-neutral-800 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-neutral-500" />
                    {t.waitTime}
                  </label>
                  <select
                    value={timeoutMinutes}
                    onChange={(e) => setTimeoutMinutes(parseInt(e.target.value, 10))}
                    className="w-full bg-neutral-50 border border-neutral-300 text-neutral-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2 transition-colors tabular-nums"
                  >
                    {GRANULAR_TIMEOUT_OPTIONS.map((min) => (
                      <option key={min} value={min}>
                        {min === 0 ? t.immediate : `${min}${t.minutes}`}
                      </option>
                    ))}
                  </select>
                </div>

                <Toggle
                  checked={isSecure}
                  onChange={setIsSecure}
                  icon={Shield}
                  label={t.logonScreen}
                  description={t.logonScreenDesc}
                />
              </div>
            </div>
          </>
        )}

        {activeTab === 'diagnostics' && (
          <>
            {/* System Diagnostics Panel */}
            <div className="bg-white rounded-xl border border-neutral-200 p-3.5 space-y-3 shrink-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-neutral-900">{t.diagTitle}</h2>
                  <p className="text-[11px] text-neutral-500 mt-0.5">
                    {diagnostics
                      ? `${diagnostics.checkedAt} · ${diagnostics.isSimulated ? (lang === 'ko' ? '웹 시뮬레이션' : 'Web Simulation') : 'Windows Native'}`
                      : t.diagSubtitle}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {hasAutoFixableIssue && (
                    <button
                      type="button"
                      onClick={autoFixAllIssues}
                      className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>{t.autoFixAll}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => refreshDiagnostics()}
                    disabled={isDiagnosing}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isDiagnosing ? 'animate-spin' : ''}`} />
                    <span>{isDiagnosing ? t.diagnosing : t.runDiagBtn}</span>
                  </button>
                </div>
              </div>

              {diagnostics && (
                <div className="divide-y divide-neutral-100 border-t border-neutral-100 pt-1 text-xs">
                  {/* Check 0: Screensaver active state */}
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-start gap-2 min-w-0">
                      {!isActive ? (
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <div className="font-semibold text-neutral-900">
                          {lang === 'ko' ? '화면 보호기 활성화 상태' : 'Screensaver Activation'}
                        </div>
                        <div className="text-[11px] text-neutral-500">
                          {!isActive
                            ? lang === 'ko'
                              ? '비활성화됨: 현재 화면 보호기가 꺼져 있어 작동하지 않습니다.'
                              : 'Disabled: Screensaver is currently turned off.'
                            : lang === 'ko'
                              ? `정상: 활성화됨 (${timeoutMinutes === 0 ? t.immediate : `${timeoutMinutes}${t.minutes}`})`
                              : `Healthy: Active (${timeoutMinutes === 0 ? t.immediate : `${timeoutMinutes}m`})`}
                        </div>
                      </div>
                    </div>
                    {!isActive && (
                      <button
                        type="button"
                        onClick={autoFixEnableScreensaver}
                        className="px-2.5 py-1 text-[11px] font-semibold bg-blue-100 hover:bg-blue-200 text-blue-900 rounded-md cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {t.autoFixEnableScr}
                      </button>
                    )}
                  </div>

                  {/* Check 1: Display-off conflict */}
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-start gap-2 min-w-0">
                      {diagnostics.hasTimeoutConflict ? (
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <div className="font-semibold text-neutral-900">
                          {lang === 'ko' ? '전원 타이머 충돌 검사' : 'Power Timer Conflict'}
                        </div>
                        <div className="text-[11px] text-neutral-500 tabular-nums">
                          {diagnostics.hasTimeoutConflict
                            ? lang === 'ko'
                              ? `충돌: 모니터 끄기(${diagnostics.displayOffMinutes}분) ≤ 화면 보호기(${timeoutMinutes}분)`
                              : `Conflict: Display off (${diagnostics.displayOffMinutes}m) ≤ Wait (${timeoutMinutes}m)`
                            : lang === 'ko'
                              ? `정상: 모니터 끄기 ${diagnostics.displayOffMinutes === 0 ? '끄지 않음' : `${diagnostics.displayOffMinutes}분`}`
                              : `Healthy: Display off ${diagnostics.displayOffMinutes === 0 ? 'Never' : `${diagnostics.displayOffMinutes}m`}`}
                        </div>
                      </div>
                    </div>
                    {diagnostics.hasTimeoutConflict && (
                      <button
                        type="button"
                        onClick={autoFixTimeoutConflict}
                        className="px-2.5 py-1 text-[11px] font-semibold bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-md cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {t.autoFixConflict}
                      </button>
                    )}
                  </div>

                  {/* Check 2: GPO policy */}
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-start gap-2 min-w-0">
                      {diagnostics.gpoBlocked ? (
                        <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <div className="font-semibold text-neutral-900">{t.gpoPolicyLabel}</div>
                        <div className="text-[11px] text-neutral-500 truncate">
                          {diagnostics.gpoBlocked
                            ? diagnostics.gpoDetail
                            : lang === 'ko'
                              ? '차단 정책 없음 (사용자 제어 가능)'
                              : 'No Group Policy restrictions detected'}
                        </div>
                      </div>
                    </div>
                    {diagnostics.gpoBlocked && (
                      <button
                        type="button"
                        onClick={autoFixGpoPolicy}
                        className="px-2.5 py-1 text-[11px] font-semibold bg-red-100 hover:bg-red-200 text-red-900 rounded-md cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {t.autoFixGpo}
                      </button>
                    )}
                  </div>

                  {/* Check 3: Wake locks & Native DLL */}
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-start gap-2 min-w-0">
                      {diagnostics.wakeLocks.length > 0 ? (
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <div className="font-semibold text-neutral-900">
                          {t.wakeLocksLabel} · {t.nativeDllLabel}
                        </div>
                        <div className="text-[11px] text-neutral-500">
                          {diagnostics.wakeLocks.length > 0
                            ? diagnostics.wakeLocks.join(', ')
                            : `${lang === 'ko' ? '절전 방해 요청 없음' : 'No wake locks'} · DLL ${
                                diagnostics.nativeDllReady ? 'Ready' : 'Fallback'
                              }`}
                        </div>
                      </div>
                    </div>
                    {diagnostics.wakeLocks.length > 0 && (
                      <button
                        type="button"
                        onClick={autoFixWakeLocks}
                        className="px-2.5 py-1 text-[11px] font-semibold bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-md cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {diagnostics.isSimulated ? t.autoFixWakeLock : t.wakeLockHelpBtn}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Power Plan Synchronization Card */}
            <div className="bg-white rounded-xl border border-neutral-200 p-3.5 space-y-3 shrink-0">
              <Toggle
                checked={includePowerSync}
                onChange={setIncludePowerSync}
                label={t.powerSyncLabel}
                description={t.powerSyncDesc}
              />

              <div className="flex items-end gap-2">
                <div className="flex-1 space-y-1">
                  <label className="text-xs font-medium text-neutral-700 block">
                    {t.displayOffTime}
                  </label>
                  <select
                    value={displayOffMinutes}
                    onChange={(e) => handleDisplayOffChange(parseInt(e.target.value, 10), false)}
                    className="w-full bg-neutral-50 border border-neutral-300 text-neutral-900 text-xs rounded-lg p-2 tabular-nums"
                  >
                    {DISPLAY_OFF_OPTIONS.map((min) => (
                      <option key={min} value={min}>
                        {min === 0 ? t.neverOff : `${min}${t.minutes}`}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => handleDisplayOffChange(displayOffMinutes, true)}
                  className="px-3 py-2 text-xs font-semibold bg-neutral-100 hover:bg-neutral-200 text-neutral-800 border border-neutral-300 rounded-lg cursor-pointer whitespace-nowrap"
                >
                  {lang === 'ko' ? '전원 즉시 반영' : 'Apply Power'}
                </button>
              </div>

              {!isTauri && (
                <div className="pt-2 border-t border-neutral-100 flex items-center justify-between gap-2 text-[11px] text-neutral-500">
                  <span>{lang === 'ko' ? '웹 진단 테스트 토글:' : 'Web Simulator:'}</span>
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={simGpoBlocked}
                        onChange={(e) => setSimGpoBlocked(e.target.checked)}
                        className="accent-blue-600"
                      />
                      <span>GPO</span>
                    </label>
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={simWakeLock}
                        onChange={(e) => setSimWakeLock(e.target.checked)}
                        className="accent-blue-600"
                      />
                      <span>WakeLock</span>
                    </label>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === 'script' && (
          <div className="bg-white rounded-xl border border-neutral-200 p-3.5 flex flex-col flex-1 min-h-0">
            <div className="flex justify-between items-center mb-2 shrink-0">
              <div>
                <h2 className="text-xs font-semibold flex items-center gap-1.5 text-neutral-900">
                  <FileCode2 className="w-4 h-4 text-blue-600" />
                  <span>{t.scriptPreview}</span>
                  <span className="text-neutral-400 font-normal">
                    · CRLF · UTF-8 {includePowerSync ? '· powercfg' : ''}
                  </span>
                </h2>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="text-neutral-600 hover:text-neutral-900 transition-colors flex items-center gap-1 text-xs bg-neutral-100 hover:bg-neutral-200 px-2.5 py-1 rounded-md cursor-pointer whitespace-nowrap"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? t.copied : t.copy}</span>
              </button>
            </div>

            <div className="flex-1 bg-[#1E1E1E] rounded-lg border border-neutral-800 overflow-hidden flex flex-col min-h-0">
              <div className="p-3 overflow-auto flex-1">
                <pre className="text-[#D4D4D4] font-mono text-[11px] leading-relaxed whitespace-pre-wrap">
                  {batchScript}
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Pinned Primary Action Bar */}
      <div className="flex gap-2 shrink-0 pt-2.5">
        <button
          type="button"
          onClick={() => setShowConfirm(true)}
          disabled={isApplying}
          className="flex-1 flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-2.5 px-4 rounded-xl transition-colors shadow-sm text-sm cursor-pointer whitespace-nowrap"
        >
          {isApplying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
          <span>{isApplying ? t.applying : t.applySettings}</span>
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="flex-1 flex items-center justify-center gap-1.5 bg-white hover:bg-neutral-50 border border-neutral-300 text-neutral-800 font-semibold py-2.5 px-4 rounded-xl transition-colors shadow-sm text-sm cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>{t.downloadBat}</span>
        </button>
      </div>

      {/* Clean Footer with Complete Official Attribution */}
      <footer className="mt-2.5 shrink-0 text-center text-[10.5px] leading-tight text-neutral-500 flex flex-col items-center gap-1">
        <p className="flex items-center justify-center gap-1.5 flex-wrap">
          <span title={COPYRIGHT_TEXT}>
            {t.devAndCopyright}: <strong className="font-semibold text-neutral-700">{DEVELOPER_NAME}</strong>
          </span>
          <span className="text-neutral-300">·</span>
          <a
            href={COMPANY_URL}
            onClick={(e) => handleOpenExternalUrl(e, COMPANY_URL)}
            target="_blank"
            rel="noopener noreferrer"
            title={`${t.company}: ${COMPANY_NAME} (${COMPANY_URL})`}
            className="hover:text-blue-600 transition-colors inline-flex items-center gap-0.5"
          >
            <span>{COMPANY_NAME}</span>
            <ExternalLink className="w-2.5 h-2.5 opacity-60" />
          </a>
        </p>
        <p className="flex items-center justify-center gap-1.5 flex-wrap">
          <a
            href={BLOG_URL}
            onClick={(e) => handleOpenExternalUrl(e, BLOG_URL)}
            target="_blank"
            rel="noopener noreferrer"
            title={BLOG_URL}
            className="hover:text-blue-600 transition-colors inline-flex items-center gap-0.5"
          >
            <span>{t.blog}</span>
            <ExternalLink className="w-2.5 h-2.5 opacity-60" />
          </a>
          <span className="text-neutral-300">·</span>
          <a
            href={GITHUB_REPO_URL}
            onClick={(e) => handleOpenExternalUrl(e, GITHUB_REPO_URL)}
            target="_blank"
            rel="noopener noreferrer"
            title={`${t.githubRepoLabel}: ${GITHUB_PROFILE_URL}`}
            className="hover:text-blue-600 transition-colors inline-flex items-center gap-0.5"
          >
            <span>{t.githubRepoLabel}: {GITHUB_OWNER}/{GITHUB_REPO}</span>
            <ExternalLink className="w-2.5 h-2.5 opacity-60" />
          </a>
        </p>
      </footer>

      <UpdateModal
        isOpen={showUpdateModal}
        onClose={() => dismissUpdate(false)}
        releaseInfo={releaseInfo}
        currentVersion={currentVersion}
        lang={lang}
        onOpenUrl={(url) =>
          handleOpenExternalUrl({ preventDefault: () => {} } as React.MouseEvent, url)
        }
        onSkipVersion={(neverShowAgain) => dismissUpdate(neverShowAgain)}
      />

      <ScrMakerModal
        isOpen={showScrMakerModal}
        onClose={() => setShowScrMakerModal(false)}
        lang={lang}
        onRegisterScreensaver={handleRegisterCustomScreensaver}
        onSystemApplied={() => {
          setIsActive(true);
          refreshSystemSettings();
          refreshDiagnostics(true);
        }}
        existingScreensavers={mergedScreensavers}
      />

      <WebScreensaverPreview
        screensaverId={activeWebPreviewScr}
        lang={lang}
        onClose={() => setActiveWebPreviewScr(null)}
      />

      <AnimatePresence>
        {showConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="bg-white rounded-xl shadow-xl w-full max-w-[340px] overflow-hidden border border-neutral-200"
            >
              <div className="p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="bg-amber-100 p-2 rounded-full text-amber-600">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-neutral-900">{t.confirmTitle}</h3>
                </div>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  {t.confirmDesc}
                  <br />
                  <br />
                  <span className="text-xs text-neutral-500">{t.confirmWebNotice}</span>
                </p>
              </div>
              <div className="bg-neutral-50 p-3 flex gap-2 justify-end border-t border-neutral-100">
                <button
                  type="button"
                  onClick={() => setShowConfirm(false)}
                  className="px-4 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-200 bg-neutral-100 rounded-lg transition-colors cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowConfirm(false);
                    handleApply();
                  }}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
                >
                  {t.confirmButton}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
