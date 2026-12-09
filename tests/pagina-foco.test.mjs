// La página (site/estilo.css): recibir el foco nunca cambia el tamaño de nada y nunca hay anillo.
// El "›" va en un ::before con position: absolute; la regla del elemento enfocado no puede tocar
// padding, margen, tamaño, letra ni borde. La prueba en navegador de verdad es site/_fuente/chequeo-foco.mjs
// (Chromium y WebKit, 320/390/1440, ES y EN); esta es la parte que corre en la CI sin navegador.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { raiz } from './ayuda.mjs';
const css = readFileSync(join(raiz, 'site', 'estilo.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const reglas = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ selector: m[1].trim(), cuerpo: m[2] }));
const PROHIBIDAS = /^(padding|margin|width|height|min-width|min-height|max-width|max-height|font|font-weight|font-size|font-family|letter-spacing|word-spacing|line-height|border|border-width|border-style|border-left|border-right|border-top|border-bottom|box-shadow|display|flex|gap|white-space|text-indent)(-|$)/;

const decls = (cuerpo) => cuerpo.split(';').map((d) => d.split(':')).filter((p) => p.length > 1).map(([k, ...v]) => [k.trim(), v.join(':').trim()]);
// Un selector que pinta al propio elemento enfocado: tiene :focus y no termina en un pseudo-elemento.
const delElementoEnfocado = (s) => /:focus/.test(s) && !/::?(before|after)\s*$/.test(s);

test('el foco no cambia el tamaño de nada (ni padding, ni letra, ni borde)', () => {
  const malas = [];
  for (const r of reglas) {
    const sels = r.selector.split(',').map((s) => s.trim()).filter(delElementoEnfocado);
    if (!sels.length) continue;
    for (const [k, v] of decls(r.cuerpo)) {
      if (k === 'outline' && v === 'none') continue;
      if (PROHIBIDAS.test(k)) malas.push(`${sels.join(', ')} { ${k}: ${v} }`);
    }
  }
  assert.deepEqual(malas, [], `reglas de foco que cambian el tamaño:\n${malas.join('\n')}`);
});

test('ningún anillo de foco: outline none y ningún box-shadow ni outline en estado de foco', () => {
  assert.match(css, /:focus,\s*:focus-visible\s*\{\s*outline:\s*none;?\s*\}/);
  for (const r of reglas) {
    if (!/:focus/.test(r.selector)) continue;
    for (const [k, v] of decls(r.cuerpo)) {
      assert.ok(!(k.startsWith('outline') && v !== 'none'), `${r.selector}: ${k}: ${v}`);
      assert.ok(!k.startsWith('box-shadow'), `${r.selector}: ${k}: ${v}`);
    }
  }
});

test('el marcador "›" del foco va en un ::before absoluto, fuera del flujo', () => {
  const marcador = reglas.find((r) => /summary:focus-visible::before/.test(r.selector) && /content:\s*'›'/.test(r.cuerpo));
  assert.ok(marcador, 'falta la regla del "›"');
  assert.match(marcador.cuerpo, /position:\s*absolute/);
});
