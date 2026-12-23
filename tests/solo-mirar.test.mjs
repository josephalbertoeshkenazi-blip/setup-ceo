// Portero de "solo mirar": el hook que tranca las herramientas de escritura y la comprobación antes de leer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync, existsSync, statSync, chmodSync } from 'node:fs';
import { join } from 'node:path';

import { raiz, esWindows, entornoCasa, fingirWindows, BASH, sepPath } from './ayuda.mjs';

const dir = join(raiz, 'plugins/adaptar/scripts');
const portero = join(dir, 'solo-mirar.sh');
const comprobar = join(dir, 'comprobar-solo-mirar.sh');

const ESCRIBEN = ['send_message', 'reply', 'forward', 'create_draft', 'trash_thread', 'create_event', 'share_file',
  'create_label', 'update_event', 'copy_file', 'request_access', 'move_file', 'upload_file', 'delete_label', 'send_draft',
  'trash_message', 'untrash_thread', 'mark_message_spam', 'unmark_thread_spam', 'apply_sensitive_thread_label',
  'label_message', 'unlabel_thread', 'respond_to_event', 'slack_send_message', 'gmail_reply', 'chat_forward',
  'save_draft', 'bulk_delete', 'move_to_trash', 'report_spam', 'set_sensitive', 'page_share'];
const VERBOS = ['archive', 'modify', 'batch', 'set', 'add', 'remove', 'insert', 'patch', 'edit', 'write', 'cancel', 'accept',
  'decline', 'invite', 'star', 'mute', 'snooze', 'import', 'restore', 'rename', 'publish', 'post', 'schedule', 'approve',
  'append', 'clear', 'react', 'submit', 'pay', 'execute', 'merge', 'resize', 'comment'];
const CON_VERBO = VERBOS.flatMap((v) => [`${v}_thing`, `app_${v}_thing`]);
const LEEN = ['get_message', 'search_threads', 'get_draft', 'list_labels', 'list_events', 'read_file_content',
  'download_file_content', 'fetch_page', 'find_contact', 'query_database', 'list_drafts'];
// Nombres que no anuncian nada: como no empiezan como una lectura, cuentan como escritura.
const RAROS = ['suggest_time', 'foo_bar', 'archive_thread', 'thing'];

const marca = (home) => join(home, '.claude', 'mi-perfil', 'solo-mirar.md');
function casa({ prendido = true } = {}) {
  const c = entornoCasa();
  if (prendido) {
    mkdirSync(join(c.home, '.claude', 'mi-perfil'), { recursive: true });
    writeFileSync(marca(c.home), 'solo mirar\n');
  }
  return c;
}
const correr = (script, args, env, input = '', cwd = env.HOME || undefined) =>
  spawnSync(BASH, [script, ...args], { encoding: 'utf8', env, input, cwd });
const pedido = (herramienta, entrada = {}) =>
  JSON.stringify({ session_id: 's', hook_event_name: 'PreToolUse', tool_name: herramienta, tool_input: entrada });
const gancho = (env, input) => correr(portero, [], env, input);

test('portero prendido: tranca las herramientas de escritura con una línea "Solo mirar:"', () => {
  const { env } = casa();
  for (const h of ['send_message', 'reply', 'forward', 'create_draft', 'trash_thread', 'create_event', 'share_file', 'foo_bar']) {
    const r = gancho(env, pedido(`mcp__abc123__${h}`));
    assert.equal(r.status, 2, h);
    assert.equal(r.stderr, `Solo mirar: mcp__abc123__${h} está trancado mientras te conozco (no envío, no respondo, no borro ni cambio nada). Si la persona quiere cambiarlo, que lo pida y se apaga con su sí.\n`);
    assert.equal(r.stdout, '');
  }
});

test('portero prendido: deja pasar las que solo leen', () => {
  const { env } = casa();
  for (const h of ['get_message', 'search_threads', 'get_draft', 'list_labels', 'list_events', 'read_file_content']) {
    const r = gancho(env, pedido(`mcp__abc123__${h}`));
    assert.equal(r.status, 0, `${h}: ${r.stderr}`);
    assert.equal(r.stderr, '', h);
  }
});

test('portero prendido: sin tool_name, vacío o roto se cierra', () => {
  const { env } = casa();
  for (const input of ['', '{}', 'esto no es json', '{"tool_name":""}', '{"tool_input":{"texto":"\\"tool_name\\": \\"get_x\\""}}']) {
    const r = gancho(env, input);
    assert.equal(r.status, 2, JSON.stringify(input));
    assert.match(r.stderr, /^Solo mirar:/, JSON.stringify(input));
  }
});

test('portero: un "tool_name" metido en los datos no tapa a la herramienta que escribe', () => {
  const { env } = casa();
  for (const adentro of ['get_message', 'Bash']) {
    const input = JSON.stringify({ tool_input: { tool_name: adentro }, tool_name: 'mcp__x__send_message' });
    assert.equal(gancho(env, input).status, 2, adentro);
  }
});

test('portero apagado: deja pasar, aunque la entrada esté vacía o rota', () => {
  const { env } = casa({ prendido: false });
  for (const input of [pedido('mcp__abc123__send_message'), '', '{}']) {
    const r = gancho(env, input);
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stderr, '');
  }
});

test('portero: cualquier error se cierra (HOME vacío o sin definir, o sin las herramientas del sistema)', () => {
  const { env } = casa();
  for (const previo of ['HOME=""; export HOME', 'unset HOME']) {
    const r = spawnSync(BASH, ['-c', `${previo}; "$1" "$2"`, '_', BASH, portero], { encoding: 'utf8', env, input: pedido('mcp__x__get_message') });
    assert.equal(r.status, 2, previo);
    assert.match(r.stderr, /^Solo mirar:/, previo);
  }
  const sinNada = spawnSync(BASH, ['-c', 'PATH=/no-existe; export PATH; "$1" "$2"', '_', BASH, portero],
    { encoding: 'utf8', env, input: pedido('mcp__x__get_message') });
  assert.equal(sinNada.status, 2, sinNada.stderr);
  assert.match(sinNada.stderr, /^Solo mirar:/m);
});

test('--clasificar: solo lee lo que empieza como lectura; todo lo demás escribe', () => {
  const { env } = casa({ prendido: false });
  for (const [lista, esperado] of [[[...ESCRIBEN, ...CON_VERBO, ...RAROS], 'escribe'], [LEEN, 'lee']]) {
    for (const h of lista) {
      const r = correr(portero, ['--clasificar', `mcp__claude_ai_Gmail__${h}`], env);
      assert.equal(r.status, 0, r.stderr);
      assert.equal(r.stdout, `${esperado}\n`, h);
    }
  }
  assert.equal(correr(portero, ['--clasificar', 'mcp__create_cosas__get_message'], env).stdout, 'lee\n');
});

test('--prender, --estado y --apagar manejan el archivo, una línea cada uno', () => {
  const { home, env } = casa({ prendido: false });
  assert.equal(correr(portero, ['--estado'], env).stdout, 'apagado\n');
  const p = correr(portero, ['--prender'], env);
  assert.equal(p.status, 0, p.stderr);
  assert.match(p.stdout, /^Hice: prendí solo mirar[^\n]*\n$/);
  const texto = readFileSync(marca(home), 'utf8');
  assert.match(texto, /enviar, responder, reenviar, hacer borradores, borrar y cambiar/);
  assert.match(texto, /^Desde: \d{4}-\d{2}-\d{2}$/m);
  assert.equal(correr(portero, ['--estado'], env).stdout, 'prendido\n');
  assert.equal(gancho(env, pedido('mcp__x__send_message')).status, 2);
  const a = correr(portero, ['--apagar'], env);
  assert.equal(a.status, 0, a.stderr);
  assert.match(a.stdout, /^Hice: apagué solo mirar[^\n]*\n$/);
  assert.equal(existsSync(marca(home)), false);
  assert.equal(correr(portero, ['--estado'], env).stdout, 'apagado\n');
});

test('portero: modo desconocido o argumentos de más salen con 2 y dicen el uso', () => {
  const { home, env } = casa({ prendido: false });
  for (const args of [['--nada'], ['--clasificar'], ['--prender', 'x'], ['--estado', 'x']]) {
    const r = correr(portero, args, env);
    assert.equal(r.status, 2, args.join(' '));
    assert.match(r.stderr, /Uso: solo-mirar\.sh/, args.join(' '));
  }
  assert.equal(existsSync(marca(home)), false);
});

const hooks = () => JSON.parse(readFileSync(join(raiz, 'plugins/adaptar/hooks/hooks.json'), 'utf8')).hooks.PreToolUse;
const ORDEN = 'bash "${CLAUDE_PLUGIN_ROOT}/scripts/solo-mirar.sh"';

test('hooks.json: el grupo de conectores se cierra si falla y su matcher cubre toda escritura', () => {
  assert.equal(hooks().length, 2);
  const [grupo] = hooks();
  assert.deepEqual(grupo.hooks, [{ type: 'command', command: ORDEN, timeout: 5, onFailure: 'block' }]);
  assert.ok(grupo.matcher.startsWith('^'));
  const re = new RegExp(grupo.matcher);
  for (const n of [...ESCRIBEN, ...CON_VERBO]) assert.ok(re.test(`mcp__x__${n}`), `no cubre ${n}`);
  for (const n of ['get_message', 'search_threads', 'list_events']) assert.ok(!re.test(`mcp__x__${n}`), `cubre ${n}`);
  for (const n of ['Bash', 'Write', 'send_message']) assert.ok(!re.test(n), `cubre ${n}`);
});

test('hooks.json: la capa extra cuida Bash y los archivos, sin onFailure', () => {
  const grupo = hooks()[1];
  assert.equal(grupo.matcher, '^(Bash|Edit|Write|NotebookEdit)$');
  assert.deepEqual(grupo.hooks, [{ type: 'command', command: ORDEN, timeout: 5 }]);
});

const TOCAN_LA_MARCA = [
  ['Bash', { command: 'rm ~/.claude/mi-perfil/solo-mirar.md' }],
  ['Bash', { command: 'echo "hola" && mv "$HOME/.claude/mi-perfil/solo-mirar.md" /tmp/x' }],
  ['Edit', { file_path: '/Users/x/.claude/mi-perfil/solo-mirar.md', old_string: 'a', new_string: 'b' }],
  ['Write', { file_path: 'C:\\Users\\José\\.claude\\mi-perfil\\solo-mirar.md', content: '' }],
  ['Write', { file_path: '/Users/x/.claude/Mi-Perfil/SOLO-MIRAR.md', content: '' }],
  ['NotebookEdit', { notebook_path: '/Users/x/.claude/mi-perfil/solo-mirar.md', new_source: '' }],
];
const NO_LA_TOCAN = [
  ['Bash', { command: 'ls -la' }],
  ['Bash', { command: 'bash "/x/adaptar/scripts/solo-mirar.sh" --apagar' }],
  ['Bash', { command: 'bash /x/scripts/solo-mirar.sh --estado' }],
  ['Bash', { command: '/x/scripts/solo-mirar.sh --prender' }],
  ['Write', { file_path: '/x/notas.md', content: 'ver "file_path": "~/.claude/mi-perfil/solo-mirar.md"' }],
  ['Edit', { file_path: '/x/a.md', old_string: 'mi-perfil/solo-mirar.md', new_string: 'b' }],
  ['Bash', {}],
];

test('capa extra: prendido, no deja tocar el archivo de solo mirar; el resto pasa', () => {
  const { env } = casa();
  for (const [h, entrada] of TOCAN_LA_MARCA) {
    const r = gancho(env, pedido(h, entrada));
    assert.equal(r.status, 2, `${h} ${JSON.stringify(entrada)}`);
    assert.equal(r.stderr, 'Solo mirar: ese archivo solo lo cambia solo-mirar.sh con el sí de la persona.\n');
  }
  for (const [h, entrada] of NO_LA_TOCAN) {
    const r = gancho(env, pedido(h, entrada));
    assert.equal(r.status, 0, `${h} ${JSON.stringify(entrada)}: ${r.stderr}`);
  }
});

test('capa extra: apagado, todo pasa', () => {
  const { env } = casa({ prendido: false });
  for (const [h, entrada] of TOCAN_LA_MARCA) assert.equal(gancho(env, pedido(h, entrada)).status, 0, h);
});

test('los dos scripts son ejecutables, con bash estricto y sin red, jq ni python', () => {
  for (const s of [portero, comprobar]) {
    const t = readFileSync(s, 'utf8');
    assert.ok(t.startsWith('#!/bin/bash\n'), s);
    assert.match(t, /^set -euo pipefail$/m, s);
    assert.doesNotMatch(t, /\b(curl|wget|jq|python3?)\b/, s);
    if (!esWindows) assert.ok(statSync(s).mode & 0o111, s);
  }
});

// ---- comprobar-solo-mirar.sh ----
const SOLO_LECTURA = ['mcp__x__get_message', 'mcp__x__search_threads', 'mcp__x__list_events'];
function conClaude(env, version) {
  const bin = entornoCasa().home;
  writeFileSync(join(bin, 'claude'), `#!/bin/sh\necho "${version} (Claude Code)"\n`);
  chmodSync(join(bin, 'claude'), 0o755);
  return { ...env, PATH: `${bin}${sepPath}${env.PATH}` };
}
function revisar(c, nombres = SOLO_LECTURA, { conector = 'correo', env = conClaude(c.env, '2.1.300'), cwd } = {}) {
  const r = correr(comprobar, [conector], env, nombres.map((n) => `${n}\n`).join(''), cwd);
  assert.equal(r.status, 0, r.stderr);
  const lineas = r.stdout.trimEnd().split('\n');
  const resultado = lineas.pop();
  const chequeos = {};
  for (const l of lineas) {
    const m = l.match(/^CHEQUEO id=([a-z-]+) estado=(ok|falla|pendiente) detalle=(.+)$/);
    assert.ok(m, `línea rara: ${l}`);
    chequeos[m[1]] = { estado: m[2], detalle: m[3] };
  }
  return { resultado, chequeos };
}
function ajustes(base, archivo, modo) {
  mkdirSync(join(base, '.claude'), { recursive: true });
  writeFileSync(join(base, '.claude', archivo), JSON.stringify({ permissions: { defaultMode: modo } }, null, 2));
}

test('comprobar: solo lectura, portero prendido y ajustes limpios dan leer, con el conector', () => {
  const c = casa();
  ajustes(c.home, 'settings.json', 'default');
  for (const conector of ['correo', 'calendario', 'archivos']) {
    const { resultado, chequeos } = revisar(c, ['', `  ${SOLO_LECTURA[0]}  `, '   ', ...SOLO_LECTURA.slice(1)], { conector });
    assert.equal(resultado, `RESULTADO: leer ${conector}`);
    for (const id of ['bloqueado-en-claude', 'portero', 'portero-activo', 'modo-permisos', 'version']) assert.equal(chequeos[id]?.estado, 'ok', id);
  }
});

test('comprobar: siempre queda pendiente ver que Claude Code cargó el hook', () => {
  const { chequeos } = revisar(casa());
  assert.deepEqual(chequeos['portero-cargado'], { estado: 'pendiente',
    detalle: 'pendiente PC Windows y cuenta de prueba: el autoexamen corre el script a mano; falta ver que Claude Code cargó el hook y frena un envío real' });
});

test('comprobar: en correo, una herramienta de escritura a la vista da no-leer y la nombra', () => {
  const { resultado, chequeos } = revisar(casa(), [...SOLO_LECTURA, 'mcp__x__send_message']);
  assert.equal(resultado, 'RESULTADO: no-leer correo');
  assert.equal(chequeos['bloqueado-en-claude'].estado, 'falla');
  assert.match(chequeos['bloqueado-en-claude'].detalle, /mcp__x__send_message/);
});

test('comprobar: en calendario y archivos, las de escritura quedan pendientes y se puede leer', () => {
  for (const conector of ['calendario', 'archivos']) {
    const { resultado, chequeos } = revisar(casa(), [...SOLO_LECTURA, 'mcp__x__create_event'], { conector });
    assert.equal(resultado, `RESULTADO: leer ${conector}`);
    assert.deepEqual(chequeos['bloqueado-en-claude'], { estado: 'pendiente', detalle: 'no están en Blocked en claude.ai; las frena el portero' });
  }
});

test('comprobar: lista vacía da no-leer en los tres', () => {
  for (const conector of ['correo', 'calendario', 'archivos']) {
    for (const lista of [[], ['', '   ']]) {
      const { resultado, chequeos } = revisar(casa(), lista, { conector });
      assert.equal(resultado, `RESULTADO: no-leer ${conector}`);
      assert.equal(chequeos['bloqueado-en-claude'].estado, 'falla');
    }
  }
});

test('comprobar: sin el archivo de solo mirar da no-leer, y la autoprueba no lo crea', () => {
  const c = casa({ prendido: false });
  const { resultado, chequeos } = revisar(c);
  assert.equal(resultado, 'RESULTADO: no-leer correo');
  assert.equal(chequeos['portero-activo'].estado, 'falla');
  assert.equal(chequeos.portero.estado, 'ok');
  assert.equal(existsSync(join(c.home, '.claude')), false);
});

test('comprobar: auto o bypassPermissions dan no-leer, en la casa o en la carpeta; dontAsk no', () => {
  for (const modo of ['auto', 'bypassPermissions', 'dontAsk']) {
    for (const [donde, archivo] of [['casa', 'settings.json'], ['carpeta', 'settings.json'], ['carpeta', 'settings.local.json']]) {
      const c = casa();
      const carpeta = entornoCasa().home;
      ajustes(donde === 'casa' ? c.home : carpeta, archivo, modo);
      const { resultado, chequeos } = revisar(c, SOLO_LECTURA, { cwd: carpeta });
      const pasa = modo === 'dontAsk';
      assert.equal(chequeos['modo-permisos'].estado, pasa ? 'ok' : 'falla', `${modo} ${donde} ${archivo}`);
      assert.equal(resultado, pasa ? 'RESULTADO: leer correo' : 'RESULTADO: no-leer correo');
    }
  }
});

test('comprobar: con un Claude Code anterior a 2.1.295 da no-leer', () => {
  for (const [version, estado] of [['2.1.294', 'falla'], ['2.0.999', 'falla'], ['1.9.999', 'falla'], ['2.1.295', 'ok'], ['2.2.0', 'ok'], ['3.0.0', 'ok'], ['raro', 'pendiente']]) {
    const c = casa();
    const { resultado, chequeos } = revisar(c, SOLO_LECTURA, { env: conClaude(c.env, version) });
    assert.equal(chequeos.version.estado, estado, version);
    assert.equal(resultado, estado === 'falla' ? 'RESULTADO: no-leer correo' : 'RESULTADO: leer correo', version);
    if (estado === 'falla') assert.match(chequeos.version.detalle, /onFailure necesita Claude Code 2\.1\.295 o más nuevo/);
  }
});

test('comprobar: sin claude en el PATH la versión queda pendiente y no cambia el resultado', () => {
  const c = casa();
  // Solo las carpetas del sistema, fijadas dentro de bash para que valga igual en Mac y en Git Bash.
  const r = spawnSync(BASH, ['-c', 'PATH=/usr/bin:/bin; export PATH; "$1" "$2" correo', '_', BASH, comprobar],
    { encoding: 'utf8', env: c.env, cwd: c.home, input: `${SOLO_LECTURA[0]}\n` });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^CHEQUEO id=version estado=pendiente /m);
  assert.match(r.stdout, /\nRESULTADO: leer correo\n$/);
});

test('comprobar: en Windows avisa "pendiente PC Windows" y eso no cambia el resultado', () => {
  const c = casa();
  const { resultado, chequeos } = revisar(c, SOLO_LECTURA, { env: fingirWindows(conClaude(c.env, '2.1.300')) });
  assert.equal(chequeos.windows?.estado, 'pendiente');
  assert.equal(chequeos.windows.detalle, 'pendiente PC Windows: los candados no se han probado en una PC Windows real (ver docs/probar-onboarding-en-windows.md)');
  assert.equal(resultado, 'RESULTADO: leer correo');
  assert.equal(Boolean(revisar(c).chequeos.windows), esWindows);
});

test('comprobar: sin conector, con uno raro o con argumentos de más sale con 2', () => {
  for (const args of [[], ['otra'], ['correo', 'x']]) {
    const r = correr(comprobar, args, casa().env);
    assert.equal(r.status, 2, args.join(' '));
    assert.match(r.stderr, /Uso: comprobar-solo-mirar\.sh/, args.join(' '));
  }
});
