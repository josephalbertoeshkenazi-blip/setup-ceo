// Hooks de ceo-base: solo quedan 2 entradas de arranque que imprimen las reglas y el perfil.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, mkdtempSync, mkdirSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';

import { raiz } from './ayuda.mjs';

const base = join(raiz, 'plugins/ceo-base');
const S = join(base, 'scripts');
const leer = (r) => readFileSync(join(raiz, r), 'utf8');
const inyectar = (modo, env, input) => spawnSync('bash', [join(S, 'inyectar-reglas.sh'), ...(modo ? [modo] : [])], { env, input, encoding: 'utf8' });

function entorno() {
  const home = mkdtempSync(join(tmpdir(), 'hk-'));
  return { home, env: { HOME: home, USERPROFILE: home, PATH: process.env.PATH } };
}
function todos(dir, salida = []) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) todos(p, salida);
    else salida.push(p);
  }
  return salida;
}

test('hooks.json: solo SessionStart con 2 entradas a inyectar-reglas.sh', () => {
  const h = JSON.parse(leer('plugins/ceo-base/hooks/hooks.json')).hooks;
  assert.deepEqual(Object.keys(h), ['SessionStart']);
  const cmds = h.SessionStart.flatMap((x) => x.hooks.map((y) => y.command));
  assert.deepEqual(cmds, [
    'bash "${CLAUDE_PLUGIN_ROOT}/scripts/inyectar-reglas.sh" reglas',
    'bash "${CLAUDE_PLUGIN_ROOT}/scripts/inyectar-reglas.sh" perfil',
  ]);
  assert.ok(existsSync(join(S, 'inyectar-reglas.sh')));
});

test('ceo-base sin .py', () => {
  assert.deepEqual(todos(base).filter((f) => /\.(py|pyc)$/.test(f) || f.includes('__pycache__')), []);
});

test('inyectar-reglas: entrada basura o vacía, sin HOME preparado, no rompe ni escribe errores', () => {
  for (const modo of ['reglas', 'perfil', undefined]) {
    for (const basura of ['', 'no es json', '[]', 'null', '{"cwd": 5, "prompt": 7}']) {
      const r = inyectar(modo, entorno().env, basura);
      assert.equal(r.status, 0, `${modo} ${basura}: ${r.stderr}`);
      assert.equal(r.stderr, '', `${modo} ${basura} no debe escribir errores`);
    }
  }
  assert.equal(inyectar('perfil', entorno().env, '').stdout, '', 'sin perfil, el modo perfil calla');
});

test('lo que imprime cada hook de arranque cabe bajo 10 000 caracteres, con perfil y lecciones grandes', () => {
  const e = entorno();
  mkdirSync(join(e.home, '.claude/mi-perfil'), { recursive: true });
  writeFileSync(join(e.home, '.claude/mi-perfil/ceo.md'), 'x'.repeat(9000));
  writeFileSync(join(e.home, '.claude/mi-perfil/lecciones-globales.md'), 'y'.repeat(5000));
  for (const modo of ['reglas', 'perfil']) {
    const r = inyectar(modo, e.env);
    assert.ok([...r.stdout].length < 10000 - (modo === 'perfil' ? 0 : 500), `${modo}: ${[...r.stdout].length}`);
  }
});

test('nada personal en los hooks, el recetario ni las skills; sin rutas fijas', () => {
  // solo en el repo privado: sin la lista de privacidad solo se revisa lo demás
  const priv = (existsSync(join(raiz, 'scripts/privacidad.txt')) ? leer('scripts/privacidad.txt') : '').split('\n').filter((l) => /^[is] /.test(l))
    .map((l) => new RegExp(l.slice(2), l[0] === 'i' ? 'i' : ''));
  const archivos = ['plugins/ceo-base/scripts/inyectar-reglas.sh', 'plugins/ceo-base/hooks/hooks.json',
    'plugins/ceo-base/recetario.md', 'plugins/ceo-base/skills/forma-de-trabajar/SKILL.md', 'plugins/ceo-base/skills/forma-de-trabajar/decisiones-y-memoria.md',
    'plugins/ceo-base/skills/usar-la-app/SKILL.md', 'plugins/complementos/skills/buscar-skill/SKILL.md'];
  for (const f of archivos) {
    const t = leer(f);
    assert.doesNotMatch(t, /\bJoseph\b|importante\/|Desktop\//, f);
    for (const re of priv) assert.doesNotMatch(t, re, `${f} ${re}`);
  }
});
