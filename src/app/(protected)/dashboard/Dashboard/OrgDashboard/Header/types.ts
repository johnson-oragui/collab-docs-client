export interface IHeaderProps {
  userName: string;
  isOwnerOrAdmin: boolean;
  onInviteMember: (() => void) | undefined;
  onCreateDoc: (() => void) | undefined;
}
