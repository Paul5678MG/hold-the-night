import "./style.css";
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker
    .register("/sw.js")
    .catch(() => console.warn("Offline cache unavailable"));
async function boot() {
  if (location.pathname === "/leaderboard")
    (await import("./leaderboard/display")).monitor();
  else await import("./main");
}
boot().catch(() => {
  document.querySelector("main")!.innerHTML =
    '<article>Unable to load. Check WebGL 2 and connection. <a href="/">Retry</a></article>';
});
