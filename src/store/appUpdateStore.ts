import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Capacitor } from '@capacitor/core';
import { evaluateAppUpdate } from '@/lib/appUpdatePolicy';
import { getInstalledAppIdentity, getInstalledDesktopIdentity, applyDesktopUpdate } from '@/lib/appUpdaterBridge';
import {
  addUpdateDownloadProgressListener,
  canInstallAndroidPackages,
  cancelAndroidUpdateDownload,
  downloadAndroidUpdate,
  inspectDownloadedApk,
  installAndroidUpdate,
  openAndroidInstallPermissionSettings,
} from '@/lib/appUpdaterBridge';
import {
  fetchLatestOfficialAndroidRelease,
  fetchLatestOfficialDesktopRelease,
} from '@/lib/githubAndroidRelease';
import type {
  AppUpdateDecision,
  AppUpdateChannel,
  AppUpdateError,
  AppUpdateStatus,
  InstalledAndroidBuild,
  InstalledDesktopBuild,
  RemoteAndroidBuild,
  RemoteDesktopBuild,
} from '@/types/appUpdate';

const AUTO_CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000;
let appUpdateOperation: Promise<void> | null = null;

function isInstalledAndroidBuild(
  build: InstalledAndroidBuild | InstalledDesktopBuild | null,
): build is InstalledAndroidBuild {
  return build !== null && 'packageName' in build;
}

function isRemoteAndroidBuild(
  build: RemoteAndroidBuild | RemoteDesktopBuild | null,
): build is RemoteAndroidBuild {
  return build !== null && 'packageName' in build;
}

interface AppUpdateState {
  status: AppUpdateStatus;
  installedBuild: InstalledAndroidBuild | InstalledDesktopBuild | null;
  remoteBuild: RemoteAndroidBuild | RemoteDesktopBuild | null;
  decision: AppUpdateDecision | null;
  error: AppUpdateError | null;
  lastCheckedAt: number;
  lastTrustedTimeMs: number;
  dismissedDigest: string | null;
  downloadProgress: number;
  downloadedApkPath: string | null;
  updateChannel: AppUpdateChannel;
  setUpdateChannel: (channel: AppUpdateChannel) => Promise<void>;
  updateApp: () => Promise<void>;
  checkForUpdate: (force?: boolean) => Promise<void>;
  downloadAvailableUpdate: () => Promise<void>;
  cancelAvailableUpdateDownload: () => Promise<void>;
  installReadyUpdate: () => Promise<void>;
  openInstallPermission: () => Promise<void>;
  resumeInstallAfterPermission: () => Promise<void>;
  dismissCurrentBuild: () => void;
}

export function compareSemver(a: string, b: string): number {
  const cleanA = a.trim().replace(/^v/i, '');
  const cleanB = b.trim().replace(/^v/i, '');
  if (cleanA === cleanB) return 0;

  const [coreA, ...prA] = cleanA.split('-');
  const [coreB, ...prB] = cleanB.split('-');

  const numsA = coreA.split('.').map((n) => parseInt(n, 10) || 0);
  const numsB = coreB.split('.').map((n) => parseInt(n, 10) || 0);

  for (let i = 0; i < Math.max(numsA.length, numsB.length); i++) {
    const na = numsA[i] ?? 0;
    const nb = numsB[i] ?? 0;
    if (na > nb) return 1;
    if (na < nb) return -1;
  }

  const preStrA = prA.join('-');
  const preStrB = prB.join('-');

  if (!preStrA && preStrB) return 1;
  if (preStrA && !preStrB) return -1;

  if (preStrA && preStrB) {
    const partsA = preStrA.split('.');
    const partsB = preStrB.split('.');
    for (let i = 0; i < Math.max(partsA.length, partsB.length); i++) {
      const pA = partsA[i];
      const pB = partsB[i];
      if (pA === undefined) return -1;
      if (pB === undefined) return 1;
      const numA = /^\d+$/.test(pA) ? parseInt(pA, 10) : null;
      const numB = /^\d+$/.test(pB) ? parseInt(pB, 10) : null;
      if (numA !== null && numB !== null) {
        if (numA > numB) return 1;
        if (numA < numB) return -1;
      } else {
        const cmp = pA.localeCompare(pB);
        if (cmp !== 0) return cmp > 0 ? 1 : -1;
      }
    }
  }

  return 0;
}

export const useAppUpdateStore = create<AppUpdateState>()(
  persist(
    (set, get) => ({
      status: 'idle',
      installedBuild: null,
      remoteBuild: null,
      decision: null,
      error: null,
      lastCheckedAt: 0,
      lastTrustedTimeMs: 0,
      dismissedDigest: null,
      downloadProgress: 0,
      downloadedApkPath: null,
      updateChannel: 'stable',

      updateApp: async () => {
        if (appUpdateOperation) {
          await appUpdateOperation;
          return;
        }

        const isAndroid = Capacitor.getPlatform() === 'android';
        const operation = (async () => {
          const initialStatus = get().status;

          if (!isAndroid) {
            // Flujo Desktop
            if (initialStatus !== 'available') {
              await get().checkForUpdate(true);
            }
            const remote = get().remoteBuild;
            if (get().status === 'available' && remote) {
              set({ status: 'downloading', downloadProgress: 50, error: null });
              const result = await applyDesktopUpdate(remote.assetUrl, remote.versionName);
              if (result.success === false) {
                set({ status: 'error', error: result.error });
              } else {
                set({ status: 'installing', downloadProgress: 100 });
              }
            }
            return;
          }

          if (initialStatus === 'readyToInstall' || initialStatus === 'permissionRequired') {
            await get().installReadyUpdate();
            return;
          }

          if (initialStatus !== 'available') {
            await get().checkForUpdate(true);
          }
          if (get().status !== 'available') return;

          await get().downloadAvailableUpdate();
          if (get().status === 'readyToInstall') {
            await get().installReadyUpdate();
          }
        })();

        appUpdateOperation = operation;
        try {
          await operation;
        } finally {
          if (appUpdateOperation === operation) {
            appUpdateOperation = null;
          }
        }
      },

      setUpdateChannel: async (channel) => {
        set({
          updateChannel: channel,
          lastCheckedAt: 0,
          remoteBuild: null,
          decision: null,
          downloadedApkPath: null,
          status: 'idle',
        });
        await get().checkForUpdate(true);
      },

      checkForUpdate: async (force = false) => {
        const isAndroid = Capacitor.getPlatform() === 'android';
        const isPyWebView = typeof window !== 'undefined' && 'pywebview' in window;
        if (!isAndroid && !isPyWebView) {
          // Si estamos en entorno web de prueba o no soportado, salir
          return;
        }

        const now = Date.now();
        const decision = get().decision;
        const waitingMayBeEligible = decision?.status === 'waiting' &&
          now >= Date.parse(decision.eligibleAt);
        if (
          !force &&
          get().installedBuild &&
          !waitingMayBeEligible &&
          now - get().lastCheckedAt < AUTO_CHECK_INTERVAL_MS
        ) {
          return;
        }

        set({ status: 'checking', error: null });

        if (!isAndroid) {
          // --- Flujo de Verificación Desktop ---
          try {
            const [installedResult, releaseResult] = await Promise.all([
              getInstalledDesktopIdentity(),
              fetchLatestOfficialDesktopRelease(get().updateChannel),
            ]);

            if (installedResult.success === false) {
              set({ status: 'error', error: installedResult.error });
              return;
            }
            if (releaseResult.success === false) {
              set({
                status: 'error',
                error: releaseResult.error,
                installedBuild: installedResult.data,
              });
              return;
            }

            const installed = installedResult.data;
            const remote = releaseResult.data.build;
            const trustedTimeMs = Math.max(
              get().lastTrustedTimeMs,
              releaseResult.data.trustedTimeMs,
            );

            const isNewer = compareSemver(remote.versionName, installed.versionName) > 0;
            if (!isNewer) {
              set({
                status: 'upToDate',
                installedBuild: installed,
                remoteBuild: remote,
                decision: { status: 'upToDate', reason: 'sameBuild' },
                error: null,
                lastCheckedAt: now,
                lastTrustedTimeMs: trustedTimeMs,
              });
              return;
            }

            const eligibleAt =
              get().updateChannel === 'beta' || get().updateChannel === 'experimental'
                ? new Date(trustedTimeMs || now).toISOString()
                : new Date(Date.parse(remote.assetUpdatedAt) + 7 * 24 * 60 * 60 * 1000).toISOString();
            const isWaiting = get().updateChannel === 'stable' && now < Date.parse(eligibleAt);

            const desktopDecision: AppUpdateDecision = isWaiting
              ? { status: 'waiting', replacementBuild: false, eligibleAt }
              : { status: 'available', replacementBuild: false, eligibleAt };

            set({
              status: desktopDecision.status,
              installedBuild: installed,
              remoteBuild: remote,
              decision: desktopDecision,
              error: null,
              lastCheckedAt: now,
              lastTrustedTimeMs: trustedTimeMs,
            });
            return;
          } catch (error) {
            set({
              status: 'error',
              error: {
                code: 'NETWORK',
                detail: error instanceof Error ? error.message : 'Unexpected desktop update check failure.',
              },
            });
            return;
          }
        }

        // --- Flujo de Verificación Android ---
        try {
          const [installedResult, releaseResult] = await Promise.all([
            getInstalledAppIdentity(),
            fetchLatestOfficialAndroidRelease(get().updateChannel),
          ]);
          if (installedResult.success === false) {
            set({ status: 'error', error: installedResult.error });
            return;
          }
          if (releaseResult.success === false) {
            set({
              status: 'error',
              error: releaseResult.error,
              installedBuild: installedResult.data,
            });
            return;
          }

          const trustedTimeMs = Math.max(
            get().lastTrustedTimeMs,
            releaseResult.data.trustedTimeMs,
          );
          const decision = evaluateAppUpdate(
            installedResult.data,
            releaseResult.data.build,
            now,
            trustedTimeMs,
          );

          if (decision.status === 'rejected') {
            set({
              status: 'error',
              installedBuild: installedResult.data,
              remoteBuild: releaseResult.data.build,
              decision,
              error: decision.error,
              lastCheckedAt: now,
              lastTrustedTimeMs: trustedTimeMs,
            });
            return;
          }

          set({
            status: decision.status,
            installedBuild: installedResult.data,
            remoteBuild: releaseResult.data.build,
            decision,
            error: null,
            lastCheckedAt: now,
            lastTrustedTimeMs: trustedTimeMs,
          });
        } catch (error) {
          set({
            status: 'error',
            error: {
              code: 'NETWORK',
              detail: error instanceof Error ? error.message : 'Unexpected update check failure.',
            },
          });
        }
      },

      downloadAvailableUpdate: async () => {
        const state = get();
        if (
          state.status !== 'available' ||
          !isRemoteAndroidBuild(state.remoteBuild) ||
          !isInstalledAndroidBuild(state.installedBuild) ||
          state.decision?.status !== 'available'
        ) {
          return;
        }
        const remoteBuild = state.remoteBuild;
        const installedBuild = state.installedBuild;

        set({ status: 'downloading', downloadProgress: 0, error: null });
        let progressListener: Awaited<ReturnType<typeof addUpdateDownloadProgressListener>> = null;
        try {
          const refreshedRelease = await fetchLatestOfficialAndroidRelease(state.updateChannel);
          if (refreshedRelease.success === false) {
            set({ status: 'error', error: refreshedRelease.error });
            return;
          }

          const refreshedBuild = refreshedRelease.data.build;
          const trustedTimeMs = Math.max(
            state.lastTrustedTimeMs,
            refreshedRelease.data.trustedTimeMs,
          );
          set({ lastTrustedTimeMs: trustedTimeMs });
          if (
            refreshedBuild.assetId !== remoteBuild.assetId ||
            refreshedBuild.digest !== remoteBuild.digest ||
            refreshedBuild.assetSize !== remoteBuild.assetSize ||
            refreshedBuild.assetUpdatedAt !== remoteBuild.assetUpdatedAt
          ) {
            const changedDecision = evaluateAppUpdate(
              installedBuild,
              refreshedBuild,
              Date.now(),
              trustedTimeMs,
            );
            set({
              status: changedDecision.status === 'rejected' ? 'error' : changedDecision.status,
              remoteBuild: refreshedBuild,
              decision: changedDecision,
              error: changedDecision.status === 'rejected'
                ? changedDecision.error
                : null,
            });
            return;
          }

          const refreshedDecision = evaluateAppUpdate(
            installedBuild,
            refreshedBuild,
            Date.now(),
            trustedTimeMs,
          );
          if (refreshedDecision.status !== 'available') {
            set({
              status: refreshedDecision.status === 'rejected'
                ? 'error'
                : refreshedDecision.status,
              decision: refreshedDecision,
              error: refreshedDecision.status === 'rejected' ? refreshedDecision.error : null,
            });
            return;
          }

          progressListener = await addUpdateDownloadProgressListener((event) => {
            set({ downloadProgress: Math.max(0, Math.min(100, event.progress)) });
          });
          const downloadResult = await downloadAndroidUpdate({
            url: refreshedBuild.assetUrl,
            assetName: refreshedBuild.assetName,
            expectedDigest: refreshedBuild.digest,
            expectedSize: refreshedBuild.assetSize,
            eligibleAtMs: Date.parse(refreshedDecision.eligibleAt),
            trustedTimeMs,
          });
          if (downloadResult.success === false) {
            set(downloadResult.error.code === 'DOWNLOAD_CANCELLED'
              ? { status: 'available', downloadProgress: 0, error: null }
              : { status: 'error', error: downloadResult.error });
            return;
          }

          set({ status: 'validating', downloadProgress: 100 });
          const inspectionResult = await inspectDownloadedApk(downloadResult.data.path);
          if (inspectionResult.success === false) {
            set({ status: 'error', error: inspectionResult.error });
            return;
          }
          if (
            inspectionResult.data.digest !== refreshedBuild.digest ||
            inspectionResult.data.versionCode !== refreshedBuild.versionCode ||
            inspectionResult.data.versionName !== refreshedBuild.versionName
          ) {
            set({
              status: 'error',
              error: {
                code: 'CHECKSUM_MISMATCH',
                detail: 'Downloaded APK identity does not match the release metadata.',
              },
            });
            return;
          }

          set({
            status: 'readyToInstall',
            downloadedApkPath: downloadResult.data.path,
            decision: refreshedDecision,
            remoteBuild: refreshedBuild,
            error: null,
          });
        } catch (error) {
          set({
            status: 'error',
            error: {
              code: 'DOWNLOAD_FAILED',
              detail: error instanceof Error ? error.message : 'Unexpected APK download failure.',
            },
          });
        } finally {
          await progressListener?.remove();
        }
      },

      cancelAvailableUpdateDownload: async () => {
        if (get().status !== 'downloading') return;
        const result = await cancelAndroidUpdateDownload();
        if (result.success === false) {
          set({ status: 'error', error: result.error });
        }
      },

      installReadyUpdate: async () => {
        const state = get();
        if (
          state.status !== 'readyToInstall' &&
          state.status !== 'permissionRequired'
        ) {
          return;
        }
        if (
          !state.downloadedApkPath ||
          !isRemoteAndroidBuild(state.remoteBuild) ||
          !isInstalledAndroidBuild(state.installedBuild) ||
          state.decision?.status !== 'available'
        ) {
          return;
        }
        const remoteBuild = state.remoteBuild;
        const installedBuild = state.installedBuild;

        try {
          const refreshedRelease = await fetchLatestOfficialAndroidRelease(state.updateChannel);
          if (refreshedRelease.success === false) {
            set({ status: 'error', error: refreshedRelease.error });
            return;
          }
          const refreshedBuild = refreshedRelease.data.build;
          const trustedTimeMs = Math.max(
            state.lastTrustedTimeMs,
            refreshedRelease.data.trustedTimeMs,
          );
          set({ lastTrustedTimeMs: trustedTimeMs });
          if (
            refreshedBuild.assetId !== remoteBuild.assetId ||
            refreshedBuild.digest !== remoteBuild.digest ||
            refreshedBuild.assetSize !== remoteBuild.assetSize ||
            refreshedBuild.assetUpdatedAt !== remoteBuild.assetUpdatedAt
          ) {
            const changedDecision = evaluateAppUpdate(
              installedBuild,
              refreshedBuild,
              Date.now(),
              trustedTimeMs,
            );
            set({
              status: changedDecision.status === 'rejected' ? 'error' : changedDecision.status,
              remoteBuild: refreshedBuild,
              decision: changedDecision,
              downloadedApkPath: null,
              error: changedDecision.status === 'rejected' ? changedDecision.error : null,
            });
            return;
          }

          const refreshedDecision = evaluateAppUpdate(
            installedBuild,
            refreshedBuild,
            Date.now(),
            trustedTimeMs,
          );
          if (refreshedDecision.status !== 'available') {
            set({
              status: refreshedDecision.status === 'rejected' ? 'error' : refreshedDecision.status,
              decision: refreshedDecision,
              error: refreshedDecision.status === 'rejected' ? refreshedDecision.error : null,
            });
            return;
          }

          const inspection = await inspectDownloadedApk(state.downloadedApkPath);
          if (inspection.success === false) {
            set({ status: 'error', error: inspection.error });
            return;
          }

          const installResult = await installAndroidUpdate({
            path: state.downloadedApkPath,
            expectedDigest: refreshedBuild.digest,
            expectedVersionName: refreshedBuild.versionName,
            expectedVersionCode: refreshedBuild.versionCode,
            eligibleAtMs: Date.parse(refreshedDecision.eligibleAt),
            trustedTimeMs,
          });
          if (installResult.success === false) {
            set({
              status: installResult.error.code === 'INSTALL_PERMISSION_REQUIRED'
                ? 'permissionRequired'
                : 'error',
              error: installResult.error,
            });
            return;
          }
          set({ status: 'installing', decision: refreshedDecision, error: null });
        } catch (error) {
          set({
            status: 'error',
            error: {
              code: 'INSTALL_FAILED',
              detail: error instanceof Error ? error.message : 'Unexpected APK install failure.',
            },
          });
        }
      },

      openInstallPermission: async () => {
        const result = await openAndroidInstallPermissionSettings();
        if (result.success === false) {
          set({ status: 'error', error: result.error });
        }
      },

      resumeInstallAfterPermission: async () => {
        if (get().status !== 'permissionRequired') return;
        set({ status: 'readyToInstall', error: null });
        const permission = await canInstallAndroidPackages();
        if (permission.success === false) {
          set({ status: 'error', error: permission.error });
          return;
        }
        if (!permission.data) {
          set({ status: 'permissionRequired' });
          return;
        }
        await get().installReadyUpdate();
      },

      dismissCurrentBuild: () => {
        const remote = get().remoteBuild;
        if (!remote) return;
        const key = 'digest' in remote ? remote.digest : remote.versionName;
        set({ dismissedDigest: key });
      },
    }),
    {
      name: 'mhl-app-update',
      partialize: (state) => ({
        lastCheckedAt: state.lastCheckedAt,
        lastTrustedTimeMs: state.lastTrustedTimeMs,
        dismissedDigest: state.dismissedDigest,
        updateChannel: state.updateChannel,
      }),
    },
  ),
);

export const __testing = {
  AUTO_CHECK_INTERVAL_MS,
};
