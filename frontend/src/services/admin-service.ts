import { apiClient } from "@/lib/api-client";
import type { PlatformStats } from "@/types/admin";
import type { User } from "@/types/auth";

export async function listUsers(): Promise<User[]> {
  const { data } = await apiClient.get<User[]>("/admin/users");
  return data;
}

export async function suspendUser(userId: number): Promise<User> {
  const { data } = await apiClient.patch<User>(`/admin/users/${userId}/suspend`);
  return data;
}

export async function activateUser(userId: number): Promise<User> {
  const { data } = await apiClient.patch<User>(`/admin/users/${userId}/activate`);
  return data;
}

export async function getStats(): Promise<PlatformStats> {
  const { data } = await apiClient.get<PlatformStats>("/admin/stats");
  return data;
}
