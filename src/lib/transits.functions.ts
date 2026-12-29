import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";

import { computeTransits } from "./astro/transits.server";
import type { TransitSnapshot } from "./astro/types";

/**
 * Public: planetary positions for this very moment. The instant comes from the server
 * clock in UT, never from the visitor's device, and the answer is never cached.
 */
export const getCurrentTransits = createServerFn({ method: "POST" }).handler(
  async (): Promise<TransitSnapshot> => {
    setResponseHeader("Cache-Control", "no-store");
    return computeTransits(Date.now());
  },
);
