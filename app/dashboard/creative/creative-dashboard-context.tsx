'use client';

import { createContext, useContext } from 'react';
import { CreativeProfile } from '@/types';

export interface CreativeDashboardContextValue {
  profile: CreativeProfile | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export const CreativeDashboardContext = createContext<CreativeDashboardContextValue | undefined>(undefined);

export function useCreativeDashboard(): CreativeDashboardContextValue {
  const ctx = useContext(CreativeDashboardContext);
  if (!ctx) {
    throw new Error('useCreativeDashboard must be used within the creative dashboard layout');
  }
  return ctx;
}
