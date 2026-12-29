import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";

import { utcMsForTransitDate } from "./astro/time";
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

const transitDateSchema = z.string().transform((date) => ({
  utcMs: utcMsForTransitDate(date),
}));

/**
 * Public: planetary positions at 12:00 UT on a selected calendar date. The date is
 * validated on the server and the response is never cached.
 */
export const getTransitsForDate = createServerFn({ method: "POST" })
  .inputValidator((date: string) => transitDateSchema.parse(date))
  .handler(async ({ data }): Promise<TransitSnapshot> => {
    setResponseHeader("Cache-Control", "no-store");
    return computeTransits(data.utcMs);
  });
