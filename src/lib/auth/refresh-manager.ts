import type { AppDispatch } from '@/store/store';
import { resetAllStateAction, TRootState } from '@/store/slices/rootReducer';
import { setSession } from '@/store/slices/authSlice';
import { disconnectNotificationsSocket } from '@/lib/socket/notifications-socket';
import { ILoginSuccessData } from '@/app/(auth)/signin/types';
import { proxyRouteEnum, unProtectedRouteEnum } from '../enums';

const REFRESH_SKEW_MS = 60_000; // Refresh 60s before expiresAt
const MAX_TIMEOUT_MS = 2_147_483_647; // Safe setTimeout upper bound (~24.8 days)

export class SessionExpiredError extends Error {
  constructor(message = 'Session expired. Please sign in again.') {
    super(message);
    this.name = 'SessionExpiredError';
  }
}

interface IRefreshApiResponse {
  success?: boolean;
  message?: string;
  data?: ILoginSuccessData;
}

type TGetState = () => TRootState;

class AuthRefreshManager {
  private dispatch: AppDispatch | null = null;
  private getState: TGetState | null = null;

  private timerId: number | null = null;
  private inFlightPromise: Promise<ILoginSuccessData> | null = null;
  private isRedirecting = false;
  private listenersAttached = false;

  public bindStore(dispatch: AppDispatch, getState: TGetState): void {
    this.dispatch = dispatch;
    this.getState = getState;
    this.attachBrowserListeners();
    this.scheduleFromState();
  }

  public resetRedirectGuard(): void {
    this.isRedirecting = false;
  }

  public clearTimer(): void {
    if (this.timerId !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  public scheduleFromState(): void {
    this.clearTimer();
    if (typeof window === 'undefined' || !this.getState) return;

    const { user, expiresAt } = this.getState().auth;
    if (!Boolean(user) || !expiresAt) return;

    const expiryMs = Date.parse(expiresAt);
    if (Number.isNaN(expiryMs)) return;

    const targetMs = expiryMs - REFRESH_SKEW_MS;
    const delayMs = targetMs - Date.now();

    if (delayMs <= 0) {
      void this.refreshAccessToken({ reason: 'proactive-due' }).catch(() => {
        // Handled inside forceLogoutOn401 or caller
      });
      return;
    }

    const clampedDelay = Math.min(delayMs, MAX_TIMEOUT_MS);
    this.timerId = window.setTimeout(() => {
      this.timerId = null;
      if (Date.now() < targetMs) {
        this.scheduleFromState();
        return;
      }
      void this.refreshAccessToken({ reason: 'timer' }).catch(() => {
        // Handled inside forceLogoutOn401 or caller
      });
    }, clampedDelay);
  }

  public async refreshAccessToken(options?: {
    reason?:
      'proactive-due' | 'timer' | 'visibility' | 'reactive-401' | 'manual';
  }): Promise<ILoginSuccessData> {
    if (this.inFlightPromise) {
      return this.inFlightPromise;
    }

    this.inFlightPromise = this.executeRefresh(
      options?.reason ?? 'manual',
    ).finally(() => {
      this.inFlightPromise = null;
    });

    return this.inFlightPromise;
  }

  private async executeRefresh(reason: string): Promise<ILoginSuccessData> {
    const res = await fetch(proxyRouteEnum.Refresh, {
      method: 'POST',
      credentials: 'include',
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
        'X-Refresh-Reason': reason,
      },
    });

    if (res.status === 401) {
      this.forceLogoutOn401();
      throw new SessionExpiredError('Refresh token rejected with 401.');
    }

    let payload: IRefreshApiResponse | null = null;
    try {
      payload = (await res.json()) as IRefreshApiResponse;
    } catch {
      payload = null;
    }

    if (!res.ok || payload?.success === false || !payload?.data) {
      throw new Error(payload?.message || 'Failed to refresh session token.');
    }

    this.dispatch?.(
      setSession({
        expiresAt: payload.data.expiresAt,
        membershipId: payload.data.membershipId,
        organisationId: payload.data.organisationId,
        organisationName: payload.data.organisationName,
        organisationRole: payload.data.organisationRole,
        user: payload.data.user,
      }),
    );
    this.scheduleFromState();

    return payload.data;
  }

  public forceLogoutOn401(): void {
    this.clearTimer();
    disconnectNotificationsSocket();
    this.dispatch?.(resetAllStateAction());

    if (typeof window === 'undefined' || this.isRedirecting) return;
    this.isRedirecting = true;

    const currentPath = `${window.location.pathname}${window.location.search}`;
    const isAlreadyOnSignIn = window.location.pathname.startsWith(
      unProtectedRouteEnum.Signin,
    );

    if (!isAlreadyOnSignIn) {
      const nextParam =
        currentPath && currentPath !== '/'
          ? `?next=${encodeURIComponent(currentPath)}`
          : '';
      window.location.replace(`/signin${nextParam}`);
    }
  }

  private attachBrowserListeners(): void {
    if (this.listenersAttached || typeof window === 'undefined') return;
    this.listenersAttached = true;

    const checkExpiry = () => {
      if (document.visibilityState === 'hidden') return;
      if (!this.getState) return;

      const { user, expiresAt } = this.getState().auth;
      if (!Boolean(user) || !expiresAt) return;

      const expiryMs = Date.parse(expiresAt);
      if (Number.isNaN(expiryMs)) return;

      if (Date.now() >= expiryMs - REFRESH_SKEW_MS) {
        void this.refreshAccessToken({ reason: 'visibility' }).catch(() => {
          // Handled inside forceLogoutOn401
        });
      } else {
        this.scheduleFromState();
      }
    };

    document.addEventListener('visibilitychange', checkExpiry);
    window.addEventListener('online', checkExpiry);
  }
}

export const authRefreshManager = new AuthRefreshManager();
