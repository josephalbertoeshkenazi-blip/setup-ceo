// setup-ceo landing. Sin build. GSAP 3.13 (core) por CDN; si no carga, todo queda en su estado final.
(() => {
  const params = new URLSearchParams(location.search);
  const reducir = matchMedia('(prefers-reduced-motion: reduce)');
  const quieto = params.has('static') || reducir.matches;
  const gsap = window.gsap;
  const anima = !quieto && !!gsap;
  if (anima) document.documentElement.classList.add('anima');

  /* ---------- Copiar (con respaldo: selecciona el texto) ---------- */
  const seleccionar = (el) => {
    const r = document.createRange();
    r.selectNodeContents(el);
    const s = getSelection();
    s.removeAllRanges();
    s.addRange(r);
  };
  document.querySelectorAll('[data-copiar]').forEach((caja) => {
    const btn = caja.querySelector('.btn-copiar');
    const texto = caja.querySelector('.barra-texto');
    const aviso = caja.querySelector('.aviso-copia');
    const etiqueta = btn.querySelector('span');
    const original = etiqueta.textContent;
    let reloj;
    const mostrar = (ok) => {
      clearTimeout(reloj);
      etiqueta.textContent = ok ? btn.dataset.ok : original;
      btn.dataset.estado = ok ? 'ok' : 'fallo';
      aviso.textContent = ok ? btn.dataset.ok : btn.dataset.fallo;
      reloj = setTimeout(() => {
        etiqueta.textContent = original;
        delete btn.dataset.estado;
        aviso.textContent = '';
      }, ok ? 1500 : 4000);
    };
    btn.addEventListener('click', async () => {
      const valor = texto.textContent.trim();
      try {
        if (!navigator.clipboard || !window.isSecureContext) throw new Error('sin portapapeles');
        await navigator.clipboard.writeText(valor);
        mostrar(true);
      } catch {
        seleccionar(texto);
        let ok = false;
        try { ok = document.execCommand('copy'); } catch { ok = false; }
        mostrar(ok);
        if (!ok) seleccionar(texto);
      }
    });
  });

  /* ---------- Carrusel: enfocable solo cuando de verdad se desliza ---------- */
  const carrusel = document.querySelector('.carrusel');
  if (carrusel) {
    const ajustar = () => { if (carrusel.scrollWidth > carrusel.clientWidth + 2) carrusel.tabIndex = 0; else carrusel.removeAttribute('tabindex'); };
    ajustar();
    new ResizeObserver(ajustar).observe(carrusel);
  }

  /* ---------- Casos antes/después (pestañas) ---------- */
  const tabs = [...document.querySelectorAll('.casos [role="tab"]')];
  const elegir = (tab, foco) => {
    tabs.forEach((t) => {
      const si = t === tab;
      t.setAttribute('aria-selected', String(si));
      t.tabIndex = si ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !si;
    });
    if (foco) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => elegir(t, false));
    t.addEventListener('keydown', (e) => {
      const mover = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (mover) { e.preventDefault(); elegir(tabs[(i + mover + tabs.length) % tabs.length], true); }
      if (e.key === 'Home') { e.preventDefault(); elegir(tabs[0], true); }
      if (e.key === 'End') { e.preventDefault(); elegir(tabs[tabs.length - 1], true); }
    });
  });

  /* ---------- Video: sin voz ni música; se reproduce solo cuando se ve, nunca con movimiento reducido ---------- */
  const video = document.querySelector('[data-video]');
  if (video && !quieto) {
    const ioV = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) video.play().catch(() => {}); else video.pause(); });
    }, { threshold: 0.5 });
    ioV.observe(video);
  }

  /* ---------- Organigrama: líneas calculadas desde las cajas ---------- */
  const org = document.querySelector('[data-org]');
  const svg = org && org.querySelector('.org-lineas');
  const NS = 'http://www.w3.org/2000/svg';
  let lineas = [];
  let orgDibujado = !anima;
  const dibujarOrg = () => {
    if (!org) return;
    const c = org.getBoundingClientRect();
    const caja = (sel) => {
      const r = org.querySelector(sel).getBoundingClientRect();
      return { l: r.left - c.left, t: r.top - c.top, r: r.right - c.left, b: r.bottom - c.top, cx: r.left - c.left + r.width / 2, cy: r.top - c.top + r.height / 2 };
    };
    const tu = caja('.tu');
    const ceo = caja('.n-ceo .placa-r');
    const ceoN = caja('.n-ceo');
    const ia = caja('.n-ia .placa-r');
    const dis = caja('.n-dis .placa-r');
    const ret = caja('.e-vuelta');
    const abajo = ret.t > ceoN.b; // en teléfono la etiqueta de vuelta va debajo del CEO
    const desde = abajo ? ret.b : ceoN.b;
    const medio = desde + (ia.t - desde) / 2;
    const xv = Math.max(6, Math.min(ret.l, tu.l) - 40);
    const d = [
      `M${tu.cx} ${tu.b + 6} V${ceo.t - 8}`,
      `M${ceo.cx} ${desde + 8} V${medio} H${ia.cx} V${ia.t - 8}`,
      `M${ceo.cx} ${desde + 8} V${medio} H${dis.cx} V${dis.t - 8}`,
      abajo
        ? `M${ret.l - 4} ${ret.cy} C${xv} ${ret.cy} ${xv} ${tu.cy} ${tu.l - 10} ${tu.cy}`
        : `M${ceo.r + 6} ${ceo.cy} C${ceo.r + 70} ${ceo.cy} ${ret.cx} ${ret.b + 60} ${ret.cx} ${ret.cy} S${tu.r + 90} ${tu.cy} ${tu.r + 10} ${tu.cy}`,
    ];
    svg.setAttribute('viewBox', `0 0 ${c.width} ${c.height}`);
    if (!lineas.length) {
      lineas = d.map((_, i) => {
        const p = document.createElementNS(NS, 'path');
        p.setAttribute('class', i === 3 ? 'l ret' : 'l');
        p.setAttribute('pathLength', '1');
        svg.appendChild(p);
        return p;
      });
    }
    lineas.forEach((p, i) => {
      p.setAttribute('d', d[i]);
      if (orgDibujado) p.setAttribute('marker-end', 'url(#punta)');
    });
  };
  if (org) {
    dibujarOrg();
    new ResizeObserver(() => dibujarOrg()).observe(org);
    document.fonts && document.fonts.ready.then(dibujarOrg);
    if (anima) {
      lineas.forEach((p, i) => { if (i < 3) gsap.set(p, { strokeDashoffset: 1 }); else gsap.set(p, { opacity: 0 }); });
      const io = new IntersectionObserver((es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        io.disconnect();
        const tl = gsap.timeline({ onComplete: () => { orgDibujado = true; dibujarOrg(); } });
        tl.to(lineas[0], { strokeDashoffset: 0, duration: 0.5, ease: 'power2.inOut' })
          .add(() => lineas[0].setAttribute('marker-end', 'url(#punta)'))
          .to([lineas[1], lineas[2]], { strokeDashoffset: 0, duration: 0.7, ease: 'power2.inOut' })
          .add(() => { lineas[1].setAttribute('marker-end', 'url(#punta)'); lineas[2].setAttribute('marker-end', 'url(#punta)'); })
          .to(lineas[3], { opacity: 1, duration: 0.7, ease: 'expo.out' }, '+=0.1')
          .add(() => lineas[3].setAttribute('marker-end', 'url(#punta)'), '-=0.5');
      }, { threshold: 0.35 });
      io.observe(org);
    }
  }

  if (!anima) return;

  /* ---------- Credenciales: péndulo amortiguado al entrar, vaivén mínimo al pasar ---------- */
  const amortiguado = (p) => (p >= 1 ? 1 : 1 - Math.exp(-4.2 * p) * Math.cos(Math.PI * 2 * p));
  const badges = [...document.querySelectorAll('[data-badge]')];
  const columpiar = (b, demora) => gsap.fromTo(b, { rotation: 7 }, { rotation: 0, duration: 0.9, delay: demora, ease: amortiguado, overwrite: 'auto' });
  badges.forEach((b) => gsap.set(b, { rotation: 7, opacity: 0 }));
  const vistos = new WeakSet();
  const ioB = new IntersectionObserver((es) => {
    const nuevos = es.filter((e) => e.isIntersecting && !vistos.has(e.target)).map((e) => e.target)
      .sort((a, b) => badges.indexOf(a) - badges.indexOf(b));
    nuevos.forEach((b, i) => {
      vistos.add(b);
      ioB.unobserve(b);
      gsap.to(b, { opacity: 1, duration: 0.25, delay: i * 0.12, ease: 'power1.out' });
      columpiar(b, i * 0.12);
    });
  }, { threshold: 0.5 });
  badges.forEach((b) => ioB.observe(b));
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    badges.forEach((b) => b.addEventListener('pointerenter', () => {
      if (!vistos.has(b)) return;
      gsap.to(b, {
        keyframes: [
          { rotation: 1.6, duration: 0.18, ease: 'sine.out' },
          { rotation: -0.7, duration: 0.24, ease: 'sine.inOut' },
          { rotation: 0, duration: 0.3, ease: 'sine.inOut' },
        ],
        overwrite: 'auto',
      });
    }));
  }

  /* ---------- La entrevista (momento estrella) ---------- */
  const sec = document.querySelector('.entrevista');
  const resp = sec.querySelector('[data-tecleo]');
  const hecho = resp.querySelector('.t-hecho');
  const resto = resp.querySelector('.t-resto');
  const frase = hecho.textContent;
  const ceo = sec.querySelector('.ceo-escucha');
  const trazos = [...sec.querySelectorAll('.garabatos path')];
  const filas = [...sec.querySelectorAll('.perfil dd')];
  const claves = [...sec.querySelectorAll('.perfil dt')];
  const ok = sec.querySelector('.perfil-ok');
  const cajon = sec.querySelector('.cajon');
  const otra = sec.querySelector('.ent-otra');
  let tl;
  let balanceo;

  const preparar = () => {
    if (tl) tl.kill();
    if (balanceo) balanceo.kill();
    sec.querySelectorAll('.vuela').forEach((n) => n.remove());
    hecho.textContent = '';
    resto.textContent = frase;
    resp.classList.remove('tecleando', 'esperando', 'archivada');
    gsap.set(trazos, { strokeDashoffset: 1 });
    gsap.set(filas, { opacity: 0, y: 8 });
    gsap.set(claves, { opacity: 0.45 });
    gsap.set(ok, { opacity: 0 });
    gsap.set(ceo, { rotation: 0, x: 0 });
    otra.hidden = true;
  };

  const volar = () => {
    const s = sec.getBoundingClientRect();
    const a = resp.getBoundingClientRect();
    const z = cajon.getBoundingClientRect();
    const v = document.createElement('p');
    v.className = 'vuela';
    v.setAttribute('aria-hidden', 'true');
    v.textContent = frase;
    const cs = getComputedStyle(resp);
    v.style.fontSize = cs.fontSize;
    v.style.width = `${a.width + 24}px`;
    v.style.left = `${a.left - s.left - 12}px`;
    v.style.top = `${a.top - s.top - 8}px`;
    sec.appendChild(v);
    const w = v.offsetWidth;
    const h = v.offsetHeight;
    const escala = Math.max(0.06, (z.width * 0.9) / w);
    const dx = z.left - s.left + z.width / 2 - (a.left - s.left - 12) - (w * escala) / 2;
    const dy = z.top - s.top + z.height / 2 - (a.top - s.top - 8) - (h * escala) / 2;
    const t = gsap.timeline();
    t.fromTo(v, { opacity: 0, y: 0, scale: 1 }, { opacity: 1, y: -6, scale: 1.02, duration: 0.22, ease: 'expo.out' })
      .add(() => resp.classList.add('archivada'))
      .to(v, { x: dx, y: dy, scale: escala, rotation: -6, duration: 0.85, ease: 'power3.inOut' }, '+=0.1')
      .to(v, { opacity: 0, duration: 0.12, ease: 'power1.in' }, '-=0.12')
      .add(() => v.remove());
    return t;
  };

  const correr = () => {
    preparar();
    tl = gsap.timeline();
    let t = 0.5;
    const inicio = t;
    const marcas = [];
    for (let i = 1; i <= frase.length; i++) {
      tl.call(() => { hecho.textContent = frase.slice(0, i); resto.textContent = frase.slice(i); }, null, t);
      const c = frase[i - 1];
      t += 0.038 + (c === ',' ? 0.26 : c === '.' ? 0.18 : 0);
      marcas.push(t);
    }
    const fin = t;
    tl.call(() => {
      resp.classList.add('tecleando');
      balanceo = gsap.fromTo(ceo, { rotation: -1 }, { rotation: 1, duration: 0.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    }, null, inicio - 0.01);
    const tercio = (fin - inicio) / 3;
    trazos.forEach((p, k) => tl.to(p, { strokeDashoffset: 0, duration: tercio * 0.85, ease: 'none' }, inicio + k * tercio));
    tl.call(() => {
      resp.classList.remove('tecleando');
      resp.classList.add('esperando');
      balanceo.kill();
      gsap.to(ceo, { rotation: 0, duration: 0.3, ease: 'power2.out' });
    }, null, fin);
    const archivo = fin + 1.0;
    tl.call(() => resp.classList.remove('esperando'), null, archivo);
    tl.call(() => { volar(); }, null, archivo);
    const llega = archivo + 0.22 + 0.1 + 0.85;
    tl.to(ceo, { x: 4, duration: 0.08, ease: 'power2.out' }, llega - 0.02)
      .to(ceo, { x: 0, duration: 0.3, ease: 'expo.out' }, llega + 0.06)
      .to(ok, { opacity: 1, duration: 0.4, ease: 'expo.out' }, llega + 0.1)
      .to(claves, { opacity: 1, duration: 0.4, ease: 'expo.out', stagger: 0.12 }, llega + 0.15)
      .to(filas, { opacity: 1, y: 0, duration: 0.7, ease: 'expo.out', stagger: 0.12 }, llega + 0.15)
      .call(() => { otra.hidden = false; }, null, llega + 0.6);
  };

  // Estado inicial oculto solo cuando de verdad va a correr
  preparar();
  const ioE = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting)) return;
    ioE.disconnect();
    correr();
  }, { threshold: 1, rootMargin: '0px 0px -15% 0px' });
  ioE.observe(resp);
  otra.addEventListener('click', () => correr());

  // Si alguien prende "reducir movimiento" a mitad, todo salta al final
  reducir.addEventListener('change', (e) => {
    if (!e.matches) return;
    gsap.globalTimeline.getChildren(true, true, true).forEach((x) => x.progress(1));
    sec.querySelectorAll('.vuela').forEach((n) => n.remove());
    hecho.textContent = frase;
    resto.textContent = '';
    resp.classList.remove('tecleando', 'esperando');
    gsap.set([...filas, ...claves, ok, ...trazos, ...badges], { clearProps: 'all' });
  });
})();
