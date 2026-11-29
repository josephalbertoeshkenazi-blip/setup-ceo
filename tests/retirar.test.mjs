// retirar.sh: apaga una sola vez, en settings.json del dueño, las 4 piezas que quedaron vacías en 2.5.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync, existsSync, statSync, symlinkSync, utimesSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

import { raiz, entornoCasa, BASH, aPosix } from './ayuda.mjs';

const scripts = join(raiz, 'plugins/actualizaciones/scripts');

function mundo({ plugins, crudo, env: extra = {} } = {}) {
  const { home, env } = entornoCasa();
  const conf = join(home, '.claude');
  mkdirSync(join(conf, 'mi-perfil'), { recursive: true });
  writeFileSync(join(conf, 'mi-perfil/ceo.md'), '# Perfil de José\nNo se toca.\n');
  const sf = join(conf, 'settings.json');
  if (plugins !== undefined) writeFileSync(sf, JSON.stringify({ permissions: { allow: ['Bash(ls)'] }, enabledPlugins: plugins }));
  if (crudo !== undefined) writeFileSync(sf, crudo);
  const datos = join(conf, 'plugins/data/actualizaciones-setup-ceo');
  return { home, conf, sf, datos, env: { ...env, ...extra } };
}
const correr = (w) =>
  spawnSync(BASH, ['-c', `cd "${aPosix(scripts)}" && . comun.sh; . ajustes.sh; . retirar.sh; retirar_viejos`], { encoding: 'utf8', env: w.env });
const leer = (f) => JSON.parse(readFileSync(f, 'utf8'));
const sha = (f) => createHash('sha256').update(readFileSync(f)).digest('hex');
const VIEJOS = { 'negocios@setup-ceo': true, 'avisos@setup-ceo': true, 'ceo-base@setup-ceo': true, 'otro@x': true };

test('quita los 4 retirados y deja lo demás', () => {
  const w = mundo({ plugins: { ...VIEJOS, 'programar@setup-ceo': true, 'sugerencias@setup-ceo': false } });
  const r = correr(w);
  assert.match(r.stdout, /^CAMBIO: /);
  assert.equal(r.status, 0);
  const d = leer(w.sf);
  assert.deepEqual(d.enabledPlugins, { 'ceo-base@setup-ceo': true, 'otro@x': true });
  assert.deepEqual(d.permissions, { allow: ['Bash(ls)'] });
  assert.ok(existsSync(`${w.sf}.antes-de-setup-ceo`));
});

test('perfil intacto', () => {
  const w = mundo({ plugins: VIEJOS });
  const antes = sha(join(w.conf, 'mi-perfil/ceo.md'));
  correr(w);
  assert.equal(sha(join(w.conf, 'mi-perfil/ceo.md')), antes);
});

test('una sola vez', () => {
  const w = mundo({ plugins: VIEJOS });
  assert.match(correr(w).stdout, /^CAMBIO: /);
  assert.ok(existsSync(join(w.datos, 'limpieza-2.5')));
  const d = leer(w.sf);
  d.enabledPlugins['negocios@setup-ceo'] = true;
  writeFileSync(w.sf, JSON.stringify(d));
  assert.equal(correr(w).stdout, 'SIN-CAMBIO\n');
  assert.equal(leer(w.sf).enabledPlugins['negocios@setup-ceo'], true);
});

test('sin retirados no escribe', () => {
  const w = mundo({ plugins: { 'ceo-base@setup-ceo': true } });
  const viejo = new Date(2020, 0, 1);
  utimesSync(w.sf, viejo, viejo);
  const m = statSync(w.sf).mtimeMs;
  assert.equal(correr(w).stdout, 'SIN-CAMBIO\n');
  assert.equal(statSync(w.sf).mtimeMs, m);
  assert.ok(existsSync(join(w.datos, 'limpieza-2.5')));
  assert.ok(!existsSync(`${w.sf}.antes-de-setup-ceo`));
});

test('settings inválido: omite, no toca y no deja marca', () => {
  const w = mundo({ crudo: '{ esto no es json' });
  assert.equal(correr(w).stdout, 'OMITIDO: settings-invalido\n');
  assert.equal(readFileSync(w.sf, 'utf8'), '{ esto no es json');
  assert.ok(!existsSync(join(w.datos, 'limpieza-2.5')));
});

test('symlink roto: omite y no deja marca', () => {
  const w = mundo({});
  symlinkSync(join(w.conf, 'no-existe.json'), w.sf);
  assert.equal(correr(w).stdout, 'OMITIDO: settings-invalido\n');
  assert.ok(!existsSync(join(w.datos, 'limpieza-2.5')));
});

test('sin perl', () => {
  const w = mundo({ plugins: VIEJOS, env: { JSON_SIN_PERL: '1' } });
  const antes = readFileSync(w.sf, 'utf8');
  assert.equal(correr(w).stdout, 'OMITIDO: sin-perl\n');
  assert.equal(readFileSync(w.sf, 'utf8'), antes);
  assert.ok(!existsSync(join(w.datos, 'limpieza-2.5')));
});

test('HOME con espacios y acentos (ruta de Windows)', () => {
  const w = mundo({ plugins: VIEJOS });
  assert.match(w.home, /José Pérez$/);
  assert.match(correr(w).stdout, /^CAMBIO: /);
  assert.equal(leer(w.sf).enabledPlugins['avisos@setup-ceo'], undefined);
});

test('no pisa un respaldo viejo', () => {
  const w = mundo({ plugins: VIEJOS });
  writeFileSync(`${w.sf}.antes-de-setup-ceo`, 'ORIGINAL');
  assert.match(correr(w).stdout, /^CAMBIO: /);
  assert.equal(readFileSync(`${w.sf}.antes-de-setup-ceo`, 'utf8'), 'ORIGINAL');
});

test('settings sin enabledPlugins: SIN-CAMBIO', () => {
  const w = mundo({ crudo: '{"a":1}' });
  assert.equal(correr(w).stdout, 'SIN-CAMBIO\n');
});
