import { IAuthUser } from '@/store/slices/authSlice';

export interface IUserProfileLogoutProps {
  isLoggingOut: boolean;
  isCollapsed: boolean;
  handleLogout: () => Promise<void>;
  user: IAuthUser | null;
  userInitial: string;
  isSocketConnected: boolean;
  onMarkAllAsRead: () => void;
  onMarkAsRead: (id: string) => void;
}
