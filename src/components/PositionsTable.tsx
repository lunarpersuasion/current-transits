import { nakshatraName, PLANET_NAMES, signName } from "@/lib/astro/constants";
import { formatDms } from "@/lib/astro/derive";
import type { Motion, TransitSnapshot } from "@/lib/astro/types";

function MotionStatus({ motion }: { motion: Motion }) {
  if (motion === "direct") return null;
  const label = motion === "retrograde" ? "Retrograde" : "Stationary";
  return (
    <span className="font-semibold text-gold-deep" aria-label={label} title={label}>
      {motion === "retrograde" ? "Rx" : "S"}
    </span>
  );
}

function CombustStatus({ combust }: { combust: boolean }) {
  if (!combust) return null;
  return (
    <span className="font-semibold text-gold-deep" aria-label="Combust" title="Combust">
      C
    </span>
  );
}

/** The same planets that fill the chart, as a table (wide screens) or a list (phones). */
export function PositionsTable({ snapshot }: { snapshot: TransitSnapshot }) {
  return (
    <>
      <div className="hidden border border-border bg-card sm:block">
        <table className="w-full border-collapse text-left text-[0.95rem]">
          <thead>
            <tr className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
              <th scope="col" className="px-4 py-3 font-medium">Planet</th>
              <th
                scope="col"
                className="w-14 px-2 py-3 text-center font-medium"
                aria-label="Retrograde or stationary"
              >
                Rx / S
              </th>
              <th
                scope="col"
                className="w-10 px-2 py-3 text-center font-medium"
                aria-label="Combust"
              >
                C
              </th>
              <th scope="col" className="px-4 py-3 font-medium">Zodiac Sign</th>
              <th scope="col" className="px-4 py-3 font-medium">Exact Degree</th>
              <th scope="col" className="px-4 py-3 font-medium">Nakshatra</th>
              <th scope="col" className="px-4 py-3 font-medium">Pada</th>
            </tr>
          </thead>
          <tbody>
            {snapshot.planets.map((p) => (
              <tr key={p.id} className="border-b border-border last:border-b-0">
                <th scope="row" className="px-4 py-3 font-semibold">{PLANET_NAMES[p.id]}</th>
                <td className="px-2 py-3 text-center"><MotionStatus motion={p.motion} /></td>
                <td className="px-2 py-3 text-center"><CombustStatus combust={p.combust} /></td>
                <td className="px-4 py-3">{signName(p.sign)}</td>
                <td className="px-4 py-3 tabular-nums">{formatDms(p.degreeInSign)}</td>
                <td className="px-4 py-3">{nakshatraName(p.nakshatra)}</td>
                <td className="px-4 py-3 tabular-nums">{p.pada}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="divide-y divide-border border border-border bg-card sm:hidden">
        {snapshot.planets.map((p) => (
          <li key={p.id} className="px-4 py-3">
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-semibold">{PLANET_NAMES[p.id]}</p>
              <div className="flex min-w-10 items-baseline justify-end gap-2 text-sm">
                <MotionStatus motion={p.motion} />
                <CombustStatus combust={p.combust} />
              </div>
            </div>
            <p className="mt-0.5">
              {signName(p.sign)} <span className="tabular-nums">{formatDms(p.degreeInSign)}</span>
            </p>
            <p className="text-sm text-muted-foreground">
              {nakshatraName(p.nakshatra)}, pada {p.pada}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
