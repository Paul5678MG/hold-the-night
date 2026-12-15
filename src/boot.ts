import "./style.css";
const base = import.meta.env.BASE_URL;
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker
    .register(base + "sw.js", { scope: base })
    .catch(() => console.warn("Offline cache unavailable"));
async function boot() {
  const path = location.pathname.slice(base.length);
  if (/^leaderboard(?:\/(?:index\.html)?)?$/.test(path))
    (await import("./leaderboard/display")).monitor();
  else await import("./main");
}
boot().catch(() => {
  document.querySelector("main")!.innerHTML =
    '<article>Unable to load. Check WebGL 2 and connection. <a href="' +
    base +
    '">Retry</a></article>';
});
