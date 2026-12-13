/** PDF jobs, media downloads and QR codes in one list. */

import { apiClient } from "./client";

type Project = "docs" | "media" | "qr";
export type OperationStatus = "pending" | "processing" | "completed" | "failed" | "cancelled";

export interface Operation {
  project: Project;
  id: string;
  tool: string;
  tool_name: string;
  status: OperationStatus;
  progress: number | null;
  name: string | null;
  size_bytes: number | null;
  error: string | null;
  actor_email: string | null;
  visitor_id: string | null;
  duration_seconds: number | null;
  created_at: string;
  can_retry: boolean;
  can_delete: boolean;
}

export interface OperationStats {
  total: number;
  completed: number;
  failed: number;
  active: number;
  output_bytes: number;
  success_rate: number | null;
}

export interface OperationsResponse {
  total_stats: OperationStats;
  projects: (OperationStats & { project: Project })[];
  media_available: boolean;
  items: Operation[];
  total: number;
  page: number;
  total_pages: number;
}

export const adminOperationsApi = {
  list: async (params: {
    project?: Project;
    status?: string;
    tool?: string;
    q?: string;
    page: number;
    page_size: number;
  }): Promise<OperationsResponse> => {
    const { data } = await apiClient.get<OperationsResponse>("/admin/operations", { params });
    return data;
  },

  delete: async (op: Operation): Promise<void> => {
    await apiClient.delete(`/admin/operations/${op.project}/${op.id}`);
  },

  retry: async (op: Operation): Promise<void> => {
    await apiClient.post(`/admin/operations/${op.project}/${op.id}/retry`);
  },
};
