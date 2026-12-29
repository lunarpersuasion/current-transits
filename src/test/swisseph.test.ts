import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

import sweFactory from "swisseph-wasm/wasm/swisseph.js";
import { beforeAll, describe, expect, it } from "vitest";

import { angularSeparation, norm360 } from "@/lib/astro/derive";
import {
  instantiateSwissEph,
  lahiriAyanamsha,
  longitudeOf,
  sweVersion,
  type SweBody,
  type SweModule,
} from "@/lib/astro/swisseph/core";
import { julianDay } from "@/lib/astro/time";
import { computeTransits } from "@/lib/astro/transits.server";

const ARCSECOND = 1 / 3600;
const require = createRequire(import.meta.url);

/**
 * Reference: NASA JPL Horizons, geocentric apparent ecliptic longitude of date
 * (observer table, quantity 31). Independent of Swiss Ephemeris.
 * The first three rows were retrieved 21 Dec 2026, the last on 29 Dec 2026.
 */
const HORIZONS: ReadonlyArray<{ label: string; jd: number; lon: Record<string, number> }> = [
  {
    label: "31 May 1944 06:00 UT",
    jd: 2431241.75,
    lon: {
      sun: 69.6477741, moon: 173.2237792, mercury: 45.2216502, venus: 62.3183897,
      mars: 125.0102805, jupiter: 140.3564387, saturn: 87.4165904,
    },
  },
  {
    label: "4 Jul 1985 19:30 UT",
    jd: 2446251.3125,
    lon: {
      sun: 102.7439011, moon: 312.3834654, mercury: 127.3165176, venus: 58.3745117,
      mars: 106.7598376, jupiter: 315.5834783, saturn: 231.8202103,
    },
  },
  {
    label: "1 Jan 2024 00:00 UT",
    jd: 2460310.5,
    lon: {
      sun: 280.0389812, moon: 155.9921866, mercury: 262.2816922, venus: 242.6122975,
      mars: 267.3083422, jupiter: 35.5823812, saturn: 333.243533,
    },
  },
  {
    label: "29 Dec 2026 21:30 UT",
    jd: 2461404.3958333335,
    lon: {
      sun: 278.1759065, moon: 177.2477038, mercury: 276.5393086, venus: 231.4031494,
      mars: 159.6060785, jupiter: 146.5631907, saturn: 8.256458,
    },
  },
];

let swe: SweModule;

beforeAll(async () => {
  const wasm = await WebAssembly.compile(
    readFileSync(require.resolve("swisseph-wasm/wasm/swisseph.wasm")),
  );
  const file = readFileSync(require.resolve("swisseph-wasm/wasm/swisseph.data"));
  const data = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength);
  swe = await instantiateSwissEph(sweFactory, wasm, data as ArrayBuffer);
});

describe("Swiss Ephemeris engine", () => {
  it("is Swiss Ephemeris 2.10.03", () => {
    expect(sweVersion(swe)).toBe("2.10.03");
  });

  for (const ref of HORIZONS) {
    it(`matches JPL Horizons within one arcsecond on ${ref.label}`, () => {
      for (const [body, expected] of Object.entries(ref.lon)) {
        const { longitude } = longitudeOf(swe, ref.jd, body as SweBody, "tropical");
        expect(angularSeparation(longitude, expected), body).toBeLessThan(ARCSECOND);
      }
    });
  }

  it("uses the Lahiri ayanamsha: 23°39′ in mid-1985 and 23°51′ at the start of 2000", () => {
    expect(lahiriAyanamsha(swe, 2446251.3125)).toBeCloseTo(23 + 39.3 / 60, 2);
    expect(lahiriAyanamsha(swe, 2451544.5)).toBeCloseTo(23 + 51.4 / 60, 2);
  });

  it("returns sidereal longitudes: tropical minus the ayanamsha", () => {
    const jd = 2460310.5;
    const ayanamsha = lahiriAyanamsha(swe, jd);
    for (const body of ["sun", "moon", "saturn", "rahu"] as const) {
      const tropical = longitudeOf(swe, jd, body, "tropical").longitude;
      const sidereal = longitudeOf(swe, jd, body, "sidereal").longitude;
      // Within 20″: the library removes nutation from sidereal positions.
      expect(angularSeparation(sidereal, norm360(tropical - ayanamsha)), body).toBeLessThan(
        20 * ARCSECOND,
      );
    }
  });

  it("gives the true node, moving backwards and within 2° of the mean node", () => {
    const jd = 2446251.3125;
    const node = longitudeOf(swe, jd, "rahu", "tropical");
    const T = (jd - 2451545) / 36525;
    const meanNode = norm360(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T);
    expect(node.speed).toBeLessThan(0);
    expect(angularSeparation(node.longitude, meanNode)).toBeLessThan(2);
    expect(angularSeparation(node.longitude, meanNode)).toBeGreaterThan(0.01);
  });

  it("refuses dates outside the Swiss Ephemeris data files instead of falling back", () => {
    expect(() => longitudeOf(swe, julianDay(Date.UTC(1500, 0, 1)), "moon", "sidereal")).toThrow();
  });
});

describe("Transit snapshot from the connected engine", () => {
  // Runs the real server path, including loading the engine's files.
  // Expected placements: JPL Horizons longitudes above minus the Lahiri ayanamsha (24°11′).
  it("places the planets for 1 Jan 2024 00:00 UT", async () => {
    const snapshot = await computeTransits(Date.UTC(2024, 0, 1));
    expect(snapshot.utc).toBe("2024-01-01T00:00:00.000Z");
    expect(snapshot.julianDayUT).toBe(2460310.5);
    expect(snapshot.ayanamshaDegrees).toBeCloseTo(24 + 11.3 / 60, 2);
    const get = (id: string) => snapshot.planets.find((p) => p.id === id)!;
    const signs = Object.fromEntries(snapshot.planets.map((p) => [p.id, p.sign]));
    expect(signs).toEqual({
      sun: 8, // Sagittarius
      moon: 4, // Leo
      mars: 8, // Sagittarius
      mercury: 7, // Scorpio
      jupiter: 0, // Aries
      venus: 7, // Scorpio
      saturn: 10, // Aquarius
      rahu: 11, // Pisces
      ketu: 5, // Virgo
    });
    expect(get("moon").nakshatra).toBe(9); // Magha
    expect(get("moon").pada).toBe(4);
    expect(get("sun").degreeInSign).toBeCloseTo(280.0389812 - snapshot.ayanamshaDegrees - 240, 2);
    expect(get("ketu").longitude).toBeCloseTo(norm360(get("rahu").longitude + 180), 9);
    // Jupiter turned direct on 31 Dec 2023, less than a day earlier.
    expect(get("jupiter").motion).toBe("stationary");
    expect(get("saturn").motion).toBe("direct");
    expect(get("sun").motion).toBe("direct");
    expect(get("moon").motion).toBe("direct");
  });

  it("shows Mercury retrograde on 20 Dec 2023 and direct on 20 Jan 2024", async () => {
    const mercury = async (ms: number) =>
      (await computeTransits(ms)).planets.find((p) => p.id === "mercury")!.motion;
    expect(await mercury(Date.UTC(2023, 11, 20))).toBe("retrograde");
    expect(await mercury(Date.UTC(2024, 0, 20))).toBe("direct");
  });

  it("uses one set of positions for the planets and the aspects", async () => {
    const snapshot = await computeTransits(Date.UTC(2024, 0, 1));
    for (const group of snapshot.aspects) {
      expect(group.from).toBe(snapshot.planets.find((p) => p.id === group.planet)!.sign);
    }
    // Saturn in Aquarius: 3rd Aries (Jupiter), 7th Leo (Moon), 10th Scorpio (Mercury, Venus).
    const saturn = snapshot.aspects.find((g) => g.planet === "saturn")!;
    expect(saturn.aspects).toEqual([
      { count: 3, sign: 0, occupants: ["jupiter"] },
      { count: 7, sign: 4, occupants: ["moon"] },
      { count: 10, sign: 7, occupants: ["mercury", "venus"] },
    ]);
  });
});
