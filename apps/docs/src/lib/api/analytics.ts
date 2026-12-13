/** Traffic and usage for every project. */

import { apiClient } from "./client";
import type { PlatformProject } from "./admin-activity";

export interface UsageSummary {
  active_now: number;
  visitors: number;
  pageviews: number;
  operations: number;
  failed: number;
  success_rate: number | null;
  avg_seconds: number | null;
}

export interface TrendValues {
  visitors: number;
  pageviews: number;
  operations: number;
}

export type TrendPoint = { at: string; all: TrendValues } & Record<PlatformProject, TrendValues>;

export interface Share {
  label: string;
  visitors: number;
  percentage: number;
}

export interface AnalyticsOverview {
  days: number;
  bucket: "hour" | "day";
  total: UsageSummary;
  projects: (UsageSummary & { project: PlatformProject })[];
  trend: TrendPoint[];
  top_tools: { project: PlatformProject; tool: string; name: string; count: number; failed: number }[];
  top_pages: { project: PlatformProject; path: string; pageviews: number; visitors: number }[];
  devices: Share[];
  browsers: Share[];
  registered_users: number;
  ads: { impressions: number; clicks: number };
}

export const analyticsApi = {
  getOverview: async (days: number, project: PlatformProject | null): Promise<AnalyticsOverview> => {
    const { data } = await apiClient.get<AnalyticsOverview>("/admin/analytics/overview", {
      params: {
        days,
        project: project ?? undefined,
        tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
      },
    });
    return data;
  },
};
