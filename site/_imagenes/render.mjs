// Rinde las imágenes del README (y la imagen para compartir) desde HTML, a 2x.
// Uso: node site/_imagenes/render.mjs
// Necesita playwright-core con su Chromium. Lo busca en este orden: PLAYWRIGHT_CORE (ruta a la carpeta),
// el paquete instalado normal, y ~/.claude/skills-vault/gstack/node_modules.
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { dirname, join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
const site = join(aqui, '..');
const raiz = join(site, '..');
const img = join(raiz, 'docs', 'img');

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
const { chromium } = cargarPlaywright();

const tipos = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json' };
const servidor = createServer(async (req, res) => {
  let ruta = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (ruta.endsWith('/')) ruta += 'index.html';
  const archivo = normalize(join(site, ruta));
  if (!archivo.startsWith(site)) { res.writeHead(403).end(); return; }
  try {
    const cuerpo = await readFile(archivo);
    res.writeHead(200, { 'content-type': tipos[extname(archivo)] || 'application/octet-stream' }).end(cuerpo);
  } catch { res.writeHead(404).end(); }
});
await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${servidor.address().port}`;

await mkdir(img, { recursive: true });
const navegador = await chromium.launch();
const ctx = await navegador.newContext({ deviceScaleFactor: 2, viewport: { width: 1400, height: 900 }, colorScheme: 'light' });
const page = await ctx.newPage();

async function pieza(query, selector, salida, opciones = {}) {
  await page.goto(`${base}/_imagenes/imagenes.html?${query}`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await page.locator(selector).screenshot({ path: salida, omitBackground: true, ...opciones });
  console.log('listo:', salida.slice(raiz.length + 1));
}

for (const lang of ['es', 'en']) {
  const fin = lang === 'es' ? '' : '.en';
  await pieza(`pieza=hero&lang=${lang}`, '.hero', join(img, `hero${fin}.png`));
  for (const eq of ['ceo', 'ia', 'diseno']) await pieza(`pieza=cred&lang=${lang}&eq=${eq}`, '.credw', join(img, `equipo-${eq}${fin}.png`));
  await pieza(`pieza=org&lang=${lang}`, '.org', join(img, `como-funciona${fin}.png`));
}

// Imagen para compartir el enlace (1x). El video y su póster los hace otra persona: no se tocan aquí.
const ctx1 = await navegador.newContext({ deviceScaleFactor: 1, viewport: { width: 1400, height: 900 } });
const p1 = await ctx1.newPage();
await p1.goto(`${base}/_imagenes/imagenes.html?pieza=hero&lang=es`, { waitUntil: 'networkidle' });
await p1.locator('.hero').screenshot({ path: join(site, 'img', 'og.png') });
console.log('listo: site/img/og.png');
await navegador.close();
servidor.close();
