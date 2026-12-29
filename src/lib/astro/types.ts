import type { PlanetId } from "./constants";

/**
 * Data contract between the ephemeris engine, the transit calculation and the page.
 * Full description: docs/calculation-interface.md
 */

/** Used by swisseph/core.ts (shared with the birth chart calculator; unused by transits). */
export interface RawPositions {
  ayanamsha: number | null;
  ascendant: number;
  bodies: Record<Exclude<PlanetId, "ketu">, { longitude: number; speed: number }>;
}

export interface EngineInfo {
  id: string;
  name: string;
}

/** One body as the engine reports it: sidereal (Lahiri) longitude and daily speed, in degrees. */
export interface RawBody {
  longitude: number;
  /** Degrees per day at the moment; negative when moving backwards. */
  speed: number;
  /** Daily speed one station window before and after the moment, to detect stations. */
  speedBefore: number;
  speedAfter: number;
}

/** What the engine returns for a moment. Rahu is the true node; Ketu is derived from it. */
export interface RawTransits {
  /** Lahiri ayanamsha in degrees. */
  ayanamsha: number;
  bodies: Record<Exclude<PlanetId, "ketu">, RawBody>;
}

export type Motion = "direct" | "retrograde" | "stationary";

export interface TransitPlanet {
  id: PlanetId;
  /** Sidereal longitude, 0–360°. */
  longitude: number;
  /** Degrees per day. */
  speed: number;
  /** 0 = Aries … 11 = Pisces. */
  sign: number;
  /** 0–30°. */
  degreeInSign: number;
  /** 0 = Ashwini … 26 = Revati. */
  nakshatra: number;
  /** 1–4. */
  pada: number;
  motion: Motion;
  /** Within the traditional Vedic combustion orb of the Sun. */
  combust: boolean;
}

export interface TransitAspect {
  /** Counted inclusively from the planet's own sign: 7 is the opposite sign. */
  count: number;
  /** Receiving sign, 0 = Aries … 11 = Pisces. */
  sign: number;
  /** Planets in the receiving sign, in the standard planet order. */
  occupants: PlanetId[];
}

export interface PlanetAspects {
  planet: PlanetId;
  /** Sign the aspecting planet occupies. */
  from: number;
  aspects: TransitAspect[];
}

/**
 * Everything the page shows, computed once for a single instant.
 * The chart, the table and the aspect list all read this one object.
 */
export interface TransitSnapshot {
  engine: EngineInfo;
  settings: { zodiac: "sidereal"; ayanamsha: "lahiri"; nodes: "true" };
  /** Instant of calculation in UT: the server clock, or 12:00 UT on a selected date. */
  utc: string;
  julianDayUT: number;
  ayanamshaDegrees: number;
  planets: TransitPlanet[];
  aspects: PlanetAspects[];
}
