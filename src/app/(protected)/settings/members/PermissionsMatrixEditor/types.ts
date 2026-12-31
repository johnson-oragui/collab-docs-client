import { TPermissionsMap } from '../types';

export interface IPermissionsMatrixEditorProps {
  permissions: TPermissionsMap;
  onChange: (next: TPermissionsMap) => void;
  disabled?: boolean;
}
