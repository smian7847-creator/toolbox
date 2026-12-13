/**
 * Platform activity API client — events from docs, media, QR and the hub.
 */

import { apiClient } from "./client";

export type PlatformProject = "docs" | "media" | "qr" | "hub";
export type ActivityRange = "24h" | "7d" | "30d" | "90d";

export interface ProjectSummary {
  project: PlatformProject;
  events: number;
  visitors: number;
  failures: number;
  last_event_at: string | null;
}

export interface EventTypeCount {
  project: PlatformProject;
  event_type: string;
  count: number;
  failures: number;
}

export interface ActivityItem {
  id: string;
  created_at: string | null;
  project: PlatformProject;
  event_type: string;
  status: "success" | "failed" | null;
  actor_email: string | null;
  visitor_id: string | null;
  path: string | null;
  ip_address: string | null;
  user_agent: string | null;
  metadata: Record<string, string | number | boolean | null>;
}

export interface ActivityResponse {
  range: ActivityRange;
  since: string;
  projects: ProjectSummary[];
  event_types: EventTypeCount[];
  daily: { day: string; project: PlatformProject; count: number }[];
  items: ActivityItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export const adminActivityApi = {
  list: async (params: {
    range: ActivityRange;
    project?: PlatformProject;
    event_type?: string;
    status?: "success" | "failed";
    q?: string;
    page?: number;
    page_size?: number;
  }): Promise<ActivityResponse> => {
    const { data } = await apiClient.get<ActivityResponse>("/admin/activity", { params });
    return data;
  },
};
