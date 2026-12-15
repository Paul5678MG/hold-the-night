import {
  read,
  ranked,
  compare,
  warning,
  type Run,
} from "../persistence/records";
import { challenge } from "../persistence/booth";
import {
  partition,
  defaultSeconds,
  type Seconds,
  sprintSeconds,
} from "../config/rules";
export const channel =
  typeof BroadcastChannel !== "undefined"
    ? new BroadcastChannel("htn-results")
    : null;
export function place(rows: Run[], r: Run) {
  return 1 + rows.filter((x) => compare(x, r) < 0).length;
}
export function standings(
  endless: boolean,
  large = false,
  roam = false,
  seconds: Seconds = defaultSeconds,
) {
  const rows = ranked(read(), endless, roam, seconds),
    latest = rows.reduce<Run | undefined>(
      (r, v) => (!r || r.time < v.time ? v : r),
      undefined,
    );
  return (
    "<small>Local top 10 · " +
    (roam ? "Free Move" : endless ? "Endless" : "Sprint " + seconds + "s") +
    "</small>" +
    challenge(rows) +
    (rows
      .slice(0, 10)
      .map(
        (r) =>
          '<div class="rank"><b>#' +
          place(rows, r) +
          "</b><strong>" +
          r.alias +
          "</strong><span>" +
          r.score +
          "</span></div>",
      )
      .join("") || "<p>Set the first record</p>") +
    (large
      ? "<p>Record " +
        (rows[0]?.score ?? "—") +
        " &nbsp; Last " +
        (latest ? latest.alias + " · " + latest.score : "—") +
        "</p><small>Local / " +
        partition(endless, roam, seconds) +
        " · " +
        (channel ? "Channel open" : "Polling") +
        "</small>"
      : "") +
    "<div>" +
    warning +
    "</div>"
  );
}
export function monitor() {
  const ui = document.querySelector("main")!;
  ui.className = "panel monitor";
  function refresh() {
    ui.innerHTML =
      "<article><small>◈ HOLD THE NIGHT · Alpha — Work in Progress<br> </small>" +
      standings(
        location.search.includes("endless"),
        true,
        new URLSearchParams(location.search).has("roam"),
        sprintSeconds(new URLSearchParams(location.search).get("seconds")),
      ) +
      "</article>";
  }
  refresh();
  channel?.addEventListener("message", refresh);
  window.addEventListener("storage", refresh);
  setInterval(refresh, 3000);
}
