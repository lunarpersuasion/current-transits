import { PLANET_ABBR, PLANET_NAMES, signName } from "@/lib/astro/constants";
import { formatDms } from "@/lib/astro/derive";
import { formatUtDate, formatUtTime } from "@/lib/astro/time";
import type { TransitSnapshot } from "@/lib/astro/types";

/** Fixed South Indian layout: sign index -> [column, row] on a 4 × 4 grid. Pisces is top left. */
const CELL: ReadonlyArray<readonly [number, number]> = [
  [2, 1], // Aries
  [3, 1], // Taurus
  [4, 1], // Gemini
  [4, 2], // Cancer
  [4, 3], // Leo
  [4, 4], // Virgo
  [3, 4], // Libra
  [2, 4], // Scorpio
  [1, 4], // Sagittarius
  [1, 3], // Capricorn
  [1, 2], // Aquarius
  [1, 1], // Pisces
];

/** Transit Rasi chart: signs never move; planets are placed from the snapshot. No Ascendant. */
export function TransitChart({ snapshot }: { snapshot: TransitSnapshot }) {
  return (
    <div
      role="group"
      aria-label="South Indian transit chart"
      className="mx-auto grid aspect-square w-full max-w-[36rem] grid-cols-4 grid-rows-4 border-2 border-primary bg-card"
    >
      {CELL.map(([col, row], sign) => {
        const planets = snapshot.planets.filter((p) => p.sign === sign);
        return (
          <div
            key={sign}
            data-testid={`sign-${signName(sign)}`}
            style={{ gridColumn: col, gridRow: row }}
            className="flex min-h-0 min-w-0 flex-col overflow-hidden border border-primary/60 p-1 sm:p-2"
          >
            <div className="flex items-baseline justify-between gap-1 text-[0.55rem] font-medium uppercase tracking-wider text-muted-foreground sm:text-[0.7rem]">
              <span className="truncate">{signName(sign)}</span>
              <span className="shrink-0 text-gold-deep">{sign + 1}</span>
            </div>
            <ul className="mt-0.5 flex flex-wrap content-start gap-x-1.5 gap-y-px text-[0.68rem] leading-tight sm:gap-x-2.5 sm:text-[0.8rem] sm:leading-snug">
              {planets.map((p) => (
                <li
                  key={p.id}
                  className="whitespace-nowrap"
                  title={`${PLANET_NAMES[p.id]} ${formatDms(p.degreeInSign)} ${signName(sign)}`}
                >
                  <span className="font-semibold">{PLANET_ABBR[p.id]}</span>
                  {p.motion === "retrograde" ? (
                    <span className="text-gold-deep" aria-label="retrograde">
                      ℞
                    </span>
                  ) : null}
                  {p.motion === "stationary" ? (
                    <span className="text-gold-deep" aria-label="stationary">
                      <sup>S</sup>
                    </span>
                  ) : null}
                  <span className="hidden tabular-nums text-muted-foreground sm:inline">
                    {" "}
                    {formatDms(p.degreeInSign, false)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
      <div
        style={{ gridColumn: "2 / span 2", gridRow: "2 / span 2" }}
        className="flex flex-col items-center justify-center gap-1 p-3 text-center"
      >
        <p className="font-display text-xl font-normal uppercase sm:text-2xl">{"\n"}</p>
        <p className="text-xs sm:text-sm">{formatUtDate(snapshot.utc)}</p>
        <p className="text-xs tabular-nums sm:text-sm">{formatUtTime(snapshot.utc)}</p>
        <p className="mt-1 text-[0.65rem] font-medium uppercase tracking-[0.2em] text-muted-foreground sm:text-xs">
          {"\n"}
        </p>
      </div>
    </div>
  );
}

export function ChartLegend() {
  return (
    <p className="mx-auto mt-4 max-w-[36rem] text-center text-xs leading-relaxed text-muted-foreground">
      {(Object.keys(PLANET_ABBR) as Array<keyof typeof PLANET_ABBR>).map((id, i) => (
        <span key={id}>
          {i > 0 ? " · " : ""}
          <span className="font-semibold text-foreground">{PLANET_ABBR[id]}</span> {PLANET_NAMES[id]}
        </span>
      ))}
      {" ·\u00a0\n"}
      <span className="font-semibold text-gold-deep">℞</span>{"\u00a0"}Retrograde
      {" · "}
      <span className="font-semibold text-gold-deep">S</span>{"\u00a0"}Stationary
    </p>
  );
}
