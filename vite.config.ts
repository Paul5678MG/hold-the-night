import { defineConfig } from "vite";
import { createHash } from "node:crypto";
export default defineConfig({
  plugins: [
    {
      name: "local-shell",
      enforce: "post",
      generateBundle(_, bundle) {
        const urls = [
          "/",
          "/icon.svg",
          "/manifest.webmanifest",
          ...Object.keys(bundle).map((p) => "/" + p),
        ];
        const name =
          "htn-" +
          createHash("sha256")
            .update(
              JSON.stringify(urls) +
                String(
                  bundle["index.html"]?.type === "asset"
                    ? bundle["index.html"].source
                    : "",
                ),
            )
            .digest("hex")
            .slice(0, 16);
        this.emitFile({
          type: "asset",
          fileName: "sw.js",
          source: `
const name='${name}'
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(${JSON.stringify(urls)}))))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('htn-')&&k!==name).map(k=>caches.delete(k)))).then(()=>clients.claim())))
self.addEventListener('fetch',e=>{
const u=new URL(e.request.url)
if(u.origin!==location.origin||e.request.method!=='GET')return
e.respondWith(caches.open(name).then(c=>c.match(e.request.mode==='navigate'?'/':e.request,{ignoreVary:true})).then(r=>r||fetch(e.request)))
})`,
        });
      },
    },
  ],
});
