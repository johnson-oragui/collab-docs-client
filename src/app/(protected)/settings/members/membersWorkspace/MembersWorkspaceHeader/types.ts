export interface IMembersWorkspaceHeaderProps {
  tab: 'invitations' | 'memberships';
  setInviteOpen: (value: React.SetStateAction<boolean>) => void;
  setTab: (value: React.SetStateAction<'invitations' | 'memberships'>) => void;
}
