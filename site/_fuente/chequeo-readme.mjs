// Chequeo de la presentación: ningún comando del README viejo se pierde y todos los enlaces relativos resuelven.
// Uso: node site/_fuente/chequeo-readme.mjs [ref-vieja]   (por defecto origin/main)
// 1) Cada bloque de código y cada `código` del README viejo tiene que estar en el README nuevo
//    o en un .md que el README nuevo enlaza (un nivel). Lo mismo en inglés.
// 2) Cada enlace relativo (archivo y #ancla) del README nuevo y de esos docs resuelve.
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const ref = process.argv[2] || 'origin/main';
let fallas = 0;

const bloques = (t) => [...t.matchAll(/^ *```[^\n]*\n([\s\S]*?)^ *```/gm)].map((m) => m[1].replace(/^ +/gm, '').trim());
const enLinea = (t) => [...t.replace(/^ *```[\s\S]*?^ *```/gm, '').matchAll(/`([^`\n]+)`/g)].map((m) => m[1]);
const enlaces = (t) => [...t.replace(/^ *```[\s\S]*?^ *```/gm, '').replace(/`[^`\n]*`/g, '').matchAll(/!?\[[^\]]*\]\(([^)\s]+)\)|<img[^>]+src="([^"]+)"/g)].map((m) => m[1] || m[2]);
const local = (u) => !/^[a-z][a-z0-9+.-]*:/i.test(u) && !u.startsWith('#') ? u : u.startsWith('#') ? u : null;
const slug = (h) => h.trim().toLowerCase().replace(/<[^>]+>/g, '').replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
const anclas = (t) => new Set([...t.matchAll(/^#{1,6}\s+(.+)$/gm)].map((m) => slug(m[1])));
const sinEspacios = (s) => s.replace(/\s+/g, ' ').trim();

for (const nombre of ['README.md', 'README.en.md']) {
  const viejo = execFileSync('git', ['-C', raiz, 'show', `${ref}:${nombre}`], { encoding: 'utf8' });
  const nuevo = readFileSync(join(raiz, nombre), 'utf8');
  const docs = [...new Set(enlaces(nuevo).map(local).filter((u) => u && !u.startsWith('#') && u.split('#')[0].endsWith('.md')).map((u) => u.split('#')[0]).filter((u) => !/^README/.test(u)))];
  const corpus = [nuevo, ...docs.map((d) => readFileSync(join(raiz, d), 'utf8'))].map(sinEspacios).join('\n');
  const piezas = [...new Set([...bloques(viejo), ...enLinea(viejo)])];
  const faltan = piezas.filter((p) => !corpus.includes(sinEspacios(p)));
  console.log(`${nombre}: ${piezas.length - faltan.length} de ${piezas.length} comandos y bloques del README viejo siguen (README nuevo + ${docs.length} docs enlazados: ${docs.join(', ')})`);
  for (const f of faltan) { console.log(`  FALTA: ${f}`); fallas++; }

  for (const archivo of [nombre, ...docs]) {
    const texto = readFileSync(join(raiz, archivo), 'utf8');
    for (const u of enlaces(texto).map(local).filter(Boolean)) {
      const [ruta, ancla] = u.split('#');
      const destino = ruta ? join(raiz, dirname(archivo), decodeURIComponent(ruta)) : join(raiz, archivo);
      if (!existsSync(destino)) { console.log(`  ENLACE ROTO en ${archivo}: ${u}`); fallas++; continue; }
      if (ancla && destino.endsWith('.md') && !anclas(readFileSync(destino, 'utf8')).has(decodeURIComponent(ancla))) {
        console.log(`  ANCLA ROTA en ${archivo}: ${u}`); fallas++;
      }
    }
  }
}
console.log(fallas ? `chequeo: ${fallas} problema(s)` : 'chequeo: todo bien');
process.exit(fallas ? 1 : 0);
