// Arma site/index.html (ES) y site/en/index.html (EN) desde plantilla.html + textos.json.
// Uso: node site/_fuente/construir.mjs   (sin dependencias; el resultado se guarda en el repo)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
const site = join(aqui, '..');
const plantilla = readFileSync(join(aqui, 'plantilla.html'), 'utf8');
const textos = JSON.parse(readFileSync(join(aqui, 'textos.json'), 'utf8'));

const escapar = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const llavesPlantilla = new Set([...plantilla.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]));
for (const [idioma, t] of Object.entries(textos)) {
  t.nav_idioma_lower = t.nav_idioma.toLowerCase();
  const faltan = [...llavesPlantilla].map((k) => k.replace(/_wbr$/, '')).filter((k) => !(k in t));
  if (faltan.length) throw new Error(`${idioma}: faltan llaves ${faltan.join(', ')}`);
  let html = plantilla.replace(/\{\{(\w+)\}\}/g, (_, k) => k.endsWith('_wbr') ? escapar(t[k.slice(0, -4)]).replace(/(?<![«“])\/(?!\/)/g, '/<wbr>').replace(/[\w.]+(?:-[\w.]+)+/g, '<span class="sin-corte">$&</span>') : escapar(t[k]));
  html = html.replaceAll('href=".././"', 'href="../"');
  const destino = idioma === 'es' ? join(site, 'index.html') : join(site, idioma, 'index.html');
  mkdirSync(dirname(destino), { recursive: true });
  writeFileSync(destino, html);
  console.log(`listo: ${destino.slice(site.length + 1)}`);
}
