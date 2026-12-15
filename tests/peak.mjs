import { build, preview } from "vite";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

// Inject the fixture into an isolated test build only. Never alter dist or live scores.
export async function previewPeak() {
  const outDir = await mkdtemp(join(tmpdir(), "htn-peak-"));
  const start = "game = new Game(endless, roam, seconds);";
  await build({
    logLevel: "error",
    build: { outDir },
    plugins: [
      {
        name: "peak-occupancy",
        enforce: "pre",
        transform(src, id) {
          if (!id.endsWith("/src/main.ts")) return;
          if (!src.includes(start))
            throw Error(
              "Update the peak fixture for the current game constructor",
            );
          return src.replace(
            start,
            start +
              `
game.active.length=0;
for(let i=0;i<24;i++){
  game.spawn(0,i%3);
  game.active[i].z-=Math.floor(i/3)*0.55;
}
window.peakCount = () => game.active.length;
`,
          );
        },
      },
    ],
  });
  return preview({
    build: { outDir },
    preview: { host: "127.0.0.1", strictPort: true, port: 4318 },
  });
}
