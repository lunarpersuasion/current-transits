import { ordinal } from "@/lib/astro/aspects";
import { PLANET_NAMES, signName } from "@/lib/astro/constants";
import type { TransitSnapshot } from "@/lib/astro/types";

/** Graha Drishti, grouped by aspecting planet, including aspects on empty signs. */
export function AspectsList({ snapshot }: { snapshot: TransitSnapshot }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {snapshot.aspects.map((group) => (
        <article
          key={group.planet}
          data-testid={`aspects-${group.planet}`}
          className="border border-border bg-card"
        >
          <h3 className="border-b border-border bg-gold-soft px-3 py-2 text-base">
            {PLANET_NAMES[group.planet]}{" "}
            <span className="text-muted-foreground">in {signName(group.from)}</span>
          </h3>
          <ul className="divide-y divide-border">
            {group.aspects.map((aspect) => (
              <li key={aspect.count} className="px-3 py-2">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="text-sm text-muted-foreground">{ordinal(aspect.count)} aspect</span>
                  <span aria-hidden="true" className="text-gold-deep">→</span>
                  <span className="font-semibold">{signName(aspect.sign)}</span>
                  {aspect.occupants.length === 0 ? (
                    <span className="ml-auto text-xs text-muted-foreground">No planets</span>
                  ) : null}
                </div>
                {aspect.occupants.length > 0 ? (
                  <p className="mt-1 flex flex-wrap gap-1">
                    <span className="sr-only">Occupied by</span>
                    {aspect.occupants.map((id) => (
                      <span
                        key={id}
                        className="border border-primary/50 px-1.5 py-px text-xs font-medium text-gold-deep"
                      >
                        {PLANET_NAMES[id]}
                      </span>
                    ))}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}
