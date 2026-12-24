import { LucideProps } from 'lucide-react';
import { ForwardRefExoticComponent, RefAttributes } from 'react';

export interface IMiddleAreaProps {
  navItems: {
    label: string;
    href: string;
    icon: ForwardRefExoticComponent<
      Omit<LucideProps, 'ref'> & RefAttributes<SVGSVGElement>
    >;
  }[];
  isRouteActive: (href: string) => boolean;
  isCollapsed: boolean;
  isOwnerOrAdmin: boolean;
  seatUsage: {
    used: number;
    limit: number;
  };
  onInviteMember?: () => void;
  seatPct: number;
}
