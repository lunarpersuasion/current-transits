import { buildTransits } from "./build-transits";
import { getEphemerisEngine } from "./engine.server";
import { julianDay } from "./time";
import type { TransitSnapshot } from "./types";

/**
 * Backend calculation entry point: an instant in UT in, the complete transit snapshot out.
 * See docs/calculation-interface.md. Future features (ingresses, nakshatra changes,
 * historical dates) call this or the engine with other instants.
 */
export async function computeTransits(utcMs: number): Promise<TransitSnapshot> {
  if (!Number.isFinite(utcMs)) throw new Error("Invalid instant.");
  const julianDayUT = julianDay(utcMs);
  const engine = getEphemerisEngine();
  const raw = await engine.compute(julianDayUT);
  return buildTransits({ raw, engine: engine.info, utcMs, julianDayUT });
}
