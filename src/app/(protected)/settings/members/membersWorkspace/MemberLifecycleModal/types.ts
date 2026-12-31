export interface IMemberLifecycleModalProps {
  lifecycleModal: {
    action: 'suspend' | 'unsuspend' | 'remove';
    membershipId: string;
    memberLabel: string;
  };
  isMutating: boolean;
  reason: string;
  setReason: (value: React.SetStateAction<string>) => void;
  suspendedTill: string;
  setLifecycleModal: (
    value: React.SetStateAction<{
      action: 'suspend' | 'unsuspend' | 'remove';
      membershipId: string;
      memberLabel: string;
    } | null>,
  ) => void;
  setSuspendedTill: (value: React.SetStateAction<string>) => void;
  handleLifecycleSubmit: (e: React.SubmitEvent<Element>) => Promise<void>;
}
