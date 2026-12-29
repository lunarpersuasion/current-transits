import { computeAspects } from "./aspects";
import { isCombust } from "./combustion";
import { PLANET_IDS, type PlanetId } from "./constants";
import { degreeInSign, nakshatraOf, norm360, signIndex } from "./derive";
import { classifyMotion } from "./motion";
import type { EngineInfo, RawBody, RawTransits, TransitPlanet, TransitSnapshot } from "./types";

/**
 * Turns the engine's longitudes for one instant into everything the page shows.
 * Pure: no astronomy and no clock. Signs, nakshatras, padas, motion and aspects are
 * all derived here from the same positions, including combustion from the Sun.
 */
export function buildTransits(input: {
  raw: RawTransits;
  engine: EngineInfo;
  utcMs: number;
  julianDayUT: number;
}): TransitSnapshot {
  const rahu = input.raw.bodies.rahu;
  // Ketu is always the point exactly opposite true Rahu, moving at the same speed.
  const ketu: RawBody = { ...rahu, longitude: norm360(rahu.longitude + 180) };
  const bodies: Record<PlanetId, RawBody> = { ...input.raw.bodies, ketu };
  const sunLongitude = norm360(bodies.sun.longitude);

  const planets: TransitPlanet[] = PLANET_IDS.map((id) => {
    const body = bodies[id];
    const longitude = norm360(body.longitude);
    const nakshatra = nakshatraOf(longitude);
    const motion = classifyMotion(id, body);
    return {
      id,
      longitude,
      speed: body.speed,
      sign: signIndex(longitude),
      degreeInSign: degreeInSign(longitude),
      nakshatra: nakshatra.index,
      pada: nakshatra.pada,
      motion,
      combust: isCombust(id, longitude, sunLongitude, motion),
    };
  });

  return {
    engine: input.engine,
    settings: { zodiac: "sidereal", ayanamsha: "lahiri", nodes: "true" },
    utc: new Date(input.utcMs).toISOString(),
    julianDayUT: input.julianDayUT,
    ayanamshaDegrees: input.raw.ayanamsha,
    planets,
    aspects: computeAspects(planets),
  };
}
