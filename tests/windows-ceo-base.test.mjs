// ceo-base en Windows: reglas sin iconv y HOME con tildes en UTF-8.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, chmodSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, delimiter } from 'node:path';

import { raiz, entornoCasa, BASH } from './ayuda.mjs';

const scripts = join(raiz, 'plugins/ceo-base/scripts');

function falso(dir, nombre, cuerpo) {
  const f = join(dir, nombre);
  writeFileSync(f, `#!/bin/sh\n${cuerpo}\n`);
  chmodSync(f, 0o755);
}
const dirTemp = () => mkdtempSync(join(tmpdir(), 'falso-'));
const conPath = (env, dir) => ({ ...env, PATH: `${dir}${delimiter}${env.PATH}` });

test('inyectar-reglas perfil con iconv roto', () => {
  const { home, env } = entornoCasa();
  mkdirSync(join(home, '.claude/mi-perfil'), { recursive: true });
  writeFileSync(join(home, '.claude/mi-perfil/ceo.md'), Buffer.concat([Buffer.from('Me llamo José '), Buffer.from([0xff]), Buffer.from(' fin\n')]));
  const d = dirTemp();
  falso(d, 'iconv', 'exit 127');
  const r = spawnSync(BASH, [join(scripts, 'inyectar-reglas.sh'), 'perfil'], { env: conPath(env, d) });
  assert.equal(r.status, 0);
  assert.ok(r.stdout.toString('utf8').includes('José'));
  assert.ok(r.stdout.includes(0xff), 'sin iconv el texto pasa tal cual');
});

test('inyectar-reglas con HOME "José Pérez" lee el perfil en UTF-8', () => {
  const { home, env } = entornoCasa('José Pérez');
  mkdirSync(join(home, '.claude/mi-perfil'), { recursive: true });
  writeFileSync(join(home, '.claude/mi-perfil/ceo.md'), 'Quiero ñandú, canción y acción — José\n');
  const r = spawnSync(BASH, [join(scripts, 'inyectar-reglas.sh'), 'perfil'], { env, encoding: 'buffer' });
  assert.equal(r.status, 0);
  assert.ok(r.stdout.toString('utf8').includes('ñandú, canción y acción — José'));
});
