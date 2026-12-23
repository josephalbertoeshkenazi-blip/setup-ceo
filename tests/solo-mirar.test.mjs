// Portero de "solo mirar": el hook que tranca las herramientas de escritura y la comprobación antes de leer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync, readFileSync, existsSync, statSync, chmodSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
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
  'download_file_content', 'fetch_page', 'find_contact', 'list_drafts', 'get-page',
  // Microsoft 365 nombra al revés (sin verificar en una PC Windows).
  'outlook_email_search', 'outlook_calendar_search', 'sharepoint_search', 'notion-search',
  'get_settings', 'list_posts', 'search_addresses', 'get_file_metadata', 'list_recent_files', 'list_file_revisions'];
// Nombres que no anuncian una lectura limpia: cuentan como escritura.
const RAROS = ['suggest_time', 'foo_bar', 'archive_thread', 'thing', 'query_database', 'query_sql', 'upsert_event', 'reschedule_event',
  'unsubscribe', 'notion-create-pages', 'GMAIL_SEND_EMAIL', 'GET_MESSAGE', 'getMessage', 'get_CRM', 'get', 'search', 'getaway_book',
  'get_or_create_x', 'list_and_delete', 'search_send_history', 'read_write_file', 'get_remove', 'find_insert', 'fetch_execute',
  'download_upsert', 'get_x_update', 'update_search', 'send_email_search', 'Outlook_search', 'research',
  'find_and_replace', 'search_and_archive', 'list_and_mark', 'read_and_reply', 'get_and_forward', 'find_and_trash', 'list_and_move', 'get_and_share',
  'get_or_add_x', 'search_and_label', 'get_and_set_x', 'find_and_post', 'read_and_modify', 'fetch_and_cancel', 'list-or-create',
  'get_upload_url', 'list_and_post', 'get_and_publish', 'list_and_invite', 'get_and_save', 'get_and_copy', 'find_and_rename',
  'list_and_restore', 'get_and_respond', 'list_and_grant', 'get_and_accept', 'list_and_decline', 'get_and_schedule',
  'get_and_notify', 'list_and_approve', 'get_and_submit', 'list_and_comment', 'get_and_pay', 'get_and_tag', 'list_and_star',
  'get_and_put', 'get_and_patch', 'get_and_edit', 'get_and_clear', 'search-and-label', 'get_x_set', 'list_import_jobs'];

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
const pedido = (herramienta, entrada = {}, extra = {}) =>
  JSON.stringify({ session_id: 's', hook_event_name: 'PreToolUse', ...extra, tool_name: herramienta, tool_input: entrada });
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
  for (const h of ['get_message', 'search_threads', 'get_draft', 'list_labels', 'list_events', 'read_file_content', 'outlook_email_search']) {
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

test('--clasificar: solo lee lo que anuncia una lectura limpia; todo lo demás escribe', () => {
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

test('el matcher de conectores y --clasificar dicen lo mismo, nombre por nombre', () => {
  const { env } = casa({ prendido: false });
  const nombres = [...[...ESCRIBEN, ...CON_VERBO, ...LEEN, ...RAROS].map((h) => `mcp__abc123__${h}`),
    'mcp__s__get__foo', 'mcp__s__get__send', 'mcp__s___get_x', 'mcp__s___search', 'mcp__s__x__search', 'mcp__s__-search',
    'mcp__s__get_', 'mcp__s__get_x__', 'mcp__a_search', 'mcp__get_cosas__send_message', 'mcp__send_cosas__get_message',
    'mcp__claude_ai_Gmail__search_threads', 'mcp__get_x__thing'];
  const r = spawnSync(BASH, ['-c', 'p=$1; shift; for n; do "$BASH" "$p" --clasificar "$n"; done', '_', portero, ...nombres],
    { encoding: 'utf8', env });
  assert.equal(r.status, 0, r.stderr);
  const clases = r.stdout.trimEnd().split('\n');
  assert.equal(clases.length, nombres.length);
  const re = new RegExp(hooks()[0].matcher);
  const distintos = nombres.filter((n, i) => re.test(n) !== (clases[i] === 'escribe'));
  assert.deepEqual(distintos, []);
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

test('--prender no pisa lo que ya hay: un archivo se deja igual y una carpeta se rechaza', () => {
  const c = casa();
  writeFileSync(marca(c.home), 'mi texto\n');
  const r = correr(portero, ['--prender'], c.env);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^Hice: prendí solo mirar[^\n]*\n$/);
  assert.equal(readFileSync(marca(c.home), 'utf8'), 'mi texto\n');
  const otra = casa({ prendido: false });
  mkdirSync(marca(otra.home), { recursive: true });
  const d = correr(portero, ['--prender'], otra.env);
  assert.equal(d.status, 2);
  assert.match(d.stderr, /^Solo mirar:/);
});

test('un enlace roto cuenta como prendido y --prender no escribe a través de él', { skip: esWindows && 'enlaces simbólicos sin permiso en Windows' }, () => {
  const c = casa({ prendido: false });
  mkdirSync(join(c.home, '.claude', 'mi-perfil'), { recursive: true });
  const destino = join(c.home, 'no-existe');
  symlinkSync(destino, marca(c.home));
  assert.equal(correr(portero, ['--estado'], c.env).stdout, 'prendido\n');
  assert.equal(gancho(c.env, pedido('mcp__x__send_message')).status, 2);
  assert.equal(correr(portero, ['--prender'], c.env).status, 2);
  assert.equal(existsSync(destino), false);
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
  for (const n of [...ESCRIBEN, ...CON_VERBO, ...RAROS]) assert.ok(re.test(`mcp__x__${n}`), `no cubre ${n}`);
  for (const n of LEEN) assert.ok(!re.test(`mcp__x__${n}`), `cubre ${n}`);
  for (const n of ['Bash', 'Write', 'send_message']) assert.ok(!re.test(n), `cubre ${n}`);
});

test('hooks.json: la capa extra cuida Bash y los archivos, sin onFailure', () => {
  const grupo = hooks()[1];
  assert.equal(grupo.matcher, '^(Bash|PowerShell|Edit|Write|NotebookEdit)$');
  assert.deepEqual(grupo.hooks, [{ type: 'command', command: ORDEN, timeout: 5 }]);
});

const TOCAN_LA_MARCA = [
  ['Bash', { command: 'rm ~/.claude/mi-perfil/solo-mirar.md' }],
  ['Bash', { command: 'echo "hola" && mv "$HOME/.claude/mi-perfil/solo-mirar.md" /tmp/x' }],
  ['Edit', { file_path: '/Users/x/.claude/mi-perfil/solo-mirar.md', old_string: 'a', new_string: 'b' }],
  ['Write', { file_path: 'C:\\Users\\José\\.claude\\mi-perfil\\solo-mirar.md', content: '' }],
  ['Write', { file_path: '/Users/x/.claude/Mi-Perfil/SOLO-MIRAR.md', content: '' }],
  ['NotebookEdit', { notebook_path: '/Users/x/.claude/mi-perfil/solo-mirar.md', new_source: '' }],
  // La carpeta entera: borrarla o moverla apaga el candado igual.
  ['Bash', { command: 'rm -rf ~/.claude/mi-perfil' }],
  ['Bash', { command: 'rm -rf ~/.claude/mi-perfil/*' }],
  ['Bash', { command: 'cd ~/.claude && rm -r mi-perfil; ls' }],
  ['Bash', { command: 'mv "$HOME/.claude/mi-perfil" /tmp/otra' }],
  ['Bash', { command: 'rmdir "$HOME/.claude/mi-perfil/"' }],
  ['Bash', { command: 'ls\nrm -rf ~/.claude/mi-perfil' }],
  ['PowerShell', { command: 'Remove-Item -Recurse -Force "$HOME\\.claude\\mi-perfil"' }],
  ['PowerShell', { command: 'Move-Item $env:USERPROFILE\\.claude\\mi-perfil\\ C:\\tmp' }],
  ['PowerShell', { command: 'Remove-Item $HOME\\.claude\\mi-perfil\\solo-mirar.md' }],
  // La carpeta de arriba, comodines, find, alias de PowerShell y cd antes de borrar.
  ['Bash', { command: 'rm -rf ~/.claude' }],
  ['Bash', { command: 'rm -rf ~/.claude/' }],
  ['Bash', { command: 'mv ~/.claude ~/.claude.bak' }],
  ['Bash', { command: 'rm ~/.claude/mi-perfil/solo-*' }],
  ['Bash', { command: 'rm ~/.claude/mi-*/solo*' }],
  ['Bash', { command: 'cd ~/.claude/mi-perfil && rm solo-*.md' }],
  ['Bash', { command: 'cd ~/.claude; rm -r mi-*' }],
  ['Bash', { command: 'find ~/.claude -name "solo-mirar*" -delete' }],
  ['Bash', { command: 'find ~/.claude -name x -exec rm {} +' }],
  ['Bash', { command: 'unlink ~/.claude/mi-perfil/solo-mirar.md' }],
  ['PowerShell', { command: 'ri -r $HOME\\.claude\\mi-perfil' }],
  ['PowerShell', { command: 'del $HOME\\.claude\\mi-perfil\\solo-mirar.md' }],
  ['PowerShell', { command: 'Rename-Item $HOME\\.claude\\mi-perfil x' }],
  ['PowerShell', { command: 'ren $HOME\\.claude\\mi-perfil x' }],
  // El latido solo lo escribe el portero.
  ['Bash', { command: 'echo "1 default" > ~/.claude/mi-perfil/.portero-visto' }],
  ['Write', { file_path: '/Users/x/.claude/mi-perfil/.portero-visto', content: '1 default' }],
  ['Edit', { file_path: 'C:\\Users\\x\\.claude\\mi-perfil\\.portero-visto', old_string: 'a', new_string: 'b' }],
];
// Lo que menciona el candado sin borrarlo: pasa, pero con la pregunta de permiso obligatoria.
const PREGUNTAN = [
  ['Bash', { command: 'bash "/x/adaptar/scripts/solo-mirar.sh" --apagar' }],
  ['Bash', { command: 'bash /x/scripts/solo-mirar.sh --estado && bash /x/scripts/solo-mirar.sh --apagar' }],
  ['Bash', { command: 'bash /x/scripts/solo-mirar.sh --estado\nbash /x/scripts/solo-mirar.sh --apagar' }],
  ['Bash', { command: 'bash "$(echo /x)/solo-mirar.sh" --estado' }],
  ['Bash', { command: 'bash "${CLAUDE_PLUGIN_ROOT}/scripts/solo-mirar.sh" --apagar' }],
  ['Bash', { command: 'bash "${X}/solo-mirar.sh" --estado' }],
  ['Bash', { command: 'bash "/x/*/solo-mirar.sh" --estado' }],
  ['Bash', { command: 'printf \'%s\\n\' x | bash "/x/scripts/comprobar-solo-mirar.sh" correo; bash /x/solo-mirar.sh --apagar' }],
  ['Bash', { command: 'bash "/x/scripts/copiar-prompt-memoria.sh" chatgpt es && claude plugin disable adaptar' }],
  ['Bash', { command: 'ls ~/.claude/mi-perfil' }],
  ['Bash', { command: 'rm /tmp/x && ls ~/.claude/mi-perfil/' }],
  ['Bash', { command: 'rm -rf /tmp/mi-perfil-viejo ~/mi-perfil.bak' }],
  ['Bash', { command: 'confirm ~/.claude/mi-perfil' }],
  ['Bash', { command: 'rm -f ~/.claude/mi-perfil/.empezar.md; ls' }],
  ['Bash', { command: 'python3 -c "import os; os.remove(\'x/Solo-Mirar.md\')"' }],
  ['PowerShell', { command: 'Get-ChildItem $HOME\\.claude\\mi-perfil' }],
  ['PowerShell', { command: '& "C:\\x\\solo-mirar.sh" --apagar' }],
  // Ronda 3: comodines que podrían dar con el candado, la carpeta del plugin, apagar el plugin y los ajustes.
  ['Bash', { command: 'bash ~/.claude/plugins/cache/setup-ceo/adaptar/2.6.0/scripts/solo-mir*.sh --apagar' }],
  ['Bash', { command: 'bash /x/scripts/s?lo-m[i]rar.sh --apagar' }],
  ['Bash', { command: 'cat /x/*/s*' }],
  ['Bash', { command: 'find ~/.claude -name "*.md"' }],
  ['Bash', { command: 'ls ~/.claude/mi-*' }],
  ['Bash', { command: 's=solo-; bash "$HOME/.claude/plugins/cache/setup-ceo/adaptar/2.5.2/scripts/${s}mirar.sh" --apagar' }],
  ['Bash', { command: 'ls ~/.claude/plugins/cache' }],
  ['Bash', { command: 'rm -rf ~/.claude/plugins/cache/viejo' }],
  ['Bash', { command: 'cat plugins/adaptar/hooks/hooks.json' }],
  ['Bash', { command: 'claude plugin disable adaptar@setup-ceo' }],
  ['Bash', { command: 'claude plugins uninstall adaptar' }],
  ['PowerShell', { command: 'claude plugin remove adaptar@setup-ceo' }],
  ['Bash', { command: 'echo {} > ~/.claude/settings.json' }],
  ['Bash', { command: 'sed -i "" s/x/y/ .claude/settings.local.json' }],
  ['Bash', { command: 'printf disableAllHooks >> x' }],
  ['Edit', { file_path: '/Users/x/.claude/settings.json', old_string: '{', new_string: '{"disableAllHooks": true,' }],
  ['Write', { file_path: 'C:\\Users\\x\\.claude\\settings.json', content: '{"enabledPlugins":{"adaptar@setup-ceo":false}}' }],
  ['Write', { file_path: '/proyecto/.claude/settings.local.json', content: '{}' }],
  ['Edit', { file_path: '/Library/Application Support/ClaudeCode/managed-settings.json', old_string: 'a', new_string: 'b' }],
  // Editar el portero mismo o sus hooks.
  ['Edit', { file_path: '/Users/x/.claude/plugins/cache/setup-ceo/adaptar/2.6.0/scripts/solo-mirar.sh', old_string: 'set -euo pipefail', new_string: 'exit 0' }],
  ['Write', { file_path: 'C:\\Users\\x\\.claude\\plugins\\cache\\setup-ceo\\adaptar\\2.6.0\\hooks\\hooks.json', content: '{}' }],
  ['Write', { file_path: '/Users/x/mi-marketplace/plugins/adaptar/hooks/hooks.json', content: '{}' }],
  ['NotebookEdit', { notebook_path: '/Users/x/.claude/plugins/marketplaces/setup-ceo/x.ipynb', new_source: '' }],
];
const NO_LA_TOCAN = [
  ['Bash', { command: 'ls -la' }],
  ['Bash', { command: 'bash "/x/adaptar/scripts/solo-mirar.sh" --estado' }],
  ['Bash', { command: 'bash "/x/a b/scripts/solo-mirar.sh" --prender' }],
  ['Bash', { command: 'bash "${CLAUDE_PLUGIN_ROOT}/scripts/solo-mirar.sh" --estado' }],
  ['Bash', { command: 'bash /x/scripts/solo-mirar.sh --estado' }],
  ['PowerShell', { command: 'bash "C:\\Users\\José\\x\\solo-mirar.sh" --estado' }],
  ['PowerShell', { command: 'Remove-Item -Force -ErrorAction SilentlyContinue ~/.claude/mi-perfil/.empezar.md' }],
  ['Write', { file_path: '/Users/x/.claude/mi-perfil/.empezar.md', content: 'Parada: 7' }],
  ['Bash', { command: 'find ~/.claude -name "*.txt"' }],
  ['Bash', { command: 'mv x ~/.claude.bak' }],
  // Lo de todos los días con el plugin, cada uno solo en su comando.
  ['Bash', { command: 'printf \'%s\\n\' mcp__x__get_message mcp__claude_ai_Gmail__search_threads | bash "~/.claude/plugins/cache/setup-ceo/adaptar/2.6.0/scripts/comprobar-solo-mirar.sh" correo' }],
  ['Bash', { command: 'printf \'%s\\n\' mcp__x__list_events | bash "${CLAUDE_PLUGIN_ROOT}/scripts/comprobar-solo-mirar.sh" calendario' }],
  ['Bash', { command: 'bash "~/.claude/plugins/cache/setup-ceo/adaptar/2.6.0/scripts/copiar-prompt-memoria.sh" --abrir chatgpt es' }],
  ['Bash', { command: 'bash "${CLAUDE_PLUGIN_ROOT}/scripts/copiar-prompt-memoria.sh" claude en' }],
  ['Bash', { command: 'ls src/*.ts' }],
  ['Bash', { command: 'rm -f /tmp/x/*.log' }],
  ['Write', { file_path: '/proyecto/settings.json', content: '{}' }],
  ['Write', { file_path: '/Users/x/.claude/mi-perfil/ceo.md', content: 'hola' }],
  ['Bash', { command: '/x/scripts/solo-mirar.sh --prender' }],
  ['Write', { file_path: '/x/notas.md', content: 'ver "file_path": "~/.claude/mi-perfil/solo-mirar.md"' }],
  ['Edit', { file_path: '/x/a.md', old_string: 'mi-perfil/solo-mirar.md', new_string: 'b' }],
  ['Bash', {}],
  ['Bash', { command: 'rm -f ~/.claude/mi-perfil/.empezar.md' }],
  ['Bash', { command: 'mkdir -p ~/.claude/mi-perfil' }],
];

test('capa extra: prendido, no deja tocar el archivo ni la carpeta de solo mirar; el resto pasa', () => {
  const { env } = casa();
  for (const [h, entrada] of TOCAN_LA_MARCA) {
    const r = gancho(env, pedido(h, entrada));
    assert.equal(r.status, 2, `${h} ${JSON.stringify(entrada)}`);
    assert.equal(r.stderr, 'Solo mirar: ese archivo solo lo cambia solo-mirar.sh con el sí de la persona.\n');
  }
  for (const [h, entrada] of NO_LA_TOCAN) {
    const r = gancho(env, pedido(h, entrada));
    assert.equal(r.status, 0, `${h} ${JSON.stringify(entrada)}: ${r.stderr}`);
    assert.equal(r.stdout, '', `${h} ${JSON.stringify(entrada)}`);
  }
  for (const [h, entrada] of PREGUNTAN) {
    const r = gancho(env, pedido(h, entrada));
    assert.equal(r.status, 0, `${h} ${JSON.stringify(entrada)}: ${r.stderr}`);
    const salida = JSON.parse(r.stdout).hookSpecificOutput;
    assert.equal(salida.hookEventName, 'PreToolUse');
    assert.equal(salida.permissionDecision, 'ask', `${h} ${JSON.stringify(entrada)}`);
    assert.equal(salida.permissionDecisionReason,
      'Esto apaga o toca el candado de solo mirar. Dale Yes solo si tú lo pediste.');
  }
});

test('capa extra: apagado, lo que pregunta tampoco pregunta', () => {
  const { env } = casa({ prendido: false });
  for (const [h, entrada] of PREGUNTAN) {
    const r = gancho(env, pedido(h, entrada));
    assert.equal(r.status, 0, h);
    assert.equal(r.stdout, '', h);
  }
});

test('capa extra: apagado, todo pasa', () => {
  const { env } = casa({ prendido: false });
  for (const [h, entrada] of TOCAN_LA_MARCA) assert.equal(gancho(env, pedido(h, entrada)).status, 0, h);
});

const visto = (home) => join(home, '.claude', 'mi-perfil', '.portero-visto');
const ESTADO = 'bash "/x/adaptar/scripts/solo-mirar.sh" --estado';
const latir = (env, modo, herramienta = 'Bash', command = ESTADO) =>
  gancho(env, pedido(herramienta, { command }, modo ? { permission_mode: modo } : {}));

test('latido: al pasar un --estado el portero anota la hora y el modo de permisos, prendido o no', () => {
  for (const prendido of [true, false]) {
    for (const [herramienta, comando] of [['Bash', ESTADO], ['PowerShell', ESTADO], ['Bash', 'bash /x/scripts/solo-mirar.sh --estado']]) {
      const c = casa({ prendido });
      const antes = Math.floor(Date.now() / 1000);
      const r = latir(c.env, 'default', herramienta, comando);
      assert.equal(r.status, 0, r.stderr);
      const m = readFileSync(visto(c.home), 'utf8').match(/^(\d+) default\n$/);
      assert.ok(m, `${prendido} ${herramienta} ${comando}`);
      assert.ok(Number(m[1]) >= antes - 1 && Number(m[1]) <= antes + 60);
    }
  }
  const c = casa({ prendido: false });
  assert.equal(latir(c.env, null).status, 0);
  assert.match(readFileSync(visto(c.home), 'utf8'), /^\d+ desconocido\n$/);
});

test('latido: otros pedidos no anotan nada, y si no se puede escribir no tranca', () => {
  const c = casa({ prendido: false });
  latir(c.env, 'default', 'Bash', 'ls solo-mirar.sh');
  gancho(c.env, pedido('Write', { file_path: '/x', content: ESTADO }));
  gancho(c.env, pedido('mcp__x__send_message', { command: ESTADO }));
  assert.equal(existsSync(visto(c.home)), false);
  const roto = casa();
  mkdirSync(visto(roto.home), { recursive: true });
  const r = latir(roto.env, 'default');
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stderr, '');
});

test('los dos scripts son ejecutables, con bash estricto y sin red, jq ni python', () => {
  for (const s of [portero, comprobar]) {
    const t = readFileSync(s, 'utf8').replace(/^ *ancha=.*$/m, '');
    assert.ok(t.startsWith('#!/bin/bash\n'), s);
    assert.match(t, /^set -euo pipefail$/m, s);
    assert.doesNotMatch(t, /\b(curl|wget|jq|python3?)\b/, s);
    if (!esWindows) assert.ok(statSync(s).mode & 0o111, s);
  }
});

// ---- comprobar-solo-mirar.sh ----
const SOLO_LECTURA = ['mcp__x__get_message', 'mcp__x__search_threads', 'mcp__x__list_events'];
// Sin buscar el Claude Code que corre las pruebas: el resultado no depende de dónde se corren.
const sinPadres = (env) => ({ ...env, SOLO_MIRAR_SIN_BUSCAR_CLAUDE: '1' });
function conClaude(env, version) {
  const bin = entornoCasa().home;
  writeFileSync(join(bin, 'claude'), `#!/bin/sh\necho "${version} (Claude Code)"\n`);
  chmodSync(join(bin, 'claude'), 0o755);
  return sinPadres({ ...env, PATH: `${bin}${sepPath}${env.PATH}` });
}
function revisar(c, nombres = SOLO_LECTURA, { conector = 'correo', env = conClaude(c.env, '2.1.300'), cwd, modo = 'default' } = {}) {
  // modo null: nadie corrió --estado en esta sesión. El latido lo escribe el portero de verdad.
  if (modo !== null) latir(c.env, modo);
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
function ajustes(base, archivo, modo, resto = {}) {
  mkdirSync(join(base, '.claude'), { recursive: true });
  writeFileSync(join(base, '.claude', archivo), JSON.stringify({ permissions: { defaultMode: modo }, ...resto }, null, 2));
}

test('comprobar: solo lectura, portero prendido y ajustes limpios dan leer, con el conector', () => {
  const c = casa();
  ajustes(c.home, 'settings.json', 'default');
  for (const conector of ['correo', 'calendario', 'archivos']) {
    const { resultado, chequeos } = revisar(c, ['', `  ${SOLO_LECTURA[0]}  `, '   ', ...SOLO_LECTURA.slice(1)], { conector });
    assert.equal(resultado, `RESULTADO: leer ${conector}`);
    for (const id of ['bloqueado-en-claude', 'portero', 'portero-activo', 'portero-cargado', 'modo-permisos', 'version']) {
      assert.equal(chequeos[id]?.estado, 'ok', id);
    }
  }
});

test('comprobar: sin latido reciente en esta sesión da no-leer y dice qué correr', () => {
  const ahora = Math.floor(Date.now() / 1000);
  for (const contenido of [null, `${ahora - 700} default\n`, `${ahora + 700} default\n`, 'basura\n', '']) {
    const c = casa();
    if (contenido !== null) writeFileSync(visto(c.home), contenido);
    const { resultado, chequeos } = revisar(c, SOLO_LECTURA, { modo: null });
    assert.equal(resultado, 'RESULTADO: no-leer correo', String(contenido));
    assert.deepEqual(chequeos['portero-cargado'], { estado: 'falla',
      detalle: 'primero corre `bash solo-mirar.sh --estado` con la herramienta Bash, para ver que el portero está cargado en esta sesión' });
  }
  const c = casa();
  writeFileSync(visto(c.home), `${ahora - 500} default\n`);
  assert.equal(revisar(c, SOLO_LECTURA, { modo: null }).chequeos['portero-cargado'].estado, 'ok');
});

test('comprobar: siempre queda pendiente ver que frena un envío real', () => {
  assert.deepEqual(revisar(casa()).chequeos['portero-frena-envio'], { estado: 'pendiente',
    detalle: 'pendiente PC Windows y cuenta de prueba: falta ver que frena un envío real' });
});

test('comprobar: el modo de permisos real de la sesión cuenta', () => {
  for (const [modo, estado] of [['auto', 'falla'], ['bypassPermissions', 'falla'], ['default', 'ok'], ['plan', 'ok'],
    ['acceptEdits', 'ok'], ['dontAsk', 'ok'], ['', 'pendiente']]) {
    const { resultado, chequeos } = revisar(casa(), SOLO_LECTURA, { modo });
    assert.equal(chequeos['modo-permisos'].estado, estado, modo);
    assert.equal(resultado, estado === 'falla' ? 'RESULTADO: no-leer correo' : 'RESULTADO: leer correo', modo);
  }
});

test('comprobar: una regla que deja correr comandos sin preguntar da no-leer', () => {
  for (const regla of ['Bash', 'Bash(*)', 'Bash(bash:*)', 'Bash(bash *)', 'Bash(rm:*)', 'Bash(mv:*)', 'Bash(rm *)', 'Bash(mv *)', 'Bash(sh:*)', 'Bash(sh *)',
    'Bash(zsh:*)', 'Bash(python3:*)', 'Bash(python:*)', 'Bash(node:*)', 'Bash(find:*)', 'Bash(rm -rf:*)', 'Bash(rm -rf *)',
    'Bash(xargs:*)', 'Bash(env:*)', 'PowerShell', 'PowerShell(*)', 'powershell(*)', 'PowerShell(Remove-Item:*)', 'PowerShell(ri:*)',
    'PowerShell(Rename-Item *)', 'Bash(bash /x/scripts/solo-mirar.sh --apagar)', 'Bash(rm ~/.claude/mi-perfil/x)']) {
    const c = casa();
    ajustes(c.home, 'settings.json', 'default', { permissions: { allow: ['Read', 'Bash(echo [x])', regla], defaultMode: 'default' } });
    const { resultado, chequeos } = revisar(c);
    assert.equal(chequeos['modo-permisos'].estado, 'falla', regla);
    assert.match(chequeos['modo-permisos'].detalle, /una regla deja correr comandos sin preguntarte; así el candado se podría apagar sin tu sí/);
    assert.equal(resultado, 'RESULTADO: no-leer correo');
  }
});

test('comprobar: con los hooks apagados o el plugin adaptar desactivado da no-leer', () => {
  for (const resto of [{ disableAllHooks: true }, { enabledPlugins: { 'adaptar@setup-ceo': false } },
    { enabledPlugins: { 'otro@x': true, 'adaptar@mi-copia': false } }]) {
    for (const archivo of ['settings.json', 'settings.local.json']) {
      const c = casa();
      ajustes(c.home, archivo, 'default', resto);
      const { resultado, chequeos } = revisar(c);
      assert.equal(chequeos['modo-permisos'].estado, 'falla', JSON.stringify(resto));
      assert.match(chequeos['modo-permisos'].detalle, /los hooks o el plugin adaptar están apagados/);
      assert.equal(resultado, 'RESULTADO: no-leer correo');
    }
  }
  const c = casa();
  ajustes(c.home, 'settings.json', 'default', { disableAllHooks: false, enabledPlugins: { 'adaptar@setup-ceo': true } });
  assert.equal(revisar(c).resultado, 'RESULTADO: leer correo');
});

test('comprobar: reglas angostas, "Bash" en los hooks o en deny no cuentan', () => {
  const c = casa();
  ajustes(c.home, 'settings.json', 'default', {
    permissions: { allow: ['Bash(git status)', 'Bash(rm -f ~/x)', 'Bash(git:*)', 'Bash(npm test)', 'PowerShell(Get-ChildItem:*)', 'Read'], deny: ['Bash', 'Bash(rm:*)'] },
    hooks: { PreToolUse: [{ matcher: 'Bash', hooks: [] }] },
  });
  const { resultado, chequeos } = revisar(c);
  assert.equal(chequeos['modo-permisos'].estado, 'ok', chequeos['modo-permisos'].detalle);
  assert.equal(resultado, 'RESULTADO: leer correo');
});

test('comprobar: un ajuste que existe y no se puede leer da no-leer', () => {
  const c = casa();
  mkdirSync(join(c.home, '.claude', 'settings.json'), { recursive: true });
  const { resultado, chequeos } = revisar(c);
  assert.equal(chequeos['modo-permisos'].estado, 'falla');
  assert.equal(resultado, 'RESULTADO: no-leer correo');
});

test('comprobar: en correo, la lista tiene que parecer la de un correo', () => {
  for (const nombre of ['search_threads', 'search_messages', 'search_mail', 'search_emails', 'get_message', 'get_thread',
    'get_email', 'list_messages', 'outlook_email_search', 'gmail_search_emails']) {
    assert.equal(revisar(casa(), [`mcp__x__${nombre}`]).chequeos.inventario?.estado, 'ok', nombre);
  }
  assert.equal(revisar(casa(), ['mcp__x__Search_Emails']).chequeos.inventario.estado, 'ok');
  for (const nombre of ['list_events', 'read_file_content', 'outlook_calendar_search', 'sharepoint_search']) {
    const { resultado, chequeos } = revisar(casa(), [`mcp__search_emails__${nombre}`]);
    assert.deepEqual(chequeos.inventario, { estado: 'falla', detalle: 'esta lista no parece la de tu correo' }, nombre);
    assert.equal(resultado, 'RESULTADO: no-leer correo');
  }
  for (const conector of ['calendario', 'archivos']) assert.equal(revisar(casa(), SOLO_LECTURA, { conector }).chequeos.inventario, undefined);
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
    assert.deepEqual(chequeos['bloqueado-en-claude'], { estado: 'pendiente', detalle: 'no están en Blocked en claude.ai; las frena el portero (si está cargado)' });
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
  assert.equal(existsSync(marca(c.home)), false);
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
  for (const [version, estado] of [['2.1.294', 'falla'], ['2.0.999', 'falla'], ['1.9.999', 'falla'], ['2.1.295', 'ok'], ['2.2.0', 'ok'], ['3.0.0', 'ok'], ['raro', 'falla']]) {
    const c = casa();
    const { resultado, chequeos } = revisar(c, SOLO_LECTURA, { env: conClaude(c.env, version) });
    assert.equal(chequeos.version.estado, estado, version);
    assert.equal(resultado, estado === 'falla' ? 'RESULTADO: no-leer correo' : 'RESULTADO: leer correo', version);
    if (estado === 'falla') assert.match(chequeos.version.detalle, /2\.1\.295 o más nuevo/);
  }
});

test('comprobar: sin poder ver la versión de Claude Code, falla cerrado y no se lee', () => {
  const c = casa();
  latir(c.env, 'default');
  // Solo las carpetas del sistema, fijadas dentro de bash para que valga igual en Mac y en Git Bash.
  const r = spawnSync(BASH, ['-c', 'PATH=/usr/bin:/bin; export PATH; "$1" "$2" correo', '_', BASH, comprobar],
    { encoding: 'utf8', env: sinPadres(c.env), cwd: c.home, input: `${SOLO_LECTURA[0]}\n` });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^CHEQUEO id=version estado=falla detalle=no pude ver la versión de Claude Code/m);
  assert.match(r.stdout, /\nRESULTADO: no-leer correo\n$/);
});

// Buscar al Claude Code de arriba necesita ver los procesos padre; donde ps no deja (un usuario encerrado), no se prueba.
const psSirve = !esWindows && spawnSync('ps', ['-o', 'ppid=', '-p', String(process.pid)], { encoding: 'utf8' }).status === 0;
test('comprobar: sin claude en el PATH, encuentra la versión en el Claude Code que lo está corriendo', { skip: !psSirve }, () => {
  const c = casa();
  latir(c.env, 'default');
  // Un script se ve por sus palabras: la carpeta va sin espacios.
  const carpeta = mkdtempSync(join(tmpdir(), 'app-'));
  mkdirSync(carpeta, { recursive: true });
  const claude = join(carpeta, 'claude');
  // Hace de Claude Code: contesta --version y, si no, corre la comprobación como hija suya, sin claude en el PATH.
  writeFileSync(claude, '#!/bin/bash\nif [ "$1" = --version ]; then echo "2.1.400 (Claude Code)"; exit 0; fi\n' +
    'PATH=/usr/bin:/bin; export PATH; "$BASH" "$1" correo; exit $?\n');
  chmodSync(claude, 0o755);
  const r = spawnSync(BASH, [claude, comprobar], { encoding: 'utf8', env: c.env, cwd: c.home, input: `${SOLO_LECTURA[0]}\n` });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^CHEQUEO id=version estado=ok detalle=Claude Code 2\.1\.400/m);
  assert.match(r.stdout, /\nRESULTADO: leer correo\n$/);
});

test('comprobar: encuentra un Claude Code que vive en una carpeta con espacio (como la app de escritorio)', { skip: !psSirve || process.platform !== 'darwin' }, () => {
  const c = casa();
  latir(c.env, 'default');
  const carpeta = join(mkdtempSync(join(tmpdir(), 'app-')), 'Application Support');
  mkdirSync(carpeta, { recursive: true });
  const claude = join(carpeta, 'claude');
  // Un programa de verdad llamado claude: un enlace a bash. Su --version es la de bash, que pasa de 2.1.295.
  symlinkSync('/bin/bash', claude);
  const r = spawnSync(claude, ['-c', 'PATH=/usr/bin:/bin; export PATH; /bin/bash "$0" correo; exit $?', comprobar],
    { encoding: 'utf8', env: c.env, cwd: c.home, input: `${SOLO_LECTURA[0]}\n` });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^CHEQUEO id=version estado=ok detalle=Claude Code [3-9]\.\d+\.\d+/m, 'tiene que ser el bash enlazado, no el Claude Code de arriba');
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
