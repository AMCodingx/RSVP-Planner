export interface DashboardStats {
  totalGuests: number;
  confirmedGuests: number;
  pendingGuests: number;
  declinedGuests: number;
  adultGuests: number;
  childGuests: number;
  responseRate: number;
  totalGroups: number;
  totalCouples: number;
}

export interface RecentActivity {
  recentGuests: unknown[];
  recentGroups: unknown[];
}
