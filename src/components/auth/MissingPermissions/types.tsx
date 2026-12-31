export interface IMissingPermissionsPayload {
  message?: string;
  statusCode?: number;
  source?: string;
}
export interface IMissingPermissionsModalProps {
  /** Optional controlled open state (for rendering directly on login pages). */
  open?: boolean;
  message?: string;
  onClose?: () => void;
  onRetry?: () => void | Promise<void>;
  onSignOut?: () => void | Promise<void>;
}
