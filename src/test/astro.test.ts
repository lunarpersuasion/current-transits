import { describe, expect, it } from "vitest";

import { aspectedSign, aspectRules, computeAspects } from "@/lib/astro/aspects";
import { nakshatraName, PLANET_IDS, signName } from "@/lib/astro/constants";
import { formatDms, nakshatraOf, signIndex } from "@/lib/astro/derive";
import { classifyMotion } from "@/lib/astro/motion";
import { formatUtDate, formatUtStamp, formatUtTime, julianDay } from "@/lib/astro/time";

const sign = (name: string) => {
  for (let i = 0; i < 12; i++) if (signName(i) === name) return i;
  throw new Error(name);
};

describe("Graha Drishti", () => {
  it("gives each planet its traditional aspects", () => {
    expect(aspectRules()).toEqual({
      sun: [7],
      moon: [7],
      mars: [4, 7, 8],
      mercury: [7],
      jupiter: [5, 7, 9],
      venus: [7],
      saturn: [3, 7, 10],
      rahu: [7],
      ketu: [7],
    });
  });

  it("counts signs from the planet's own sign: Mars in Aries aspects Cancer, Libra, Scorpio", () => {
    const [mars] = computeAspects([{ id: "mars", sign: sign("Aries") }]);
    expect(mars?.aspects.map((a) => signName(a.sign))).toEqual(["Cancer", "Libra", "Scorpio"]);
  });

  it("Jupiter in Gemini aspects Libra, Sagittarius, Aquarius", () => {
    const [jupiter] = computeAspects([{ id: "jupiter", sign: sign("Gemini") }]);
    expect(jupiter?.aspects.map((a) => signName(a.sign))).toEqual([
      "Libra",
      "Sagittarius",
      "Aquarius",
    ]);
  });

  it("Saturn in Pisces aspects Taurus, Virgo, Sagittarius", () => {
    const [saturn] = computeAspects([{ id: "saturn", sign: sign("Pisces") }]);
    expect(saturn?.aspects.map((a) => signName(a.sign))).toEqual(["Taurus", "Virgo", "Sagittarius"]);
  });

  it("lists every aspect, with the planets in the receiving sign or none", () => {
    const groups = computeAspects([
      { id: "sun", sign: sign("Aries") },
      { id: "moon", sign: sign("Libra") },
      { id: "mars", sign: sign("Aries") },
      { id: "venus", sign: sign("Libra") },
    ]);
    expect(groups.map((g) => g.planet)).toEqual(["sun", "moon", "mars", "venus"]);
    expect(groups[0]?.aspects).toEqual([{ count: 7, sign: sign("Libra"), occupants: ["moon", "venus"] }]);
    expect(groups[2]?.aspects).toEqual([
      { count: 4, sign: sign("Cancer"), occupants: [] },
      { count: 7, sign: sign("Libra"), occupants: ["moon", "venus"] },
      { count: 8, sign: sign("Scorpio"), occupants: [] },
    ]);
  });

  it("covers all nine planets and can switch the nodes to another convention", () => {
    const all = PLANET_IDS.map((id, i) => ({ id, sign: i }));
    expect(computeAspects(all)).toHaveLength(9);
    const alt = computeAspects(all, aspectRules("jupiterLike"));
    expect(alt.find((g) => g.planet === "rahu")?.aspects.map((a) => a.count)).toEqual([5, 7, 9]);
    expect(alt.find((g) => g.planet === "sun")?.aspects.map((a) => a.count)).toEqual([7]);
  });

  it("wraps around the zodiac", () => {
    expect(aspectedSign(sign("Pisces"), 7)).toBe(sign("Virgo"));
    expect(aspectedSign(sign("Capricorn"), 10)).toBe(sign("Libra"));
  });
});

describe("Signs, nakshatras and padas", () => {
  it("uses 27 nakshatras of 13°20′ with four padas of 3°20′", () => {
    expect(nakshatraName(nakshatraOf(0).index)).toBe("Ashwini");
    expect(nakshatraOf(0).pada).toBe(1);
    expect(nakshatraOf(3.34).pada).toBe(2);
    expect(nakshatraName(nakshatraOf(13.34).index)).toBe("Bharani");
    expect(nakshatraName(nakshatraOf(131.8).index)).toBe("Magha");
    expect(nakshatraOf(131.8).pada).toBe(4);
    expect(nakshatraName(nakshatraOf(359.99).index)).toBe("Revati");
    expect(nakshatraOf(359.99).pada).toBe(4);
  });

  it("puts 30° at the start of the next sign and formats degrees, minutes, seconds", () => {
    expect(signName(signIndex(29.9999))).toBe("Aries");
    expect(signName(signIndex(30))).toBe("Taurus");
    expect(signName(signIndex(359.9))).toBe("Pisces");
    expect(formatDms(8.4042)).toBe("08°24′15″");
    expect(formatDms(29.99999)).toBe("29°59′59″");
  });
});

describe("Motion", () => {
  const backwards = { speed: -0.1, speedBefore: -0.2, speedAfter: -0.05 };
  it("never calls the Sun or Moon retrograde", () => {
    expect(classifyMotion("sun", backwards)).toBe("direct");
    expect(classifyMotion("moon", backwards)).toBe("direct");
  });
  it("reads direct and retrograde from the speed", () => {
    expect(classifyMotion("mercury", backwards)).toBe("retrograde");
    expect(classifyMotion("mercury", { speed: 1.2, speedBefore: 1.1, speedAfter: 1.3 })).toBe("direct");
  });
  it("calls a planet stationary when it turns within the window", () => {
    expect(classifyMotion("saturn", { speed: -0.001, speedBefore: -0.004, speedAfter: 0.002 })).toBe("stationary");
    expect(classifyMotion("saturn", { speed: 0.001, speedBefore: -0.002, speedAfter: 0.004 })).toBe("stationary");
  });
  it("gives the nodes their real direction and never stationary", () => {
    expect(classifyMotion("rahu", backwards)).toBe("retrograde");
    expect(classifyMotion("ketu", { speed: 0.01, speedBefore: -0.02, speedAfter: 0.03 })).toBe("direct");
  });
});

describe("Universal Time", () => {
  it("shows the same UT text whatever the device's time zone", () => {
    const iso = "2026-12-29T21:19:05.000Z";
    const before = process.env["TZ"];
    for (const tz of ["Pacific/Auckland", "America/Los_Angeles", "Asia/Kolkata"]) {
      process.env["TZ"] = tz;
      expect(formatUtDate(iso)).toBe("Tuesday, 29 December 2026");
      expect(formatUtTime(iso)).toBe("21:19:05 UT");
      expect(formatUtStamp(iso)).toBe("29 Dec 2026, 21:19:05 UT");
    }
    if (before === undefined) delete process.env["TZ"];
    else process.env["TZ"] = before;
  });
  it("converts an instant to the Julian Day", () => {
    expect(julianDay(Date.UTC(2024, 0, 1))).toBe(2460310.5);
    expect(julianDay(Date.UTC(2000, 0, 1, 12))).toBe(2451545);
  });
});
