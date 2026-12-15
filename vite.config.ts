import { defineConfig } from "vite";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
export default defineConfig(({ mode }) => {
  const pages = mode === "pages";
  const base = pages ? "/hold-the-night/" : "/";
  return {
    base,
    build: { outDir: pages ? "dist-pages" : "dist" },
    plugins: [
      {
        name: "local-shell",
        enforce: "post",
        generateBundle(_, bundle) {
          const html = bundle["index.html"];
          if (html?.type !== "asset") this.error("Missing index.html");
          this.emitFile({
            type: "asset",
            fileName: "leaderboard/index.html",
            source: html.source,
          });
          const notices = ["LICENSE", "node_modules/@babylonjs/core/license.md"]
            .map((p) => readFileSync(p, "utf8"))
            .join("\n\nBabylon.js Core\n");
          this.emitFile({
            type: "asset",
            fileName: "licenses.txt",
            source: notices,
          });
          const extra = ["icon.svg", "manifest.webmanifest"];
          const urls = [
            base,
            ...extra.map((p) => base + p),
            ...Object.keys(bundle).map((p) => base + p),
          ];
          const prefix = "htn-shell-" + encodeURIComponent(base) + "-";
          const hash = createHash("sha256")
            .update(JSON.stringify(urls))
            .update(html.source);
          for (const f of extra) hash.update(readFileSync("public/" + f));
          const name = prefix + hash.digest("hex").slice(0, 16);
          this.emitFile({
            type: "asset",
            fileName: "sw.js",
            source: `
const name='${name}',prefix='${prefix}',base='${base}'
const urls=${JSON.stringify(urls)}
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(urls))))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==name).map(k=>caches.delete(k)))).then(()=>clients.claim())))
self.addEventListener('fetch',e=>{
const u=new URL(e.request.url)
if(u.origin!==location.origin||e.request.method!=='GET')return
const nav=e.request.mode==='navigate'&&['','index.html','leaderboard','leaderboard/','leaderboard/index.html'].some(p=>u.pathname===base+p)
if(!nav&&!urls.includes(u.pathname))return
e.respondWith(caches.open(name).then(c=>c.match(nav?base:e.request,{ignoreVary:true})).then(r=>r||fetch(e.request)))
})`,
          });
        },
      },
    ],
  };
});
