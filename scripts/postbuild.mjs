// Next 16 (output: "export") escribe los archivos de prefetch por segmento en carpetas
// anidadas (modelo/045/__next.modelo/$d$id/__PAGE__.txt), pero el router del cliente los
// pide con nombre plano (modelo/045/__next.modelo.$d$id.__PAGE__.txt). Sin esta copia, la
// navegación del cliente hacia /modelo/NNN/ se queda en blanco en hosting estático.
import { copyFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const OUT = new URL("../out/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
let n = 0;

function archivos(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? archivos(p) : [p];
  });
}
function recorrer(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (!statSync(p).isDirectory()) continue;
    if (f.startsWith("__next.")) {
      for (const a of archivos(p)) {
        const plano = [f, ...relative(p, a).split(sep)].join(".");
        copyFileSync(a, join(dir, plano));
        n++;
      }
    } else recorrer(p);
  }
}
recorrer(OUT);
console.log(`postbuild: ${n} archivos de segmento aplanados`);
