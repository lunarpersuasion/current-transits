import { nakshatraName, PLANET_NAMES, signName } from "@/lib/astro/constants";
import { formatDms } from "@/lib/astro/derive";
import { MOTION_LABEL } from "@/lib/astro/motion";
import type { Motion, TransitSnapshot } from "@/lib/astro/types";

function MotionText({ motion }: { motion: Motion }) {
  return (
    <span className={motion === "direct" ? "text-muted-foreground" : "font-semibold text-gold-deep"}>
      {MOTION_LABEL[motion]}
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
              <th scope="col" className="px-4 py-3 font-medium">Zodiac Sign</th>
              <th scope="col" className="px-4 py-3 font-medium">Exact Degree</th>
              <th scope="col" className="px-4 py-3 font-medium">Nakshatra</th>
              <th scope="col" className="px-4 py-3 font-medium">Pada</th>
              <th scope="col" className="px-4 py-3 font-medium">Motion</th>
            </tr>
          </thead>
          <tbody>
            {snapshot.planets.map((p) => (
              <tr key={p.id} className="border-b border-border last:border-b-0">
                <th scope="row" className="px-4 py-3 font-semibold">{PLANET_NAMES[p.id]}</th>
                <td className="px-4 py-3">{signName(p.sign)}</td>
                <td className="px-4 py-3 tabular-nums">{formatDms(p.degreeInSign)}</td>
                <td className="px-4 py-3">{nakshatraName(p.nakshatra)}</td>
                <td className="px-4 py-3 tabular-nums">{p.pada}</td>
                <td className="px-4 py-3"><MotionText motion={p.motion} /></td>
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
              <p className="text-sm"><MotionText motion={p.motion} /></p>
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
