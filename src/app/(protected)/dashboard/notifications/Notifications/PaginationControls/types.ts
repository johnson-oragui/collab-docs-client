import { IGQLPaginationMeta } from '@/lib/graphql/notifications';

export interface IPaginationControlsProps {
  meta: IGQLPaginationMeta | null | undefined;
  page: number;
  limit: number;
  disabled?: boolean;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  pageSizeOptions?: number[];
}
