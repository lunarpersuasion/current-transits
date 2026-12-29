import type { PlanetId } from "./constants";
import type { Motion } from "./types";

/**
 * A planet is shown as stationary when it turns around within this many days of the moment,
 * before or after. The engine samples the speed at both ends of the window.
 */
export const STATION_WINDOW_DAYS = 1;

/**
 * Direct, retrograde or stationary from the daily speed.
 * - The Sun and Moon never move backwards and are always direct.
 * - Rahu and Ketu follow the true node's real direction; they are never shown as stationary,
 *   because the true node wobbles and would flicker in and out of that label.
 * - Mars to Saturn are stationary when their direction differs at either end of the window.
 */
export function classifyMotion(
  id: PlanetId,
  speed: { speed: number; speedBefore: number; speedAfter: number },
): Motion {
  if (id === "sun" || id === "moon") return "direct";
  const now: Motion = speed.speed < 0 ? "retrograde" : "direct";
  if (id === "rahu" || id === "ketu") return now;
  const turning = speed.speedBefore < 0 !== speed.speedAfter < 0;
  return turning ? "stationary" : now;
}

export const MOTION_LABEL: Record<Motion, string> = {
  direct: "Direct",
  retrograde: "Retrograde",
  stationary: "Stationary",
};
