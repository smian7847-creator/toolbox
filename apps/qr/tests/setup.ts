import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

// Vitest doesn't auto-detect Testing Library's Jest-style globals, so
// unmount/cleanup after every test explicitly — otherwise DOM from one
// test's render() leaks into the next.
afterEach(() => {
  cleanup();
});

// Vitest doesn't load `.env.local` the way `next dev`/`next build` do; the
// only required value has a default, so nothing else needs faking here.
process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";
