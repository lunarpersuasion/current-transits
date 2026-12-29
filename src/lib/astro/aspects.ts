import { PLANET_IDS, type PlanetId } from "./constants";
import type { PlanetAspects } from "./types";

/**
 * Graha Drishti: sign-based aspects, counted inclusively from the planet's own sign
 * (the 7th is the opposite sign). No degrees or orbs are involved.
 */
export type AspectRules = Record<PlanetId, readonly number[]>;

/**
 * Convention for the nodes' aspects. Add an entry here to support another tradition
 * (for example 5th, 7th and 9th), then select it in ASPECT_SETTINGS.
 */
export const NODE_ASPECT_CONVENTIONS = {
  seventhOnly: [7],
  jupiterLike: [5, 7, 9],
} as const satisfies Record<string, readonly number[]>;
export type NodeAspectConvention = keyof typeof NODE_ASPECT_CONVENTIONS;

/** The one setting that decides which aspects Rahu and Ketu cast. */
export const ASPECT_SETTINGS: { nodeConvention: NodeAspectConvention } = {
  nodeConvention: "seventhOnly",
};

export function aspectRules(
  nodeConvention: NodeAspectConvention = ASPECT_SETTINGS.nodeConvention,
): AspectRules {
  const nodes = NODE_ASPECT_CONVENTIONS[nodeConvention];
  return {
    sun: [7],
    moon: [7],
    mars: [4, 7, 8],
    mercury: [7],
    jupiter: [5, 7, 9],
    venus: [7],
    saturn: [3, 7, 10],
    rahu: nodes,
    ketu: nodes,
  };
}

/** Sign reached by counting `count` signs from `fromSign`, the starting sign being 1. */
export function aspectedSign(fromSign: number, count: number): number {
  return (((fromSign + count - 1) % 12) + 12) % 12;
}

/** Ordinal label for an aspect count: 3 -> "3rd". */
export function ordinal(count: number): string {
  if (count === 1) return "1st";
  if (count === 2) return "2nd";
  if (count === 3) return "3rd";
  return `${count}th`;
}

/**
 * Every aspect cast by every planet, including those falling on empty signs.
 * `placements` is the same list of planets and signs that fills the chart and the table.
 */
export function computeAspects(
  placements: ReadonlyArray<{ id: PlanetId; sign: number }>,
  rules: AspectRules = aspectRules(),
): PlanetAspects[] {
  const signOf = new Map(placements.map((p) => [p.id, p.sign]));
  return PLANET_IDS.flatMap((planet) => {
    const from = signOf.get(planet);
    if (from === undefined) return [];
    return [
      {
        planet,
        from,
        aspects: rules[planet].map((count) => {
          const sign = aspectedSign(from, count);
          return {
            count,
            sign,
            occupants: PLANET_IDS.filter((other) => signOf.get(other) === sign),
          };
        }),
      },
    ];
  });
}
