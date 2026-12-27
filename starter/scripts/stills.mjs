// plusieurs images d'un coup avec un seul navigateur : node scripts/stills.mjs <paquet> <Compo> <dossier> <échelle> <json props> <images…>
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
const [serveUrl, id, dir, scale, props, ...frames] = process.argv.slice(2);
const inputProps = JSON.parse(props), chromiumOptions = { gl: "angle" }, timeoutInMilliseconds = 120000;
const puppeteerInstance = await openBrowser("chrome", { chromiumOptions });
let bad = 0;
try {
  const composition = await selectComposition({ serveUrl, id, inputProps, chromiumOptions, timeoutInMilliseconds, puppeteerInstance });
  const todo = [...new Set(frames.map(Number))];
  const work = async () => {
    for (let f; (f = todo.shift()) !== undefined; ) {
      try {
        await renderStill({ serveUrl, composition, inputProps, chromiumOptions, timeoutInMilliseconds, puppeteerInstance, frame: f, scale: +scale, imageFormat: "jpeg", jpegQuality: 85, output: `${dir}/f_${String(f).padStart(4, "0")}.jpg` });
      } catch (e) { bad++; console.log(`image ${f} : ${String(e.message).slice(0, 300)}`); }
    }
  };
  await Promise.all([work(), work()]);
} finally { await puppeteerInstance.close({ silent: true }); }
process.exit(bad ? 1 : 0);
