/** Accounts (docs and media) and anonymous visitors (every project). */

import { apiClient } from "./client";
import type { PlatformProject } from "./admin-activity";

export interface AdminAccount {
  project: "docs" | "media";
  id: string;
  email: string;
  name: string;
  role: "admin" | "user";
  is_active: boolean;
  provider: string;
  operations: number;
  created_at: string | null;
  /** The signed-in admin and the bootstrap admin cannot be changed here. */
  is_protected: boolean;
}

export interface Visitor {
  visitor_id: string;
  email: string | null;
  projects: PlatformProject[];
  pageviews: number;
  operations: number;
  device: string;
  browser: string;
  first_seen: string;
  last_seen: string;
}

interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  total_pages: number;
}

export interface UserSummary {
  days: number;
  admins: number;
  visitors: number;
  /** accounts is null when the project's API cannot be reached */
  projects: { project: "docs" | "media" | "qr"; accounts: number | null; visitors: number }[];
}

export const adminUsersApi = {
  summary: async (): Promise<UserSummary> => {
    const { data } = await apiClient.get<UserSummary>("/admin/users/summary");
    return data;
  },

  accounts: async (params: { project?: "docs" | "media"; q?: string; page: number }) => {
    const { data } = await apiClient.get<Paged<AdminAccount> & { media_available: boolean }>("/admin/users", {
      params,
    });
    return data;
  },

  visitors: async (params: { project?: PlatformProject; page: number }) => {
    const { data } = await apiClient.get<Paged<Visitor>>("/admin/users/visitors", { params });
    return data;
  },

  updateRole: async (userId: string, role: "admin" | "user"): Promise<void> => {
    await apiClient.patch(`/admin/users/${userId}/role`, { role });
  },

  updateStatus: async (userId: string, isActive: boolean): Promise<void> => {
    await apiClient.patch(`/admin/users/${userId}/status`, { is_active: isActive });
  },

  delete: async (account: AdminAccount): Promise<void> => {
    const path = account.project === "media" ? `media/${account.id}` : account.id;
    await apiClient.delete(`/admin/users/${path}`);
  },
};
