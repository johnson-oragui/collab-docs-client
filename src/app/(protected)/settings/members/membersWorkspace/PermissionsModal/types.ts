import { TPermissionsMap } from '../../types';

export interface IPermissionsModalProps {
  permModal: {
    membershipId: string;
    memberLabel: string;
    exists: boolean;
    permissions: TPermissionsMap;
  };
  isMutating: boolean;
  setPermModal: (
    value: React.SetStateAction<{
      membershipId: string;
      memberLabel: string;
      exists: boolean;
      permissions: TPermissionsMap;
    } | null>,
  ) => void;
  handleSavePermissions: () => Promise<void>;
}
