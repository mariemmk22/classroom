export interface PlatformStats {
  total_users: number;
  by_role: Record<string, number>;
  suspended_count: number;
}
