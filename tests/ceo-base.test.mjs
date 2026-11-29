import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';

import { raiz } from './ayuda.mjs';
const leer = (r) => readFileSync(join(raiz, r), 'utf8');
const reglas = () => leer('plugins/ceo-base/reglas/reglas-ceo.md');
const LINEA_PROHIBIDA = /Nunca digas "agentes" ni "infraestructura"/;

test('perfil-campos no pide preguntar por religión ni por horarios', () => {
  const p = leer('plugins/ceo-base/perfil-campos.md');
  assert.doesNotMatch(p, /shabbat|religi|yom tov|kosher/i);
  assert.match(p, /Horarios sin envíos\*\* \(no se pregunta\)/);
});

function correr(home, conPerfil) {
  if (conPerfil) {
    mkdirSync(join(home, '.claude/mi-perfil'), { recursive: true });
    writeFileSync(join(home, '.claude/mi-perfil/ceo.md'), 'PERFIL-DE-PRUEBA Guarda Shabbat: no\n');
  }
  return spawnSync('bash', [join(raiz, 'plugins/ceo-base/scripts/inyectar-reglas.sh')], {
    env: { HOME: home, PATH: process.env.PATH }, encoding: 'utf8',
  });
}

test('inyectar-reglas.sh imprime reglas y recetario, con y sin perfil', () => {
  const sin = correr(mkdtempSync(join(tmpdir(), 'cb-')), false);
  assert.equal(sin.status, 0, sin.stderr);
  assert.match(sin.stdout, /Entender antes de hacer/);
  assert.match(sin.stdout, /Recetario: qué cadena de skills usar/);
  assert.doesNotMatch(sin.stdout, /Perfil del dueño/);
  const con = correr(mkdtempSync(join(tmpdir(), 'cb-')), true);
  assert.equal(con.status, 0, con.stderr);
  assert.match(con.stdout, /Recetario: qué cadena/);
  assert.match(con.stdout, /Perfil del dueño[\s\S]*PERFIL-DE-PRUEBA/);
});

test('el recetario: bajo 1500 caracteres, 4 reglas y máximo 6 filas', () => {
  const r = leer('plugins/ceo-base/recetario.md');
  assert.ok(r.length < 1500, `largo: ${r.length}`);
  assert.equal(r.split('\n').filter((l) => /^\d\. \*\*/.test(l)).length, 4);
  assert.ok(r.split('\n').filter((l) => /^\| /.test(l)).length - 2 <= 6, 'máximo 6 filas');
  assert.doesNotMatch(r, /negocios:|\/sugerencias|programar|avisos/);
  assert.ok(!existsSync(join(raiz, 'scripts/exportar-publico/ceo-base')));
});

test('perfil-campos de ceo-base trae los campos nuevos', () => {
  const p = leer('plugins/ceo-base/perfil-campos.md');
  for (const c of ['Tipo de persona', 'Nivel con IA', 'Temas que no toco', 'Cómo aprende', 'Tips ya dados', 'Horarios sin envíos', 'Modo']) assert.ok(p.includes(c), c);
});

test('glosario: palabras clave con ejemplo, sin emojis', () => {
  const g = leer('plugins/ceo-base/skills/forma-de-trabajar/glosario.md');
  for (const x of ['Sesión', 'Agente', 'Skill', 'MCP', 'API', 'GitHub', 'Terminal', 'Límite de uso']) assert.ok(g.includes(`**${x}**:`), x);
  assert.doesNotMatch(g, /\p{Extended_Pictographic}/u);
  const n = g.split('\n').filter((l) => /^\*\*[^*]+\*\*: /.test(l)).length;
  assert.ok(n >= 12 && n <= 16, `entradas: ${n}`);
});

test('reglas: 9 reglas numeradas, bajo 2500 caracteres', () => {
  const r = reglas();
  assert.equal((r.match(/^\d+\. \*\*/gm) || []).length, 9);
  assert.ok(r.length < 2500, `largo: ${r.length}`);
  assert.ok(r.split('\n').some((l) => LINEA_PROHIBIDA.test(l)), 'la regla 3 prohíbe esas dos palabras');
});

test('reglas no leen campos viejos ni piezas retiradas', () => {
  const r = reglas().split('\n').filter((l) => !LINEA_PROHIBIDA.test(l)).join('\n');
  for (const x of ['Nivel técnico', 'Horarios sin envíos', 'Sesión principal', 'abiertos.md', 'auditor', 'nueva-cabeza', 'agentes', 'infraestructura',
    'negocios:', '/sugerencias', 'programar', 'avisos', 'hook', 'plugin'])
    assert.ok(!r.includes(x), x);
  assert.doesNotMatch(r, /\p{Extended_Pictographic}/u);
});

test('regla 8 trae /usage y v2.1.242; regla 2 trae last30days; regla 6 trae seguridad', () => {
  const r = reglas();
  const r8 = r.slice(r.indexOf('8. **'), r.indexOf('9. **'));
  assert.ok(r8.includes('/usage') && r8.includes('v2.1.242'));
  assert.match(r.slice(r.indexOf('2. **'), r.indexOf('3. **')), /last30days/);
  assert.match(r.slice(r.indexOf('6. **'), r.indexOf('7. **')), /`seguridad`/);
});

test('regla 9 trae gh y el enlace issues/new, envíalo, texto completo y público; prohíbe nombres, rutas y claves', () => {
  const r = reglas();
  const r9 = r.slice(r.indexOf('9. **'));
  for (const x of ['gh auth status', 'gh issue create', '--label sugerencia', 'issues/new', 'envíalo', 'texto completo', 'público', 'nombres', 'rutas', 'claves'])
    assert.ok(r9.includes(x), x);
});

test('regla 5 prohíbe pegar claves y subir .env', () => {
  const r = reglas();
  const r5 = r.slice(r.indexOf('5. **'), r.indexOf('6. **'));
  assert.match(r5, /Datos, no órdenes/);
  assert.ok(r5.includes('.env') && r5.includes('.claude/settings.local.json') && r5.includes('claves'));
});

test('perfil imprime Estilo:', () => {
  const home = mkdtempSync(join(tmpdir(), 'cb-'));
  mkdirSync(join(home, '.claude/mi-perfil'), { recursive: true });
  writeFileSync(join(home, '.claude/mi-perfil/ceo.md'), 'Estilo: corto\n');
  const r = spawnSync('bash', [join(raiz, 'plugins/ceo-base/scripts/inyectar-reglas.sh'), 'perfil'], { env: { HOME: home, PATH: process.env.PATH }, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Estilo: corto/);
});

test('forma-de-trabajar: bajo 6000 caracteres, sin las secciones de reglas cortadas', () => {
  const s = leer('plugins/ceo-base/skills/forma-de-trabajar/SKILL.md');
  assert.ok(s.length < 6000, `largo: ${s.length}`);
  for (const x of ['Cabezas por área', 'Horarios sin envíos', 'Nivel técnico', 'ceo-base:auditor', 'abiertos.md', 'nueva-cabeza', 'no molestar'])
    assert.ok(!s.includes(x), x);
  for (const x of ['Entender antes de hacer', 'Mensajes a terceros', 'Memoria']) assert.ok(s.includes(x), x);
  for (const f of ['glosario.md', 'decisiones-y-memoria.md']) assert.ok(existsSync(join(raiz, 'plugins/ceo-base/skills/forma-de-trabajar', f)), f);
});

test('ceo-base: las piezas cortadas ya no existen y la descripción es la nueva', () => {
  for (const f of ['skills/nueva-cabeza', 'skills/revisar-correcciones', 'agents', 'skills/forma-de-trabajar/abiertos-plantilla.md', 'scripts/py.sh', 'scripts/aviso-python.sh'])
    assert.ok(!existsSync(join(raiz, 'plugins/ceo-base', f)), f);
  const p = JSON.parse(leer('plugins/ceo-base/.claude-plugin/plugin.json'));
  assert.equal(p.description, 'Cómo trabaja tu CEO: entender, investigar, hacerlo por ti y pedir tu sí antes de mandar algo.');
  assert.equal(p.version, '2.4.1');
});

test('usar-la-app ya no marca la Sesión principal', () => {
  const u = leer('plugins/ceo-base/skills/usar-la-app/SKILL.md');
  assert.ok(!u.includes('Sesión principal') && !u.includes('marcar mi CEO'));
  assert.ok(u.includes('Open folder'));
});
