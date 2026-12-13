import type { Metadata } from "next";
import { TOOL_BY_ID } from "@/config/tools";
import type { ProcessingTool } from "@/types/api";
import { TOOL_CONTENT } from "./tool-content";
import { OG_IMAGE } from "./site";

/** Title, description, canonical link and share card for one tool page. */
export function toolMetadata(id: ProcessingTool): Metadata {
  const tool = TOOL_BY_ID[id];
  const content = TOOL_CONTENT[id];
  const title = content?.title ?? tool.name;
  const description = content?.description ?? tool.description;
  return {
    title,
    description,
    alternates: { canonical: tool.route },
    openGraph: { type: "website", url: tool.route, title, description, images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE.url] },
  };
}
