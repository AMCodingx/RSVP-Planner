import { useQuery } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import type { DashboardStats, RecentActivity } from '../types';

export function useDashboardStats() {
  const stats = useQuery(api.dashboard.getStats) as DashboardStats | undefined;
  
  return {
    stats,
    isLoading: stats === undefined,
    hasGuests: (stats?.totalGuests ?? 0) > 0,
  };
}

export function useRecentActivity() {
  const activity = useQuery(api.dashboard.getRecentActivity) as RecentActivity | undefined;
  
  return {
    activity,
    isLoading: activity === undefined,
    recentGuests: activity?.recentGuests ?? [],
    recentGroups: activity?.recentGroups ?? [],
  };
}
