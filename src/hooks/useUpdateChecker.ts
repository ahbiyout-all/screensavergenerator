import { useState, useEffect, useCallback } from 'react';
import { checkGitHubRelease, ReleaseInfo } from '../services/updateService';
import { APP_VERSION } from '../version';

export type UpdateCheckStatus = 'update_found' | 'up_to_date' | 'no_release' | 'error';

export function useUpdateChecker() {
  const [isChecking, setIsChecking] = useState(false);
  const [releaseInfo, setReleaseInfo] = useState<ReleaseInfo | null>(null);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [hasNewUpdate, setHasNewUpdate] = useState(false);
  const [lastCheckMessage, setLastCheckMessage] = useState<string | null>(null);

  const checkForUpdates = useCallback(async (manual = false): Promise<UpdateCheckStatus> => {
    setIsChecking(true);
    setLastCheckMessage(null);

    try {
      const release = await checkGitHubRelease();

      if (!release) {
        if (manual) {
          setLastCheckMessage('github_no_release');
        }
        return 'no_release';
      }

      setReleaseInfo(release);
      const isNew = release.hasUpdate;
      setHasNewUpdate(isNew);

      if (isNew) {
        const dismissed = localStorage.getItem('dismissed_update_version');
        if (manual || dismissed !== release.version) {
          setShowUpdateModal(true);
        }
        return 'update_found';
      }

      if (manual) {
        setLastCheckMessage('up_to_date');
      }
      return 'up_to_date';
    } catch (err) {
      console.error('[UpdateChecker] Error checking updates:', err);
      if (manual) {
        setLastCheckMessage('check_error');
      }
      return 'error';
    } finally {
      setIsChecking(false);
    }
  }, []);

  // Check once on app mount (after a 1.5s delay to ensure UI loads fast)
  useEffect(() => {
    const timer = setTimeout(() => {
      checkForUpdates(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, [checkForUpdates]);

  const dismissUpdate = (neverShowAgain = false) => {
    if (neverShowAgain && releaseInfo) {
      localStorage.setItem('dismissed_update_version', releaseInfo.version);
    }
    setShowUpdateModal(false);
  };

  return {
    isChecking,
    hasNewUpdate,
    releaseInfo,
    showUpdateModal,
    setShowUpdateModal,
    checkForUpdates,
    dismissUpdate,
    lastCheckMessage,
    currentVersion: APP_VERSION,
  };
}
