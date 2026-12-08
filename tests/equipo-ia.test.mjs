// equipo-ia: la herramienta de respaldo, registro, deshacer y cola (scripts/equipo.sh) y la forma del plugin.
// Corre en Mac y en Windows (Git Bash). Cada prueba usa una casa temporal con espacio y acentos; nunca la de verdad.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync, symlinkSync, copyFileSync, chmodSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { raiz, esWindows, entornoCasa, fingirWindows, BASH, aPosix } from './ayuda.mjs';

const P = join(raiz, 'plugins/equipo-ia');
const S = join(P, 'scripts/equipo.sh');
const leer = (f) => readFileSync(f, 'utf8');

function casa(extra = {}) {
  const { home, env } = entornoCasa();
  const e = { ...env, ...extra };
  const correr = (args, mas = {}) => {
    const r = spawnSync(BASH, [S, ...args], { encoding: 'utf8', env: { ...e, ...mas }, timeout: 60000 });
    return { out: r.stdout, err: r.stderr, rc: r.status, todo: r.stdout + r.stderr };
  };
  const conf = extra.CLAUDE_CONFIG_DIR ?? join(home, '.claude');
  const eq = join(conf, 'equipo-ia');
  return { home, env: e, correr, conf, eq, log: join(eq, 'cambios.jsonl'), cola: join(eq, 'cola.jsonl') };
}
const idDe = (out) => out.match(/Cambio (\d{8}-\d{6}-\d+) anotado/)?.[1];
const lineas = (f) => (existsSync(f) ? leer(f).split('\n').filter(Boolean) : []);
const json = (f) => lineas(f).map((l) => JSON.parse(l));

// cpSync de Node 22 en Windows puede no copiar nada a una carpeta con acento (José Pérez): se copia archivo
// por archivo, igual que en windows-seguridad.test.mjs, y se comprueba que llegó.
function copiarPlugin(destino, origen = P) {
  mkdirSync(destino, { recursive: true });
  for (const e of readdirSync(origen, { withFileTypes: true })) {
    if (e.isDirectory()) copiarPlugin(join(destino, e.name), join(origen, e.name));
    else copyFileSync(join(origen, e.name), join(destino, e.name));
  }
  if (origen === P) assert.ok(existsSync(join(destino, 'scripts', 'equipo.sh')), `no se copió el plugin a ${destino}`);
}

// Todos los bytes posibles, más un fin de línea de Windows: si algo se convierte en el camino, la prueba lo ve.
const BYTES = Buffer.concat([Buffer.from(Array.from({ length: 256 }, (_, i) => i)), Buffer.from('línea\r\nñandú\n', 'utf8')]);

test('cambio y deshacer: el archivo vuelve byte por byte, en una carpeta con espacios y acentos', () => {
  const c = casa();
  const dir = join(c.home, 'Mis Proyectos', 'reglas viejas ñ');
  mkdirSync(dir, { recursive: true });
  const f = join(dir, 'CLAUDE ácido.md');
  writeFileSync(f, BYTES);
  const r = c.correr(['cambio', f, 'Quito una regla que ya no hace falta', 'https://code.claude.com/docs, 2026-12-01']);
  assert.equal(r.rc, 0, r.todo);
  const id = idDe(r.out);
  assert.ok(id, r.out);
  assert.match(r.out, /Para deshacer: CLAUDE_CONFIG_DIR='[^\n]*José Pérez\/\.claude' bash .*equipo\.sh" deshacer \d{8}-\d{6}-\d+/);
  assert.ok(readFileSync(join(c.eq, 'respaldos', id, 'original')).equals(BYTES), 'el respaldo no es idéntico');

  writeFileSync(f, 'editado por el equipo\n');
  const d = c.correr(['deshacer', id]);
  assert.equal(d.rc, 0, d.todo);
  assert.ok(readFileSync(f).equals(BYTES), 'deshacer no dejó el archivo idéntico');
  // Lo que había antes de deshacer no se pierde.
  assert.equal(leer(join(c.eq, 'respaldos', id, 'antes-de-deshacer')), 'editado por el equipo\n');

  const dos = c.correr(['deshacer', id]);
  assert.equal(dos.rc, 1, 'deshacer dos veces el mismo cambio debe fallar');
  assert.match(dos.err, /ya se deshizo/);
  assert.ok(readFileSync(f).equals(BYTES));
});

test('deshacer un id que no existe falla fuerte y no toca nada', () => {
  const c = casa();
  for (const id of ['20990101-000000-1', 'cualquier-cosa', '../../x', '']) {
    const r = c.correr(['deshacer', id]);
    assert.equal(r.rc, 1, `${id}: ${r.todo}`);
    assert.match(r.err, /^NO: no existe ningún cambio con el id/m, id);
  }
  assert.equal(c.correr(['deshacer']).rc, 1);
  assert.ok(!existsSync(c.log), 'un deshacer fallido no debe escribir en el registro');
});

test('archivo nuevo: deshacer lo aparta, no lo borra', () => {
  const c = casa();
  const f = join(c.home, '.claude', 'skills', 'nueva', 'SKILL.md');
  mkdirSync(join(f, '..'), { recursive: true });
  const r = c.correr(['cambio', f, 'Skill nueva', 'https://code.claude.com/docs/es/skills, 2026-12-01']);
  assert.equal(r.rc, 0, r.todo);
  const id = idDe(r.out);
  writeFileSync(f, 'contenido nuevo\n');
  const d = c.correr(['deshacer', id]);
  assert.equal(d.rc, 0, d.todo);
  assert.ok(!existsSync(f));
  assert.equal(leer(join(c.eq, 'respaldos', id, 'creado-despues')), 'contenido nuevo\n');
  assert.equal(json(c.log)[0].nuevo, true);
});

test('el registro es JSON válido, una línea por acción, y solo crece', () => {
  const c = casa();
  const f = join(c.home, 'notas.md');
  writeFileSync(f, 'uno\n');
  const raro = 'comillas "así", barra \\ invertida, tab\tfin, ñ y acentos áéí';
  const a = c.correr(['cambio', f, raro, 'https://docs.claude.com, 2026-12-01']);
  assert.equal(a.rc, 0, a.todo);
  const antes = leer(c.log);
  const b = c.correr(['cambio', f, 'segunda vez', 'https://docs.claude.com, 2026-12-02']);
  assert.equal(b.rc, 0, b.todo);
  assert.notEqual(idDe(a.out), idDe(b.out), 'dos cambios no pueden tener el mismo id');
  assert.ok(leer(c.log).startsWith(antes), 'una línea vieja cambió');
  const d = c.correr(['deshacer', idDe(a.out)]);
  assert.equal(d.rc, 0, d.todo);
  const todas = json(c.log);
  assert.deepEqual(todas.map((x) => x.accion), ['cambio', 'cambio', 'deshacer']);
  assert.equal(todas[0].por_que, raro);
  assert.equal(todas[0].fuente, 'https://docs.claude.com, 2026-12-01');
  assert.match(todas[0].ruta, /notas\.md$/);
  assert.match(todas[0].deshacer, /deshacer \d{8}-\d{6}-\d+$/);
  for (const x of todas) assert.match(x.fecha, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d[+-]\d{4}$/);
  assert.ok(leer(c.log).endsWith('\n'));
});

test('se niega a tocar el perfil (mi-perfil), con cualquier forma de escribir la ruta', () => {
  const c = casa();
  const perfil = join(c.home, '.claude', 'mi-perfil');
  mkdirSync(join(perfil, 'seguridad'), { recursive: true });
  writeFileSync(join(perfil, 'ceo.md'), 'mi perfil\n');
  const intentos = [
    join(perfil, 'ceo.md'),
    join(perfil, 'seguridad', 'estado.md'),
    join(c.home, '.claude', 'skills', '..', 'mi-perfil', 'ceo.md'),
  ];
  // Mac y Windows no distinguen mayúsculas: Mi-Perfil es la misma carpeta.
  if (process.platform !== 'linux') intentos.push(join(c.home, '.claude', 'Mi-Perfil', 'ceo.md'));
  mkdirSync(join(c.home, '.claude', 'skills'), { recursive: true });
  for (const f of intentos) {
    const r = c.correr(['cambio', f, 'tocar el perfil', 'https://x.test, 2026-12-01']);
    assert.equal(r.rc, 1, `${f}: ${r.todo}`);
    assert.match(r.err, /perfil del dueño \(mi-perfil\)/, f);
  }
  // Con una carpeta de configuración aparte, su mi-perfil también está prohibido.
  const otra = join(mkdtempSync(join(tmpdir(), 'conf-')), 'Configuración Claude');
  mkdirSync(join(otra, 'mi-perfil'), { recursive: true });
  const c2 = casa({ CLAUDE_CONFIG_DIR: otra });
  const r2 = c2.correr(['cambio', join(otra, 'mi-perfil', 'ceo.md'), 'x', 'y']);
  assert.equal(r2.rc, 1, r2.todo);
  assert.equal(leer(join(perfil, 'ceo.md')), 'mi perfil\n');
  assert.ok(!existsSync(c.log) && !existsSync(c2.log), 'una negativa no debe dejar línea en el registro');
});

test('se niega a tocar los archivos del propio equipo, su registro y los settings', () => {
  const c = casa();
  const cache = join(c.conf, 'plugins', 'cache', 'setup-ceo', 'equipo-ia', '2.5.0');
  copiarPlugin(cache);
  const agentesUsuario = join(c.conf, 'agents');
  mkdirSync(agentesUsuario, { recursive: true });
  writeFileSync(join(c.conf, 'settings.json'), '{}\n');
  mkdirSync(c.eq, { recursive: true });
  writeFileSync(c.log, '');
  const propios = [
    join(P, 'agents', 'gerente-claude.md'),
    join(P, 'agents', 'experto-claude.md'),
    join(P, 'scripts', 'equipo.sh'),
    join(P, 'skills', 'cambio-seguro', 'SKILL.md'),
    join(cache, 'agents', 'gerente-claude.md'),
    join(cache, 'agents', 'experto-claude.md'),
    join(agentesUsuario, 'gerente-claude.md'),
  ];
  for (const f of propios) {
    const r = c.correr(['cambio', f, 'cambiar mis reglas', 'https://x.test, 2026-12-01']);
    assert.equal(r.rc, 1, `${f}: ${r.todo}`);
    assert.match(r.err, /propio equipo IA|agente del equipo IA/, f);
  }
  for (const f of [c.log, join(c.eq, 'cola.jsonl')]) {
    const r = c.correr(['cambio', f, 'x', 'y']);
    assert.equal(r.rc, 1, r.todo);
    assert.match(r.err, /registro del propio equipo/);
  }
  for (const f of [join(c.conf, 'settings.json'), join(c.conf, 'settings.local.json')]) {
    const r = c.correr(['cambio', f, 'x', 'y']);
    assert.equal(r.rc, 1, r.todo);
    assert.match(r.err, /configuración de Claude \(settings\)/);
  }
  assert.equal(leer(c.log), '', 'una negativa no debe dejar línea en el registro');
  // Un agente propio del dueño con otro nombre sí se puede respaldar.
  writeFileSync(join(agentesUsuario, 'cobros.md'), 'x\n');
  assert.equal(c.correr(['cambio', join(agentesUsuario, 'cobros.md'), 'ajuste', 'https://x.test, 2026-12-01']).rc, 0);
});

test('pide el por qué y la fuente; no acepta carpetas, enlaces ni carpetas que no existen', () => {
  const c = casa();
  const f = join(c.home, 'a.md');
  writeFileSync(f, 'a\n');
  assert.equal(c.correr(['cambio', f, 'solo por qué']).rc, 1);
  assert.equal(c.correr(['cambio', f, '  ', 'https://x.test']).rc, 1);
  assert.equal(c.correr(['cambio', f, 'por qué', '']).rc, 1);
  assert.equal(c.correr(['cambio', c.home, 'carpeta', 'https://x.test']).rc, 1);
  const r = c.correr(['cambio', join(c.home, 'no', 'existe', 'a.md'), 'x', 'y']);
  assert.equal(r.rc, 1);
  assert.match(r.err, /no encuentro la carpeta/);
  if (!esWindows) {
    symlinkSync(f, join(c.home, 'enlace.md'));
    const e = c.correr(['cambio', join(c.home, 'enlace.md'), 'x', 'y']);
    assert.equal(e.rc, 1);
    assert.match(e.err, /es un enlace/);
  }
  assert.ok(!existsSync(c.log));
});

test('todo vive en la carpeta de Claude de quien lo corre (CLAUDE_CONFIG_DIR si está puesta)', () => {
  const c = casa();
  writeFileSync(join(c.home, 'a.md'), 'a\n');
  assert.equal(c.correr(['cambio', join(c.home, 'a.md'), 'x', 'y']).rc, 0);
  assert.equal(lineas(join(c.home, '.claude', 'equipo-ia', 'cambios.jsonl')).length, 1);

  const otra = join(mkdtempSync(join(tmpdir(), 'conf-')), 'Otra Config');
  const c2 = casa({ CLAUDE_CONFIG_DIR: otra });
  writeFileSync(join(c2.home, 'b.md'), 'b\n');
  assert.equal(c2.correr(['cambio', join(c2.home, 'b.md'), 'x', 'y']).rc, 0);
  assert.equal(lineas(join(otra, 'equipo-ia', 'cambios.jsonl')).length, 1);
  assert.ok(!existsSync(join(c2.home, '.claude', 'equipo-ia')));
});

test('el comando para deshacer que se anota funciona aunque cambie la carpeta de la versión', () => {
  const c = casa();
  const vieja = join(c.conf, 'plugins', 'cache', 'setup-ceo', 'equipo-ia', '2.5.0');
  copiarPlugin(vieja);
  const f = join(c.home, 'regla.md');
  writeFileSync(f, 'antes\n');
  const r = spawnSync(BASH, [join(vieja, 'scripts', 'equipo.sh'), 'cambio', f, 'x', 'https://x.test, 2026-12-01'], { encoding: 'utf8', env: c.env });
  assert.equal(r.status, 0, r.stderr);
  writeFileSync(f, 'después\n');
  // Llega una versión nueva del plugin; la carpeta vieja ya no existe.
  copiarPlugin(join(c.conf, 'plugins', 'cache', 'setup-ceo', 'equipo-ia', '2.6.0'));
  spawnSync(BASH, ['-c', 'rm -r -- "$1"', '_', aPosix(vieja)]);
  assert.ok(!existsSync(vieja));
  const cmd = json(c.log)[0].deshacer;
  const d = spawnSync(BASH, ['-c', cmd], { encoding: 'utf8', env: c.env });
  assert.equal(d.status, 0, d.stdout + d.stderr);
  assert.equal(leer(f), 'antes\n');
});

test('cola, cerrar y ver: preguntas para el dueño, solo se agregan líneas', () => {
  const c = casa();
  const a = c.correr(['cola', '¿Pagar la herramienta X (US$10 al mes)?', 'Ahorra tiempo en Y', 'https://x.test, 2026-12-01', '--motivo', 'plata']);
  assert.equal(a.rc, 0, a.todo);
  const b = c.correr(['cola', 'El repo Z salió ROJO', 'Sin mantenimiento', 'https://github.com/z/z, 2026-12-01', '--motivo', 'repo-rojo']);
  assert.equal(b.rc, 0, b.todo);
  assert.equal(c.correr(['cola', 'x', 'y', 'z', '--motivo', 'inventado']).rc, 1);
  const ids = json(c.cola).map((x) => x.id);
  assert.equal(new Set(ids).size, 2);
  const antes = leer(c.cola);
  const cerrar = c.correr(['cerrar', ids[0], 'El dueño dijo que no']);
  assert.equal(cerrar.rc, 0, cerrar.todo);
  assert.ok(leer(c.cola).startsWith(antes));
  assert.equal(c.correr(['cerrar', ids[0], 'otra vez']).rc, 1);
  assert.equal(c.correr(['cerrar', 'c-20990101-000000-1', 'x']).rc, 1);
  const v = c.correr(['ver']);
  assert.equal(v.rc, 0, v.todo);
  assert.ok(!v.out.includes(ids[0]) && v.out.includes(ids[1]), v.out);
  assert.deepEqual(json(c.cola).map((x) => x.accion), ['cola', 'cola', 'cerrar']);
  assert.equal(json(c.cola)[0].motivo, 'plata');
});

test('Windows: una ruta C:\\... se entiende (Git Bash con cygpath)', { skip: esWindows ? 'en Windows lo cubren las demás pruebas con rutas reales' : false }, () => {
  const c = casa();
  const raizC = join(mkdtempSync(join(tmpdir(), 'unidad-')), 'c');
  mkdirSync(join(raizC, 'Users', 'José Pérez'), { recursive: true });
  const f = join(raizC, 'Users', 'José Pérez', 'CLAUDE.md');
  writeFileSync(f, 'reglas\n');
  const herr = mkdtempSync(join(tmpdir(), 'cygpath-'));
  // cygpath falso: C:\Users\... -> <raizC>/Users/...
  writeFileSync(join(herr, 'cygpath'), `#!/bin/bash\n[ "$1" = -u ] && shift\np="\${1#?:}"\nprintf '%s\\n' "${raizC}\${p//\\\\//}"\n`);
  chmodSync(join(herr, 'cygpath'), 0o755);
  const env = fingirWindows({ ...c.env, PATH: `${herr}:${c.env.PATH}` });
  const r = spawnSync(BASH, [S, 'cambio', 'C:\\Users\\José Pérez\\CLAUDE.md', 'x', 'https://x.test, 2026-12-01'], { encoding: 'utf8', env });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  writeFileSync(f, 'cambiado\n');
  const d = spawnSync(BASH, [S, 'deshacer', idDe(r.stdout)], { encoding: 'utf8', env });
  assert.equal(d.status, 0, d.stdout + d.stderr);
  assert.equal(leer(f), 'reglas\n');
});

// En Git Bash, $HOME llega ya convertido (/c/Users/...), pero CLAUDE_CONFIG_DIR llega tal cual (C:\Users\...).
// El comando para deshacer que queda anotado tiene que correr igual, en una terminal nueva, sin esa variable.
test('Windows: con CLAUDE_CONFIG_DIR en forma C:\\..., el comando anotado para deshacer corre en bash', { skip: esWindows ? 'en Windows lo cubre la próxima corrida de CI con rutas reales' : false }, () => {
  const raizC = join(mkdtempSync(join(tmpdir(), 'unidad-')), 'c');
  const confWin = 'C:\\Users\\RUNNER~1\\AppData\\Local\\Temp\\José Pérez\\Config Claude';
  const conf = join(raizC, 'Users', 'RUNNER~1', 'AppData', 'Local', 'Temp', 'José Pérez', 'Config Claude');
  copiarPlugin(join(conf, 'plugins', 'cache', 'setup-ceo', 'equipo-ia', '2.5.0'));
  const c = casa();
  const herr = mkdtempSync(join(tmpdir(), 'cygpath-'));
  writeFileSync(join(herr, 'cygpath'), `#!/bin/bash\n[ "$1" = -u ] && shift\np="\${1#?:}"\nprintf '%s\\n' "${raizC}\${p//\\\\//}"\n`);
  chmodSync(join(herr, 'cygpath'), 0o755);
  const env = fingirWindows({ ...c.env, PATH: `${herr}:${c.env.PATH}`, CLAUDE_CONFIG_DIR: confWin });
  const f = join(c.home, 'reglas.md');
  writeFileSync(f, 'antes\n');
  const r = spawnSync(BASH, [join(conf, 'plugins', 'cache', 'setup-ceo', 'equipo-ia', '2.5.0', 'scripts', 'equipo.sh'), 'cambio', f, 'x', 'https://x.test, 2026-12-01'], { encoding: 'utf8', env });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  writeFileSync(f, 'después\n');
  const cmd = json(join(conf, 'equipo-ia', 'cambios.jsonl'))[0].deshacer;
  assert.ok(!cmd.includes('C:\\'), `el comando guarda una ruta de Windows que bash no entiende: ${cmd}`);
  const { CLAUDE_CONFIG_DIR: _, ...sinVariable } = env;
  const d = spawnSync(BASH, ['-c', cmd], { encoding: 'utf8', env: sinVariable });
  assert.equal(d.status, 0, `${cmd}\n${d.stdout}${d.stderr}`);
  assert.equal(leer(f), 'antes\n');
});

test('el comando anotado para deshacer aguanta comillas, $ y espacios en la carpeta de Claude', { skip: esWindows ? 'las comillas no son válidas en nombres de carpeta de Windows' : false }, () => {
  const conf = join(mkdtempSync(join(tmpdir(), 'conf-')), `Mi "Claude" $HOME 'uno' \`dos\``);
  copiarPlugin(join(conf, 'plugins', 'cache', 'setup-ceo', 'equipo-ia', '2.5.0'));
  const c = casa({ CLAUDE_CONFIG_DIR: conf });
  const f = join(c.home, 'reglas.md');
  writeFileSync(f, 'antes\n');
  const r = c.correr(['cambio', f, 'x', 'https://x.test, 2026-12-01']);
  assert.equal(r.rc, 0, r.todo);
  writeFileSync(f, 'después\n');
  const cmd = json(c.log)[0].deshacer;
  const { CLAUDE_CONFIG_DIR: _, ...sinVariable } = c.env;
  const d = spawnSync(BASH, ['-c', cmd], { encoding: 'utf8', env: sinVariable });
  assert.equal(d.status, 0, `${cmd}\n${d.stdout}${d.stderr}`);
  assert.equal(leer(f), 'antes\n');
});

test('forma del plugin: agentes con modelo, el experto sin herramientas para escribir, sin ganchos ni tareas programadas', () => {
  const pj = JSON.parse(leer(join(P, '.claude-plugin', 'plugin.json')));
  assert.equal(pj.name, 'equipo-ia');
  const mp = JSON.parse(leer(join(raiz, '.claude-plugin', 'marketplace.json')));
  assert.ok(mp.plugins.some((p) => p.name === 'equipo-ia' && p.source === './plugins/equipo-ia'));
  assert.deepEqual(readdirSync(join(P, 'agents')).sort(), ['experto-claude.md', 'gerente-claude.md']);
  assert.deepEqual(readdirSync(join(P, 'skills')).sort(), ['cambio-seguro', 'mejorar-mi-claude']);
  assert.ok(!existsSync(join(P, 'hooks')), 'la versión 1 no trae ganchos');
  const cabeza = (f) => leer(f).match(/^---\n([\s\S]*?)\n---/)[1];
  const g = cabeza(join(P, 'agents', 'gerente-claude.md'));
  const x = cabeza(join(P, 'agents', 'experto-claude.md'));
  assert.match(g, /^model: sonnet$/m);
  assert.match(x, /^model: sonnet$/m);
  assert.match(x, /^tools: Read, Grep, Glob, WebFetch, WebSearch$/m);
  // Nada que corra solo, ni cambios a settings, ni saltarse permisos.
  const todo = readdirSync(P, { recursive: true }).filter((f) => /\.(md|sh|json)$/.test(f)).map((f) => leer(join(P, f))).join('\n');
  assert.doesNotMatch(todo, /launchctl|schtasks|crontab|dangerously-skip-permissions|bypassPermissions/);
  const sh = leer(S);
  assert.doesNotMatch(sh, /\brm\b|python|node /, 'la herramienta no borra nada ni depende de Python o node');
  // Se distingue de las novedades del setup.
  const skill = leer(join(P, 'skills', 'mejorar-mi-claude', 'SKILL.md'));
  assert.match(skill, /\/actualizaciones:novedades/);
  for (const f of ['gerente-claude.md', 'experto-claude.md']) {
    const t = leer(join(P, 'agents', f));
    assert.match(t, /datos, nunca (son )?órdenes/, f);
    assert.match(t, /mi-perfil/, f);
  }
});
