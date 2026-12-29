import type { PlanetId } from "./constants";
import type { Motion } from "./types";

/** Traditional Vedic combustion orbs, in degrees from the Sun. */
export function combustionOrb(id: PlanetId, motion: Motion): number | null {
  switch (id) {
    case "moon":
      return 12;
    case "mars":
      return 17;
    case "mercury":
      return motion === "retrograde" ? 12 : 14;
    case "jupiter":
      return 11;
    case "venus":
      return motion === "retrograde" ? 8 : 10;
    case "saturn":
      return 15;
    case "sun":
    case "rahu":
    case "ketu":
      return null;
  }
}

/** Shortest distance between two zodiac longitudes, in degrees. */
export function angularSeparation(a: number, b: number): number {
  return Math.abs(((a - b + 540) % 360) - 180);
}

/** Whether a planet is within its traditional combustion orb of the Sun. */
export function isCombust(
  id: PlanetId,
  longitude: number,
  sunLongitude: number,
  motion: Motion,
): boolean {
  const orb = combustionOrb(id, motion);
  return orb !== null && angularSeparation(longitude, sunLongitude) <= orb;
}
