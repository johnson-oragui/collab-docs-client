import { TOrgRole } from '@/app/(protected)/dashboard/DashboardSidebar/types';
import { TPermissionMode, TPermissionsMap } from '../../types';

export interface IInviteModalProps {
  isMutating: boolean;
  showInvitePermissions: boolean;
  inviteFirstName: string;
  inviteLastName: string;
  inviteEmail: string;
  inviteRole: TOrgRole;
  invitePermMode: TPermissionMode;
  invitePermissions: TPermissionsMap;
  setInvitePermMode: (value: React.SetStateAction<TPermissionMode>) => void;
  setInviteRole: (value: React.SetStateAction<TOrgRole>) => void;
  setInviteEmail: (value: React.SetStateAction<string>) => void;
  setInviteLastName: (value: React.SetStateAction<string>) => void;
  setInviteFirstName: (value: React.SetStateAction<string>) => void;
  setInviteOpen: (value: React.SetStateAction<boolean>) => void;
  handleCreateInvitation: (e: React.SubmitEvent<Element>) => Promise<void>;
  setInvitePermissions: React.Dispatch<React.SetStateAction<TPermissionsMap>>;
}
