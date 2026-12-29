# Calculation interface

The page never computes positions. It asks the server for the current moment or a selected
calendar date and draws whatever comes back. The timestamp, the chart, the table and the
aspects all read the same `TransitSnapshot`.

```text
Page open / Refresh Transits
  ──> getCurrentTransits (server function, src/lib/transits.functions.ts)
        Date.now() on the server, UT; response is never cached
        computeTransits(utcMs)          (src/lib/astro/transits.server.ts)
          julianDay                     instant -> Julian Day UT
          EphemerisEngine.compute       Julian Day -> sidereal longitudes, speeds   <-- astronomy
          buildTransits                 signs, nakshatras, padas, motion, combustion, Ketu, aspects
  <── TransitSnapshot (src/lib/astro/types.ts)

Date picker (past or future)
  ──> getTransitsForDate (server function, src/lib/transits.functions.ts)
        YYYY-MM-DD, 1800–2400 CE -> 12:00 UT
        computeTransits(utcMs)    (the same calculation path as above)
  <── TransitSnapshot
```

## TransitSnapshot

| Field | Meaning |
| --- | --- |
| `utc` | Instant of calculation, ISO 8601 in UT |
| `julianDayUT` | The same instant as a Julian Day |
| `ayanamshaDegrees` | Lahiri ayanamsha at that instant |
| `planets` | Nine bodies: longitude, speed, sign, degree in sign, nakshatra, pada, motion, combust |
| `aspects` | For each planet: its sign and every aspect it casts, with the planets in each receiving sign |

## EphemerisEngine (src/lib/astro/engine.server.ts)

`compute(julianDayUT)` returns the Lahiri ayanamsha and, for Sun to Saturn and the true
node (Rahu), the sidereal longitude, the daily speed, and the daily speed one station
window before and after. Ketu is always Rahu + 180°.

### Connected engine: Swiss Ephemeris

The files in src/lib/astro/swisseph are the engine of the Lunar Persuasion Vedic Birth
Chart Calculator, copied unchanged.

- Swiss Ephemeris 2.10.03 (C library compiled to WebAssembly, npm `swisseph-wasm`) with its
  own planet and Moon data files for 1800–2400 CE. Licence: AGPL-3.0-or-later.
- Calls: `swe_set_sid_mode(SE_SIDM_LAHIRI)`, `swe_calc_ut` with
  `SEFLG_SWIEPH | SEFLG_SPEED | SEFLG_SIDEREAL` for Sun to Saturn and `SE_TRUE_NODE`,
  `swe_get_ayanamsa_ut` for the ayanamsha.
- No fallback: if the library cannot start, or a date is outside the data files, the
  request fails and the page shows an error instead of positions.
- The data files are embedded by `bun scripts/build-ephemeris-data.mjs`.
- Verification: src/test/swisseph.test.ts compares positions with NASA JPL Horizons
  (apparent geocentric ecliptic longitude) for dates in 1944, 1985, 2024 and 2026 to
  within one arcsecond.

## Derivations (pure functions, src/lib/astro)

- `derive.ts`: sign, degree in sign, nakshatra (27 × 13°20′) and pada (4 × 3°20′).
- `motion.ts`: Sun and Moon always direct; Rahu and Ketu follow the true node's direction;
  Mercury to Saturn are stationary when they change direction within
  `STATION_WINDOW_DAYS` (one day) before or after the instant.
- `combustion.ts`: combustion by shortest angular distance from the Sun, using traditional
  Vedic orbs: Moon 12°, Mars 17°, Mercury 14° (12° retrograde), Jupiter 11°,
  Venus 10° (8° retrograde), Saturn 15°. Sun, Rahu and Ketu are never combust.
- `aspects.ts`: Graha Drishti by whole signs. Rahu and Ketu's aspects come from
  `ASPECT_SETTINGS.nodeConvention`, one of `NODE_ASPECT_CONVENTIONS`.

## Extending

Ingresses, nakshatra changes, exact transit times and conjunctions all call
`computeTransits` or the engine with other instants; none needs a second calculation path.
The date picker uses `getTransitsForDate`, which validates a calendar date and calculates
it at 12:00 UT within the ephemeris data range (1800–2400 CE).
