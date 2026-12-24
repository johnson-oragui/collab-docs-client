import { SetStateAction } from 'react';
import { IDashboardDoc } from '../types';

export interface IDocumentsControlsCardProps {
  setActiveTab: (value: SetStateAction<'all' | 'mine' | 'governance'>) => void;
  activeTab: 'all' | 'mine' | 'governance';
  isOwnerOrAdmin: boolean;
  setQuery: (value: SetStateAction<string>) => void;
  filteredDocs: IDashboardDoc[];
  query: string;
}
