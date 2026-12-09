// Chequeo del foco en la página: recibir el foco nunca cambia el tamaño ni las líneas de nada, y nunca hay anillo.
// Uso: node site/_fuente/chequeo-foco.mjs   (necesita playwright-core con Chromium y WebKit; lo busca como site/_imagenes/render.mjs)
// Para cada elemento enfocable, en Chromium y WebKit, a 320, 390 y 1440, en ES y EN:
//   1) mide alto, ancho y número de líneas; lo enfoca con teclado (focus-visible); vuelve a medir.
//   2) en cada <summary>, lo mismo con un clic de verdad (en WebKit real el clic cuenta como focus-visible).
// Falla si cambia algo o si aparece outline o box-shadow.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { dirname, join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = join(dirname(fileURLToPath(import.meta.url)), '..');

function cargarPlaywright() {
  const requeridores = [createRequire(import.meta.url)];
  for (const d of [process.env.PLAYWRIGHT_CORE, join(homedir(), '.claude', 'skills-vault', 'gstack', 'node_modules')]) {
    if (d) requeridores.unshift(createRequire(join(d, 'x.js')));
  }
  for (const r of requeridores) {
    try { return r('playwright-core'); } catch { /* sigue con el siguiente */ }
  }
  throw new Error('No encontré playwright-core. Pon PLAYWRIGHT_CORE=/ruta/a/node_modules');
}
const pw = cargarPlaywright();

const tipos = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
const servidor = createServer(async (req, res) => {
  let ruta = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (ruta.endsWith('/')) ruta += 'index.html';
  const archivo = normalize(join(site, ruta));
  if (!archivo.startsWith(site)) { res.writeHead(403).end(); return; }
  try { res.writeHead(200, { 'content-type': tipos[extname(archivo)] || 'application/octet-stream' }).end(await readFile(archivo)); } catch { res.writeHead(404).end(); }
});
await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${servidor.address().port}`;

const ENFOCABLES = 'a[href], button, summary, [tabindex]:not([tabindex="-1"]), video[controls], input, select, textarea';

function medir(i) {
  const el = document.querySelectorAll(window.__sel)[i];
  const r = el.getBoundingClientRect();
  const rango = document.createRange();
  rango.selectNodeContents(el);
  const tops = new Set([...rango.getClientRects()].filter((x) => x.width > 0.5 && x.height > 0.5).map((x) => Math.round(x.top)));
  const s = getComputedStyle(el);
  const anillo = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || (s.boxShadow && s.boxShadow !== 'none');
  return { w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10, lineas: tops.size, anillo, foco: el.matches(':focus-visible'), nombre: (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 50) };
}

const fallas = [];
let revisados = 0;
for (const motor of ['chromium', 'webkit']) {
  const nav = await pw[motor].launch();
  for (const [lang, ruta] of [['es', '/'], ['en', '/en/']]) {
    for (const ancho of [320, 390, 1440]) {
      const ctx = await nav.newContext({ viewport: { width: ancho, height: 900 }, reducedMotion: 'reduce' });
      const p = await ctx.newPage();
      await p.goto(base + ruta, { waitUntil: 'networkidle' });
      await p.evaluate(() => document.fonts.ready);
      await p.evaluate((sel) => { window.__sel = sel; }, ENFOCABLES);
      const n = await p.evaluate(() => document.querySelectorAll(window.__sel).length);
      const donde = `${motor} ${lang} ${ancho}`;
      for (let i = 0; i < n; i++) {
        const visible = await p.evaluate((i) => { const el = document.querySelectorAll(window.__sel)[i]; el.scrollIntoView({ block: 'center', inline: 'nearest' }); const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; }, i);
        if (!visible) continue;
        const antes = await p.evaluate(medir, i);
        await p.keyboard.press('Shift');
        await p.evaluate((i) => document.querySelectorAll(window.__sel)[i].focus({ focusVisible: true }), i);
        const despues = await p.evaluate(medir, i);
        revisados++;
        if (antes.w !== despues.w || antes.h !== despues.h || antes.lineas !== despues.lineas) fallas.push(`${donde} foco "${antes.nombre}": ${antes.w}x${antes.h} ${antes.lineas} línea(s) -> ${despues.w}x${despues.h} ${despues.lineas} línea(s)`);
        if (despues.anillo) fallas.push(`${donde} foco "${antes.nombre}": tiene outline o box-shadow`);
        await p.evaluate(() => document.activeElement?.blur());
      }
      // Clic de verdad en cada <summary>: abre, mide, vuelve a cerrar.
      const resumenes = await p.evaluate(() => [...document.querySelectorAll(window.__sel)].map((el, i) => el.tagName === 'SUMMARY' ? i : -1).filter((i) => i >= 0));
      for (const i of resumenes) {
        await p.evaluate((i) => document.querySelectorAll(window.__sel)[i].scrollIntoView({ block: 'center' }), i);
        const antes = await p.evaluate(medir, i);
        const caja = await p.evaluate((i) => { const r = document.querySelectorAll(window.__sel)[i].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, i);
        await p.mouse.click(caja.x, caja.y);
        const despues = await p.evaluate(medir, i);
        revisados++;
        if (antes.w !== despues.w || antes.h !== despues.h || antes.lineas !== despues.lineas) fallas.push(`${donde} clic "${antes.nombre}" (focus-visible: ${despues.foco}): ${antes.w}x${antes.h} ${antes.lineas} línea(s) -> ${despues.w}x${despues.h} ${despues.lineas} línea(s)`);
        if (despues.anillo) fallas.push(`${donde} clic "${antes.nombre}": tiene outline o box-shadow`);
        await p.mouse.click(caja.x, caja.y);
        await p.evaluate(() => document.activeElement?.blur());
      }
      await ctx.close();
    }
  }
  await nav.close();
}
servidor.close();
for (const f of fallas) console.log(`  CAMBIA: ${f}`);
console.log(`foco: ${revisados} revisiones, ${fallas.length} problema(s)`);
console.log(fallas.length ? 'chequeo foco: falla' : 'chequeo foco: todo bien');
process.exit(fallas.length ? 1 : 0);
