/** Every tool on the platform with its usage. */

import { apiClient } from "./client";

type Project = "docs" | "media" | "qr";

export interface AdminTool {
  id: string;
  project: Project;
  name: string;
  category: string;
  /** Public address from the site root, e.g. /qr/create?type=wifi */
  url: string;
  runs: number;
  completed: number;
  failed: number;
  success_rate: number | null;
  avg_seconds: number | null;
  last_used_at: string | null;
}

export interface AdminToolsResponse {
  days: number;
  projects: {
    project: Project;
    tools: number;
    used: number;
    runs: number;
    failed: number;
    success_rate: number | null;
  }[];
  tools: AdminTool[];
}

export const adminToolsApi = {
  list: async (days: number): Promise<AdminToolsResponse> => {
    const { data } = await apiClient.get<AdminToolsResponse>("/admin/tools", { params: { days } });
    return data;
  },
};
