import { STATION_WINDOW_DAYS } from "./motion";
import { lahiriAyanamsha, longitudeOf, SWE_BODIES, type SweBody } from "./swisseph/core";
import { getSwissEph } from "./swisseph/runtime.server";
import type { EngineInfo, RawBody, RawTransits } from "./types";

/**
 * The only place planetary positions may come from.
 * An engine receives a moment in UT and returns sidereal (Lahiri) longitudes and speeds
 * for Sun to Saturn and the true lunar node. Everything else is derived from that.
 */
export interface EphemerisEngine {
  info: EngineInfo;
  compute(julianDayUT: number): Promise<RawTransits>;
}

/**
 * Swiss Ephemeris 2.10.03 with its own data files (1800–2400 CE), used under the AGPL:
 * the same engine and settings as the Lunar Persuasion birth chart calculator.
 * Checked against NASA JPL Horizons in src/test/swisseph.test.ts.
 * If it cannot start or the date is not covered it throws: there is no fallback engine.
 */
const swissEphemerisEngine: EphemerisEngine = {
  info: { id: "swisseph", name: "Swiss Ephemeris 2.10.03" },
  async compute(julianDayUT) {
    const swe = await getSwissEph();
    const at = (body: SweBody): RawBody => {
      const now = longitudeOf(swe, julianDayUT, body, "sidereal");
      return {
        ...now,
        speedBefore: longitudeOf(swe, julianDayUT - STATION_WINDOW_DAYS, body, "sidereal").speed,
        speedAfter: longitudeOf(swe, julianDayUT + STATION_WINDOW_DAYS, body, "sidereal").speed,
      };
    };
    const bodies = Object.fromEntries(
      (Object.keys(SWE_BODIES) as SweBody[]).map((body) => [body, at(body)]),
    ) as RawTransits["bodies"];
    return { ayanamsha: lahiriAyanamsha(swe, julianDayUT), bodies };
  },
};

export function getEphemerisEngine(): EphemerisEngine {
  return swissEphemerisEngine;
}
