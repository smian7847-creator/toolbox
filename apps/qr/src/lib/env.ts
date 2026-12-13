import { z } from "zod";

/**
 * Centralized, validated access to the frontend's public configuration.
 *
 * Next.js only inlines `process.env.NEXT_PUBLIC_*` references that are
 * written literally (not accessed dynamically/through a loop), so each
 * variable is referenced by its full name below — this file is safe to
 * import from both Server and Client Components.
 *
 * The site is a fully static export with no backend, so everything here is
 * public by definition. Every AdSense value is optional: until they're set,
 * ad slots render as labeled placeholders in development and as nothing in
 * production.
 */
const optionalString = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value ? value : undefined));

const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.url().default("http://localhost:3000"),
  NEXT_PUBLIC_ADSENSE_CLIENT_ID: optionalString.pipe(
    z
      .string()
      .regex(/^ca-pub-\d{10,20}$/, "Expected an AdSense client id like ca-pub-1234567890123456")
      .optional(),
  ),
  NEXT_PUBLIC_ADSENSE_SLOT_HOME_TOP: optionalString,
  NEXT_PUBLIC_ADSENSE_SLOT_HOME_MIDDLE: optionalString,
  NEXT_PUBLIC_ADSENSE_SLOT_CREATE: optionalString,
  NEXT_PUBLIC_ADSENSE_SLOT_CONTENT: optionalString,
});

const parsed = publicEnvSchema.safeParse({
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL || undefined,
  NEXT_PUBLIC_ADSENSE_CLIENT_ID: process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID,
  NEXT_PUBLIC_ADSENSE_SLOT_HOME_TOP: process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME_TOP,
  NEXT_PUBLIC_ADSENSE_SLOT_HOME_MIDDLE: process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME_MIDDLE,
  NEXT_PUBLIC_ADSENSE_SLOT_CREATE: process.env.NEXT_PUBLIC_ADSENSE_SLOT_CREATE,
  NEXT_PUBLIC_ADSENSE_SLOT_CONTENT: process.env.NEXT_PUBLIC_ADSENSE_SLOT_CONTENT,
});

if (!parsed.success) {
  console.error("Invalid public environment configuration:", z.treeifyError(parsed.error));
  throw new Error("Invalid public environment configuration");
}

export const env = parsed.data;
