import { useMutation } from "@tanstack/react-query";
import { createFileRoute, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, RefreshCw } from "lucide-react";
import { useState } from "react";

import { AspectsList } from "@/components/AspectsList";
import { PositionsTable } from "@/components/PositionsTable";
import { ChartLegend, TransitChart } from "@/components/TransitChart";
import { Button } from "@/components/ui/button";
import { formatDms } from "@/lib/astro/derive";
import { formatUtDate, formatUtStamp, formatUtTime } from "@/lib/astro/time";
import type { TransitSnapshot } from "@/lib/astro/types";
import { SOURCE_CODE_URL } from "@/lib/site";
import { getCurrentTransits } from "@/lib/transits.functions";

const TITLE = "Current Transits — Lunar Persuasion";
const DESCRIPTION =
  "Live sidereal planetary positions with Lahiri ayanamsha: a South Indian transit chart, nakshatras and padas, and Vedic planetary aspects in Universal Time.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  // Calculated on the server for the moment the page is opened. Never reused from a cache.
  loader: () => getCurrentTransits(),
  staleTime: 0,
  gcTime: 0,
  shouldReload: true,
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CurrentTransits,
  pendingComponent: Calculating,
  errorComponent: CalculationFailed,
  notFoundComponent: () => <Shell>Page not found.</Shell>,
});

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-screen max-w-5xl items-center justify-center px-5 text-center text-muted-foreground">
      <div>{children}</div>
    </div>
  );
}

function Calculating() {
  return (
    <Shell>
      <p role="status" className="flex items-center gap-2">
        <Loader2 aria-hidden="true" className="size-4 animate-spin" />
        Calculating current planetary positions…
      </p>
    </Shell>
  );
}

function CalculationFailed({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <Shell>
      <h1 className="text-2xl text-foreground">Current Transits</h1>
      <p role="alert" className="mt-3">
        The planetary positions could not be calculated just now, so nothing is shown.
      </p>
      <Button
        className="mt-5"
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        Try again
      </Button>
    </Shell>
  );
}

function SectionHeading({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="mb-5 border-b border-border pb-3 text-2xl sm:text-[1.7rem]">
      {children}
    </h2>
  );
}

function CurrentTransits() {
  const opened = Route.useLoaderData();
  // One snapshot feeds the timestamp, the chart, the table and the aspects.
  const [refreshed, setRefreshed] = useState<TransitSnapshot | null>(null);
  const snapshot = refreshed ?? opened;

  const fetchTransits = useServerFn(getCurrentTransits);
  const refresh = useMutation({
    mutationFn: () => fetchTransits(),
    onSuccess: setRefreshed,
  });
  const busy = refresh.isPending;

  return (
    <div className="min-h-screen">
      <main className="mx-auto max-w-5xl px-5 pb-16 pt-10 sm:pt-16">
        <header className="max-w-2xl">
          <p className="text-xs font-medium uppercase tracking-[0.25em] text-muted-foreground">
            Lunar Persuasion
          </p>
          <h1 className="mt-3 text-4xl sm:text-5xl">Current Transits</h1>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            Explore the current planetary positions in the sidereal zodiac, calculated using Lahiri
            ayanamsha. View the planetary placements, nakshatras, and traditional Vedic aspects
            using Universal Time (UT).
          </p>
        </header>

        <section
          aria-label="Time of calculation"
          className="mt-10 grid gap-5 border border-border bg-card p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-6"
        >
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
              Universal Time
            </p>
            <p className="mt-1 font-display text-2xl uppercase tracking-wide sm:text-3xl" data-testid="ut-date">
              {formatUtDate(snapshot.utc)}
            </p>
            <p className="mt-1 text-xl tabular-nums" data-testid="ut-time">
              {formatUtTime(snapshot.utc)}
            </p>
            <p className="mt-2 text-sm text-muted-foreground" data-testid="last-updated">
              Last updated {formatUtStamp(snapshot.utc)}
            </p>
          </div>
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <Button size="lg" onClick={() => refresh.mutate()} disabled={busy} aria-busy={busy}>
              {busy ? (
                <Loader2 aria-hidden="true" className="animate-spin" />
              ) : (
                <RefreshCw aria-hidden="true" />
              )}
              Refresh Transits
            </Button>
            <p role="status" className="min-h-5 text-sm text-muted-foreground">
              {busy ? "Calculating current positions…" : ""}
            </p>
          </div>
          {refresh.isError && !busy ? (
            <p
              role="alert"
              className="border border-destructive px-4 py-3 text-sm text-destructive sm:col-span-2"
            >
              The positions could not be recalculated. Everything below is from{" "}
              {formatUtStamp(snapshot.utc)} and is not current. Please try Refresh Transits again.
            </p>
          ) : null}
        </section>

        <div
          aria-busy={busy}
          className={`space-y-14 pt-14 transition-opacity ${busy ? "opacity-50" : ""}`}
        >
          <section aria-labelledby="chart-heading">
            <SectionHeading id="chart-heading">South Indian Transit Chart</SectionHeading>
            <TransitChart snapshot={snapshot} />
            <ChartLegend />
          </section>

          <section aria-labelledby="positions-heading">
            <SectionHeading id="positions-heading">Planetary Positions</SectionHeading>
            <PositionsTable snapshot={snapshot} />
            <p className="mt-3 text-sm text-muted-foreground">
              Sidereal zodiac · Lahiri ayanamsha{" "}
              <span className="tabular-nums">{formatDms(snapshot.ayanamshaDegrees)}</span> · True
              Rahu and Ketu · {snapshot.engine.name}
            </p>
          </section>

          <section aria-labelledby="aspects-heading">
            <SectionHeading id="aspects-heading">Current Planetary Aspects</SectionHeading>
            <p className="mb-5 max-w-2xl text-muted-foreground">
              Graha Drishti, counted by whole signs from the sign each planet occupies. Planets in
              a receiving sign are named beneath it.
            </p>
            <AspectsList snapshot={snapshot} />
          </section>
        </div>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto max-w-5xl px-5 py-6 text-sm text-muted-foreground">
          <p>
            www.lunarpersuasion.com · Planetary positions by Swiss Ephemeris. This page is free
            software under the GNU Affero General Public License, version 3 or later
            {SOURCE_CODE_URL ? (
              <>
                {" · "}
                <a
                  href={SOURCE_CODE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="underline underline-offset-2 hover:text-foreground"
                >
                  Source code
                </a>
              </>
            ) : null}
            .
          </p>
        </div>
      </footer>
    </div>
  );
}
