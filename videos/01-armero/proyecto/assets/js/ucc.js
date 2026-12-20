/* Un Cuento Chimbo — librería compartida del canal (personajes, cámara, partículas).
   Se carga en cada escena con <script src="assets/js/ucc.js"></script>.
   Todo es determinista: azar con semilla, nada de Date ni Math.random. Doc: canal/personajes.md */
(function () {
  if (window.UCC) return;

  // ---------- utilidades ----------
  function rng(seed) { // mulberry32
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // Duración de la escena = data-duration de su host en index.html (único lugar donde se cambia).
  function dur(el, fallback) {
    const host = el && el.closest('[data-duration]');
    const d = host && parseFloat(host.getAttribute('data-duration'));
    return d > 0 ? d : fallback;
  }
  function h(tag, cls, parent, style) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (style) e.setAttribute('style', style);
    if (parent) parent.appendChild(e);
    return e;
  }

  // ---------- estilos de personaje (se inyectan una vez) ----------
  const CSS = `
.pj-pos{position:absolute;width:120px;height:300px;transform-origin:50% 100%;pointer-events:none}
.pj-mov,.pj-esp,.pj{position:absolute;inset:0}
.pj-esp{transform-origin:50% 50%}
.pj *{position:absolute;box-sizing:border-box}
.pj-sombra{left:22px;width:76px;top:292px;height:12px;border-radius:50%;background:rgba(0,0,0,.22)}
.pj-pierna{top:134px;width:18px;height:74px;border-radius:8px 8px 4px 4px;transform-origin:50% 6px}
.pj-shin{left:1px;top:64px;width:16px;height:80px;border-radius:5px;transform-origin:50% 5px}
.pj-zap{left:-6px;bottom:-5px;width:28px;height:12px;border-radius:10px 10px 4px 4px}
.pj-zap.bota{height:30px;left:-3px;width:22px;border-radius:5px 5px 4px 4px;bottom:-5px}
.pj-cadera{top:124px;height:26px;border-radius:6px 6px 12px 12px}
.pj-torso{top:48px;height:86px;overflow:hidden}
.pj-falda{top:120px;height:88px;clip-path:polygon(16% 0,84% 0,100% 100%,0 100%);transform-origin:50% 0}
.pj-brazo{top:52px;width:14px;height:56px;border-radius:7px;transform-origin:50% 7px}
.pj-manga{left:-2px;top:-2px;width:18px;height:28px;border-radius:9px 9px 5px 5px}
.pj-ante{left:.5px;top:46px;width:13px;height:48px;border-radius:6px;transform-origin:50% 6px}
.pj-mano{left:-1.5px;bottom:-9px;width:16px;height:16px;border-radius:50%}
.pj-cuello{top:36px;width:14px;height:20px;border-radius:4px}
.pj-cuellocam{left:44px;top:46px;width:32px;height:14px;clip-path:polygon(0 0,50% 100%,100% 0,78% 0,50% 55%,22% 0)}
.pj-cabeza{left:40px;top:-6px;width:40px;height:48px;transform-origin:50% 92%}
.pj-cara{left:3px;top:4px;width:34px;height:42px;border-radius:46% 46% 50% 50%/40% 40% 60% 60%}
.pj-oreja{top:20px;width:7px;height:11px;border-radius:50%}
.pj-rasgos{left:0;top:0;width:40px;height:48px}
.pj-ojo{top:22px;width:4.5px;height:5px;border-radius:50%;background:#1d1712;transform-origin:50% 50%}
.pj-ceja{top:17px;width:8px;height:2.2px;border-radius:2px;transform-origin:50% 50%}
.pj-nariz{top:25px;width:4px;height:7px;border-radius:2px 2px 3px 3px;opacity:.35;background:#5a3420}
.pj-nariz.perfil{width:7px;height:7px;border-radius:30% 60% 60% 30%;opacity:1}
.pj-boca{top:33px;width:12px;height:8px;overflow:visible}
.pj-bigote{top:31.5px;height:4.5px;border-radius:5px 5px 2px 2px}
.pj-gafas{top:19px;height:9px;border-radius:4px;background:#1f2a30;box-shadow:inset 0 2px 0 rgba(255,255,255,.25)}
.pj-tapa{top:29px;height:17px;border-radius:4px 4px 12px 12px}
.pj-pelo{left:2px;top:1px;width:36px;height:18px;border-radius:50% 50% 22% 22%/75% 75% 25% 25%}
.pj-peloatras{left:0;top:2px;width:40px;height:60px;border-radius:20px 20px 14px 14px}
.pj-ala{left:-14px;top:9px;width:68px;height:12px;border-radius:50%}
.pj-copa{left:3px;top:-8px;width:34px;height:20px;border-radius:12px 12px 3px 3px}
.pj-cinta{left:3px;top:6px;width:34px;height:4px}
.pj-casco{left:-1px;top:-3px;width:42px;height:24px;border-radius:50% 50% 8px 8px/80% 80% 20% 20%}
.pj-visera{left:18px;top:14px;width:30px;height:7px;border-radius:0 8px 8px 0}
.pj-capucha{left:-3px;top:-4px;width:46px;height:56px;border-radius:50% 50% 30% 30%/60% 60% 30% 30%}
.pj-cruz{left:15px;top:20px;width:18px;height:18px;background:
  linear-gradient(#c8102e,#c8102e) 50% 0/6px 100% no-repeat,linear-gradient(#c8102e,#c8102e) 0 50%/100% 6px no-repeat}
.pj-chaleco{left:0;top:0;width:100%;height:100%;clip-path:polygon(0 0,30% 0,46% 40%,54% 40%,70% 0,100% 0,100% 100%,0 100%)}
.pj-franja{left:0;top:56px;width:100%;height:6px;background:#e9edd9;opacity:.9}
.pj-torso,.pj-brazo,.pj-pierna,.pj-shin,.pj-falda{box-shadow:inset -5px 0 0 rgba(0,0,0,.10)}
.pj-lejos{filter:brightness(.78)}
.ucc-tit{position:absolute;left:130px;width:750px;text-align:center;font-family:Oswald,sans-serif;font-weight:700;text-transform:uppercase;color:#fbf7ee;line-height:1.02;letter-spacing:.01em;text-shadow:0 4px 18px rgba(0,0,0,.55),0 1px 2px rgba(0,0,0,.6)}
.ucc-sub{position:absolute;left:130px;width:750px;text-align:center;font-family:'EB Garamond',serif;font-style:italic;color:#f3ead8;text-shadow:0 2px 10px rgba(0,0,0,.7)}
.pj-bolsillo{top:24px;width:11px;height:12px;border-radius:2px;background:rgba(0,0,0,.12)}
`;
  function injectCSS() {
    if (document.getElementById('ucc-css')) return;
    const s = document.createElement('style'); s.id = 'ucc-css'; s.textContent = CSS;
    document.head.appendChild(s);
  }

  // ---------- paletas ----------
  const PIEL = { clara: '#e9c2a0', media: '#c98f66', trigueña: '#b07650', morena: '#8a5a3c', oscura: '#5e3b27' };
  const PELO = { negro: '#1f1a17', castaño: '#4a2f1f', canoso: '#9a948c', rubio: '#a8823f' };

  function shade(hex, f) { // f<1 oscurece, f>1 aclara
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const m = (c) => Math.max(0, Math.min(255, Math.round(f < 1 ? c * f : c + (255 - c) * (f - 1))));
    return '#' + ((1 << 24) | (m(r) << 16) | (m(g) << 8) | m(b)).toString(16).slice(1);
  }

  // Patrón de la tela según el tipo de prenda.
  function tela(tipo, c, c2) {
    switch (tipo) {
      case 'cuadros': return `background:${c};background-image:repeating-linear-gradient(90deg,${c2} 0 4px,transparent 4px 12px),repeating-linear-gradient(0deg,${c2} 0 4px,transparent 4px 12px);`;
      case 'guayabera': return `background:${c};background-image:repeating-linear-gradient(90deg,transparent 0 9px,${shade(c, .82)} 9px 10.5px);`;
      case 'estampada': return `background:${c};background-image:radial-gradient(${c2} 2.2px,transparent 2.6px),radial-gradient(${c2} 2.2px,transparent 2.6px);background-size:12px 12px;background-position:0 0,6px 6px;`;
      case 'rayas': return `background:${c};background-image:repeating-linear-gradient(0deg,${c2} 0 3px,transparent 3px 9px);`;
      default: return `background:${c};`;
    }
  }

  // Medidas por vista (caja 120×300; en perfil y tres cuartos el personaje mira a la derecha;
  // mira:'I' lo voltea). En perfil/tres cuartos 'I' = extremidad de atrás, 'D' = la de adelante.
  const VISTAS = {
    frente: { pierna: { I: 41, D: 61 }, cadera: [38, 44], torso: [36, 48, '20px 20px 8px 8px'], falda: [30, 60],
      brazo: { I: 28, D: 78 }, cuello: 53, atras: null,
      ojos: { I: [12, 1], D: [23.5, 1] }, cejas: { I: 10.5, D: 21.5 }, nariz: 18, boca: 14, bigote: [12.5, 15], gafas: [8, 24], tapa: [5, 30], orejas: { I: 0, D: 33 } },
    tresq: { pierna: { I: 47, D: 56 }, cadera: [41, 40], torso: [38, 44, '20px 22px 8px 8px'], falda: [32, 58],
      brazo: { I: 74, D: 33 }, cuello: 54, atras: 'I',
      ojos: { I: [15, 1], D: [26, 0.8] }, cejas: { I: 13.5, D: 24 }, nariz: 25, boca: 19, bigote: [17, 14], gafas: [12, 24], tapa: [9, 30], orejas: { I: 2 } },
    perfil: { pierna: { I: 51, D: 51 }, cadera: [44, 33], torso: [43, 36, '16px 22px 8px 8px'], falda: [34, 52],
      brazo: { I: 54, D: 54 }, cuello: 54, atras: 'I',
      ojos: { D: [26, 0.9] }, cejas: { D: 24 }, nariz: 34, boca: 25, bigote: [26, 10], gafas: [23, 14], tapa: [20, 20], orejas: { I: 12 } },
  };

  /* persona(parent, opciones) -> objeto con referencias para animar.
     opciones: x, y (pies, en px del escenario), alto (px), z, vista:'frente'|'tresq'|'perfil', mira:'D'|'I',
     piel, pelo:{tipo,color}, bigote, ropa:{tipo, color, color2, manga:'corta'|'larga'}, pantalon,
     falda:{color,largo}|null, calzado:'zapato'|'bota'|'alpargata', sombrero:'paja'|'vueltiao'|'casco'|'gorra'|'capucha'|null,
     sombreroColor, rostro:true, espalda:false, gafas, tapabocas, nino, chaleco:'cruzroja'|'defensacivil', gesto:'neutral' */
  function persona(parent, o) {
    injectCSS();
    o = Object.assign({ x: 540, y: 1600, alto: 300, z: 5, vista: 'frente', mira: 'D', piel: 'media', pelo: { tipo: 'corto', color: 'negro' },
      ropa: { tipo: 'liso', color: '#f2efe6', color2: '#7a5', manga: 'corta' }, pantalon: '#3b4a5a', falda: null,
      calzado: 'zapato', sombrero: null, rostro: true, espalda: false }, o);
    if (o.espalda) o.vista = 'frente';
    const V = VISTAS[o.vista] || VISTAS.frente;
    const lado = o.vista !== 'frente';
    const piel = PIEL[o.piel] || o.piel;
    const peloC = PELO[o.pelo && o.pelo.color] || (o.pelo && o.pelo.color) || PELO.negro;
    const s = o.alto / 300;
    const pos = h('div', 'pj-pos', parent, `left:${o.x - 60}px;top:${o.y - 300}px;transform:scale(${s});z-index:${o.z}`);
    if (o.id) pos.id = o.id;
    const mov = h('div', 'pj-mov', pos);
    const esp = h('div', 'pj-esp', mov, lado && o.mira === 'I' ? 'transform:scaleX(-1)' : '');
    const pj = h('div', 'pj', esp);
    h('div', 'pj-sombra', pj);
    const ropa = o.ropa;
    const larga = ropa.manga === 'larga';
    const sleeveCSS = tela(ropa.tipo, ropa.color, ropa.color2);
    const calzadoC = o.calzado === 'bota' ? '#1c1c1c' : o.calzado === 'alpargata' ? '#d8c9a8' : '#3a2a20';
    const piernaColor = o.falda ? piel : o.pantalon;
    const parts = { pos, mov, esp, pj, piernas: {}, shins: {}, brazos: {}, antes: {}, vista: o.vista, mira: o.mira };
    const pierna = (l) => {
      const p = h('div', 'pj-pierna' + (V.atras === l ? ' pj-lejos' : ''), pj, `left:${V.pierna[l]}px;background:${piernaColor}`);
      const sh = h('div', 'pj-shin', p, `background:${piernaColor}`);
      const zap = h('div', 'pj-zap' + (o.calzado === 'bota' ? ' bota' : ''), sh, `background:${calzadoC}`);
      if (lado) zap.style.left = '-2px', zap.style.width = (o.calzado === 'bota' ? 26 : 30) + 'px';
      parts.piernas[l] = p; parts.shins[l] = sh;
    };
    const brazo = (l) => {
      const b = h('div', 'pj-brazo' + (V.atras === l ? ' pj-lejos' : ''), pj, `left:${V.brazo[l]}px;background:${larga ? '' : piel}`);
      if (larga) b.setAttribute('style', b.getAttribute('style') + ';' + sleeveCSS);
      else h('div', 'pj-manga', b, sleeveCSS);
      const a = h('div', 'pj-ante', b, larga ? sleeveCSS : `background:${piel}`);
      h('div', 'pj-mano', a, `background:${piel}`);
      parts.brazos[l] = b; parts.antes[l] = a;
    };
    // orden de pintado: lo de atrás primero
    if (lado) { brazo('I'); pierna('I'); pierna('D'); } else { pierna('I'); pierna('D'); }
    if (!o.falda) h('div', 'pj-cadera', pj, `left:${V.cadera[0]}px;width:${V.cadera[1]}px;background:${o.pantalon};box-shadow:inset 0 3px 0 ${shade(o.pantalon, .6)}`);
    const torso = h('div', 'pj-torso', pj, `left:${V.torso[0]}px;width:${V.torso[1]}px;border-radius:${V.torso[2]};` + sleeveCSS);
    parts.torso = torso;
    if (o.falda) parts.falda = h('div', 'pj-falda', pj, `left:${V.falda[0]}px;width:${V.falda[1]}px;background:${o.falda.color};height:${o.falda.largo || 88}px`);
    if (o.chaleco === 'cruzroja') { h('div', 'pj-chaleco', torso, 'background:#f4f4f1'); h('div', 'pj-cruz', torso, lado ? 'left:14px' : ''); }
    if (o.chaleco === 'defensacivil') { h('div', 'pj-chaleco', torso, 'background:#e8742a'); h('div', 'pj-franja', torso); }
    if (!o.espalda && (ropa.tipo === 'guayabera' || ropa.tipo === 'chaqueta')) {
      if (lado) h('div', 'pj-bolsillo', torso, `left:${V.torso[1] - 18}px`);
      else { h('div', 'pj-bolsillo', torso, 'left:8px'); h('div', 'pj-bolsillo', torso, 'left:29px'); }
    }
    if (ropa.tipo === 'chaqueta' && !o.espalda) h('div', '', torso, `left:${lado ? V.torso[1] - 8 : 23}px;top:8px;width:2px;height:80px;background:${shade(ropa.color, .6)}`);
    if (lado) brazo('D'); else { brazo('I'); brazo('D'); }
    h('div', 'pj-cuello', pj, `left:${V.cuello}px;background:${shade(piel, .9)}`);
    if (!o.espalda && !lado && ropa.tipo !== 'vestido' && ropa.tipo !== 'estampada') h('div', 'pj-cuellocam', pj, `background:${shade(ropa.color, .85)}`);
    const cab = h('div', 'pj-cabeza', pj);
    // la cabeza del niño va más grande: se escala un contenedor interno, no el que anima GSAP
    const cabIn = o.nino ? h('div', '', cab, 'left:0;top:0;width:40px;height:48px;transform:scale(1.3);transform-origin:50% 90%') : cab;
    parts.cabeza = cab;
    const tipoPelo = o.pelo ? o.pelo.tipo : 'corto';
    const sc = o.sombrero === 'capucha' ? null : o.sombreroColor;
    if (o.sombrero === 'capucha' && !o.espalda) h('div', 'pj-capucha', cabIn, `background:${o.sombreroColor || shade(ropa.color, .85)}`);
    if (tipoPelo === 'largo' || tipoPelo === 'cola') h('div', 'pj-peloatras', cabIn, `background:${peloC};${tipoPelo === 'cola' ? 'height:44px;' : ''}${lado ? 'left:-3px;width:30px' : ''}`);
    if (tipoPelo === 'permanente') h('div', 'pj-peloatras', cabIn, `left:${lado ? -12 : -9}px;top:-6px;width:${lado ? 50 : 58}px;height:54px;border-radius:50%;background:${peloC};background-image:radial-gradient(${shade(peloC, 1.25)} 2px,transparent 3px);background-size:8px 8px`);
    Object.entries(V.orejas).forEach(([l, x]) => h('div', 'pj-oreja', cabIn, `left:${x}px;background:${shade(piel, .92)}`));
    h('div', 'pj-cara', cabIn, `background:${piel}${o.vista === 'perfil' ? ';left:4px;width:32px' : ''}`);
    const rasgos = h('div', 'pj-rasgos', cabIn);
    parts.rasgos = rasgos; parts.ojos = []; parts.cejas = {}; parts.boca = null;
    if (o.espalda) {
      // de espaldas: nuca con pelo y, si hay gorra/capucha, la cabeza queda tapada (no se lee como cara)
      h('div', 'pj-cara', cabIn, `background:${peloC};border-radius:46% 46% 44% 44%/40% 40% 50% 50%;height:${tipoPelo === 'largo' ? 56 : 42}px`);
      if (o.sombrero === 'capucha') h('div', 'pj-capucha', cabIn, `background:${o.sombreroColor || shade(ropa.color, .85)}`);
    } else if (o.rostro !== false) {
      if (o.gafas) h('div', 'pj-gafas', rasgos, `left:${V.gafas[0]}px;width:${V.gafas[1]}px`);
      else Object.entries(V.ojos).forEach(([l, [x, sx]]) => { const e = h('div', 'pj-ojo', rasgos, `left:${x}px;width:${4.5 * sx}px`); parts.ojos.push(e); });
      Object.entries(V.cejas).forEach(([l, x]) => { parts.cejas[l] = h('div', 'pj-ceja', rasgos, `left:${x}px;background:${shade(peloC, .9)}`); });
      h('div', 'pj-nariz' + (o.vista === 'perfil' ? ' perfil' : ''), rasgos, o.vista === 'perfil' ? `left:${V.nariz}px;background:${shade(piel, .93)}` : `left:${V.nariz}px`);
      if (o.tapabocas) h('div', 'pj-tapa', rasgos, `left:${V.tapa[0]}px;width:${V.tapa[1]}px;background:${o.tapabocas}`);
      else {
        // boca: trazo (sonrisa/neutral/preocupación) + óvalo para abrirla al hablar o sorprenderse
        const b = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        b.setAttribute('class', 'pj-boca'); b.setAttribute('viewBox', '0 0 12 8'); b.style.left = V.boca + 'px';
        b.innerHTML = '<ellipse class="ab" cx="6" cy="4" rx="3.2" ry="0" fill="#4a1e1a"/><path class="tr" d="M1.5 3.5 Q6 4.5 10.5 3.5" stroke="#6b2e26" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
        rasgos.appendChild(b);
        parts.boca = b; parts.bocaTrazo = b.querySelector('.tr'); parts.bocaAb = b.querySelector('.ab');
        if (o.bigote) h('div', 'pj-bigote', rasgos, `left:${V.bigote[0]}px;width:${V.bigote[1]}px;background:${peloC}`);
      }
    }
    if (tipoPelo !== 'calvo' && !o.espalda && o.sombrero !== 'capucha') {
      const pel = h('div', 'pj-pelo', cabIn, `background:${peloC}`);
      if (tipoPelo === 'permanente') pel.setAttribute('style', `background:${peloC};background-image:radial-gradient(${shade(peloC, 1.25)} 2px,transparent 3px);background-size:8px 8px;top:-2px;height:20px`);
      if (tipoPelo === 'largo') pel.setAttribute('style', `background:${peloC};height:20px;border-radius:50% 50% 10% 10%/80% 80% 20% 20%`);
      if (lado) { // nuca: el pelo cubre la parte de atrás de la cabeza
        pel.style.left = (o.vista === 'perfil' ? 1 : 0) + 'px'; pel.style.width = (o.vista === 'perfil' ? 30 : 34) + 'px';
        h('div', '', cabIn, `left:${o.vista === 'perfil' ? 2 : 1}px;top:6px;width:${o.vista === 'perfil' ? 13 : 9}px;height:${tipoPelo === 'largo' ? 44 : 26}px;border-radius:40% 10% 30% 60%;background:${peloC}`);
      }
    }
    if (o.sombrero === 'paja' || o.sombrero === 'vueltiao') {
      const vu = o.sombrero === 'vueltiao';
      const base = vu ? '#efe6cf' : (sc || '#d4b06a');
      const trenza = vu ? 'background-image:repeating-linear-gradient(90deg,#1e1a16 0 3px,transparent 3px 7px);' : 'background-image:repeating-linear-gradient(90deg,rgba(0,0,0,.08) 0 2px,transparent 2px 5px);';
      h('div', 'pj-ala', cabIn, `background:${base};${trenza}`);
      h('div', 'pj-copa', cabIn, `background:${base};${trenza}`);
      h('div', 'pj-cinta', cabIn, `background:${vu ? '#1e1a16' : '#5b3a24'}`);
    } else if (o.sombrero === 'casco') {
      h('div', 'pj-casco', cabIn, `background:${sc || '#f0f0ea'};box-shadow:inset 0 -4px 0 rgba(0,0,0,.18)`);
    } else if (o.sombrero === 'gorra') {
      h('div', 'pj-casco', cabIn, `background:${sc || '#33475a'};height:${o.espalda ? 26 : 18}px`);
      if (!o.espalda) h('div', 'pj-visera', cabIn, `background:${shade(sc || '#33475a', .75)}`);
    }
    parts.opts = o; parts.escala = s; parts.x = 0;
    return parts;
  }

  // ---------- animación de personajes ----------
  // Todas reciben la línea de tiempo (tl) y tiempos en segundos de la escena.
  const BOCA = { neutral: 'M1.5 3.5 Q6 4.5 10.5 3.5', tranquilo: 'M1.5 3 Q6 6.2 10.5 3', preocupacion: 'M1.5 5 Q6 2.2 10.5 5', sorpresa: 'M3 4 Q6 4 9 4' };
  const GESTOS = { // cejas: [giro°, subida px], ojos: escala, boca abierta (ry)
    neutral: { ceja: [0, 0], ojo: 1, ab: 0 },
    tranquilo: { ceja: [4, 0.5], ojo: 0.85, ab: 0 },
    preocupacion: { ceja: [-14, -1.5], ojo: 1.05, ab: 0 },
    sorpresa: { ceja: [0, -3], ojo: 1.3, ab: 2.6 },
  };
  const A = {
    // pose: ángulos en grados. h = hombro (+ abre hacia afuera, o hacia adelante en perfil), c = codo (+ dobla)
    brazo(tl, p, lado, t, hAng, cAng, d = 0.35, ease = 'power2.inOut') {
      const sg = p.vista !== 'frente' ? -1 : (lado === 'I' ? 1 : -1);
      tl.to(p.brazos[lado], { rotation: sg * hAng, duration: d, ease }, t);
      tl.to(p.antes[lado], { rotation: (p.vista !== 'frente' ? -1 : -sg) * cAng, duration: d, ease }, t + d * 0.15);
    },
    // respiración y peso: el torso sube y baja sin parar (vida en reposo)
    respirar(tl, p, t0, d, periodo = 1.7) {
      const n = Math.max(1, Math.round(d / periodo));
      const step = d / n;
      for (let i = 0; i < n; i++) {
        tl.to(p.pj, { y: -1.6, duration: step / 2, ease: 'sine.inOut' }, t0 + i * step);
        tl.to(p.pj, { y: 0, duration: step / 2, ease: 'sine.inOut' }, t0 + i * step + step / 2);
      }
    },
    parpadear(tl, p, tiempos) {
      if (!p.ojos.length) return;
      tiempos.forEach((t) => {
        tl.to(p.ojos, { scaleY: 0.12, duration: 0.05, ease: 'none' }, t);
        tl.to(p.ojos, { scaleY: 1, duration: 0.07, ease: 'none' }, t + 0.08);
      });
    },
    // expresión facial: 'neutral' | 'tranquilo' | 'preocupacion' | 'sorpresa'
    expresion(tl, p, t, cual, d = 0.3) {
      const g = GESTOS[cual] || GESTOS.neutral;
      const ce = p.cejas;
      // la ceja izquierda del espectador gira al revés que la derecha (la punta interior sube junta)
      if (ce.I) tl.to(ce.I, { rotation: -g.ceja[0], y: g.ceja[1], duration: d, ease: 'power2.out' }, t);
      if (ce.D) tl.to(ce.D, { rotation: p.vista === 'frente' ? g.ceja[0] : -g.ceja[0], y: g.ceja[1], duration: d, ease: 'power2.out' }, t);
      if (p.ojos.length) tl.to(p.ojos, { scale: g.ojo, duration: d, ease: 'power2.out' }, t);
      if (p.bocaTrazo) {
        tl.to(p.bocaTrazo, { attr: { d: BOCA[cual] || BOCA.neutral }, duration: d, ease: 'power2.out' }, t);
        tl.to(p.bocaAb, { attr: { ry: g.ab }, duration: d, ease: 'power2.out' }, t);
      }
    },
    // boca y cabeza al hablar; los gestos de la mano van aparte
    hablar(tl, p, t0, d, seed = 1) {
      if (!p.bocaAb) return;
      const r = rng(seed); let t = t0;
      while (t < t0 + d - 0.12) {
        const s = 0.07 + r() * 0.1;
        tl.to(p.bocaAb, { attr: { ry: 1.2 + r() * 1.8 }, duration: s, ease: 'sine.out' }, t);
        tl.to(p.bocaAb, { attr: { ry: 0 }, duration: s, ease: 'sine.in' }, t + s);
        t += s * 2 + r() * 0.08;
      }
      const n = Math.max(1, Math.round(d / 0.8));
      for (let i = 0; i < n; i++) tl.to(p.cabeza, { rotation: (i % 2 ? -1 : 1) * (2 + r() * 2), duration: d / n, ease: 'sine.inOut' }, t0 + i * d / n);
      tl.to(p.cabeza, { rotation: 0, duration: 0.3, ease: 'sine.inOut' }, t0 + d);
    },
    // mirar: dx/dy mueven los rasgos (la cara gira); incl inclina la cabeza (- = arriba en perfil)
    mirar(tl, p, t, dx, dy, d = 0.35, incl = 0) {
      tl.to(p.rasgos, { x: dx, y: dy, duration: d, ease: 'power2.inOut' }, t);
      tl.to(p.cabeza, { rotation: incl, duration: d * 1.2, ease: 'power2.inOut' }, t + 0.04);
    },
    /* caminar: avanza dx px de escenario en d segundos.
       Perfil y tres cuartos: zancada real (muslo, rodilla), brazos opuestos a las piernas, rebote leve
       en cada paso. De frente: paso corto con balanceo lateral del cuerpo. */
    caminar(tl, p, t0, d, dx, opt = {}) {
      const paso = opt.paso || 0.5; // segundos por paso (un ciclo = 2 pasos)
      const nc = Math.max(1, Math.round(d / (paso * 2)));
      const ci = d / nc;
      const x0 = p.x; p.x = x0 + dx / p.escala;
      tl.to(p.mov, { x: p.x, duration: d, ease: opt.ease || 'none' }, t0);
      const amp = opt.amp || 1;
      if (p.vista !== 'frente') {
        // claves por ciclo: contacto adelante, pasada, contacto atrás, pasada, contacto adelante
        const muslo = [-24, -4, 20, -12, -24].map((v) => v * amp);
        const rodilla = [2, 6, 14, 50, 2].map((v) => v * amp);
        const brazo = [16, 2, -18, 0, 16].map((v) => v * amp);
        const codo = [-6, -10, -26, -12, -6];
        const rot = (arr, k) => arr.slice(k, 4).concat(arr.slice(0, k)).concat([arr[k]]);
        for (let c = 0; c < nc; c++) {
          const t = t0 + c * ci;
          tl.to(p.piernas.D, { keyframes: { rotation: muslo }, duration: ci, ease: 'none' }, t);
          tl.to(p.shins.D, { keyframes: { rotation: rodilla }, duration: ci, ease: 'none' }, t);
          tl.to(p.piernas.I, { keyframes: { rotation: rot(muslo, 2) }, duration: ci, ease: 'none' }, t);
          tl.to(p.shins.I, { keyframes: { rotation: rot(rodilla, 2) }, duration: ci, ease: 'none' }, t);
          if (!opt.sinBrazos) {
            tl.to(p.brazos.D, { keyframes: { rotation: brazo }, duration: ci, ease: 'none' }, t);
            tl.to(p.antes.D, { keyframes: { rotation: codo }, duration: ci, ease: 'none' }, t);
            tl.to(p.brazos.I, { keyframes: { rotation: rot(brazo, 2) }, duration: ci, ease: 'none' }, t);
            tl.to(p.antes.I, { keyframes: { rotation: rot(codo, 2) }, duration: ci, ease: 'none' }, t);
          }
          tl.to(p.pj, { keyframes: { y: [1.5, -3.5, 1.5, -3.5, 1.5], rotation: [2, 2.5, 2, 2.5, 2] }, duration: ci, ease: 'none' }, t);
        }
      } else {
        for (let c = 0; c < nc * 2; c++) {
          const t = t0 + c * ci / 2; const a = c % 2 ? 1 : -1; const st = ci / 2;
          tl.to(p.piernas.I, { y: a > 0 ? -4 : 0, duration: st, ease: 'sine.inOut' }, t);
          tl.to(p.piernas.D, { y: a < 0 ? -4 : 0, duration: st, ease: 'sine.inOut' }, t);
          tl.to(p.shins.I, { scaleY: a > 0 ? 0.92 : 1, duration: st, ease: 'sine.inOut' }, t);
          tl.to(p.shins.D, { scaleY: a < 0 ? 0.92 : 1, duration: st, ease: 'sine.inOut' }, t);
          if (!opt.sinBrazos) {
            tl.to(p.brazos.I, { rotation: 5 * -a + 3, duration: st, ease: 'sine.inOut' }, t);
            tl.to(p.brazos.D, { rotation: 5 * -a - 3, duration: st, ease: 'sine.inOut' }, t);
          }
          tl.to(p.pj, { keyframes: { y: [0, -2.5, 0], rotation: [0, a * 1.5, 0] }, duration: st, ease: 'none' }, t);
        }
      }
      const te = t0 + d;
      tl.to([p.piernas.I, p.piernas.D], { rotation: 0, y: 0, duration: 0.25, ease: 'power2.out' }, te);
      tl.to([p.shins.I, p.shins.D], { rotation: 0, scaleY: 1, duration: 0.25, ease: 'power2.out' }, te);
      tl.to(p.pj, { y: 0, rotation: 0, duration: 0.25, ease: 'power2.out' }, te);
      if (!opt.sinBrazos) tl.to([p.brazos.I, p.brazos.D, p.antes.I, p.antes.D], { rotation: 0, duration: 0.3, ease: 'power2.out' }, te);
    },
    // pose inicial en t=0 (seguro para seek)
    pose(tl, p, cfg) {
      const sgn = p.vista !== 'frente' ? { I: -1, D: -1 } : { I: 1, D: -1 };
      ['I', 'D'].forEach((l) => {
        if (cfg['h' + l] != null) tl.set(p.brazos[l], { rotation: sgn[l] * cfg['h' + l] }, 0);
        if (cfg['c' + l] != null) tl.set(p.antes[l], { rotation: (p.vista !== 'frente' ? -1 : -sgn[l]) * cfg['c' + l] }, 0);
      });
      if (cfg.mirar) tl.set(p.rasgos, { x: cfg.mirar[0], y: cfg.mirar[1] }, 0);
      if (cfg.cabeza != null) tl.set(p.cabeza, { rotation: cfg.cabeza }, 0);
      if (cfg.gesto) A.expresion(tl, p, 0, cfg.gesto, 0.01);
    },
  };

  // ---------- cámara ----------
  // capas: [[selector, dx, dy, dScale]] desplazamiento total a lo largo de la escena (parallax)
  function camara(tl, D, cam, de, a, capas, ease = 'sine.inOut') {
    tl.fromTo(cam, de, Object.assign({ duration: D, ease }, a), 0);
    (capas || []).forEach(([sel, dx, dy, ds]) => {
      tl.fromTo(sel, { x: 0, y: 0, scale: 1 }, { x: dx, y: dy, scale: 1 + (ds || 0), duration: D, ease }, 0);
    });
  }

  // ---------- partículas (ceniza, lluvia, polvo) ----------
  // crea n divs en parent y los anima cayendo durante d segundos, con semilla
  function particulas(tl, parent, o) {
    o = Object.assign({ n: 80, seed: 7, t0: 0, d: 4, w: 1080, h: 1920, tipo: 'ceniza', color: 'rgba(210,210,205,.8)', viento: 60 }, o);
    const r = rng(o.seed);
    const lluvia = o.tipo === 'lluvia';
    for (let i = 0; i < o.n; i++) {
      const sz = lluvia ? 2 + r() * 1.5 : 3 + r() * 6;
      const e = h('div', '', parent, `position:absolute;left:0;top:0;width:${sz}px;height:${lluvia ? 40 + r() * 50 : sz}px;border-radius:${lluvia ? 2 : 50}px;background:${o.color};opacity:${0.35 + r() * 0.6}`);
      const x = r() * (o.w + 200) - 100, y0 = -100 - r() * o.h;
      const vel = lluvia ? 2400 + r() * 800 : 120 + r() * 160; // px/s
      const caida = vel * o.d;
      const drift = (o.viento + (r() - 0.5) * 60) * o.d * (lluvia ? 0.3 : 1);
      // aparece ya repartida por el cuadro en t0 (sin "esperar" a que caiga)
      const yStart = y0 + r() * (o.h + 200);
      tl.fromTo(e, { x, y: yStart, rotation: lluvia ? -8 : 0 }, { x: x + drift, y: yStart + caida, rotation: lluvia ? -8 : r() * 360, duration: o.d, ease: 'none' }, o.t0);
    }
  }

  // ---------- acabado del canal: viñeta + grano que hierve ----------
  function acabado(tl, root, D, fuerza = 0.5) {
    const v = h('div', '', root, `position:absolute;inset:0;z-index:90;pointer-events:none;background:radial-gradient(ellipse 75% 60% at 50% 45%,transparent 55%,rgba(10,8,6,${fuerza}) 100%)`);
    const g = h('div', '', root, `position:absolute;left:-60px;top:-60px;width:1200px;height:2040px;z-index:91;pointer-events:none;opacity:.10;mix-blend-mode:overlay;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`);
    const r = rng(99); const fps = 12; const n = Math.ceil(D * fps);
    for (let i = 0; i < n; i++) tl.set(g, { x: Math.round(r() * 50), y: Math.round(r() * 50) }, i / fps);
    return v;
  }

  // ---------- rótulos ----------
  // entra la línea completa con desenfoque; queda quieta; sale con blur
  function rotulo(tl, el, tIn, tOut, opt = {}) {
    tl.fromTo(el, { opacity: 0, filter: 'blur(10px)' }, { opacity: 1, filter: 'blur(0px)', duration: opt.din || 0.35, ease: 'power3.out' }, tIn);
    if (tOut != null) tl.to(el, { opacity: 0, filter: 'blur(8px)', duration: 0.22, ease: 'power2.in' }, tOut);
  }

  // ---------- escenografía reutilizable (SVG en texto) ----------
  // casa de pueblo tolimense: bahareque pañetado, teja de barro o zinc, puerta y ventana de madera con reja
  let casaN = 0;
  function casa(o) {
    o = Object.assign({ w: 220, h: 160, color: '#f3efe6', techo: 'teja', puerta: '#6b4a2e', alero: 18, dos: false }, o);
    const { w, h: H, color } = o;
    const roofH = 46; const tile = o.techo === 'teja' ? '#a6532f' : '#8d8f8c';
    const tileDark = o.techo === 'teja' ? '#7d3a20' : '#6c6e6b';
    const lines = [];
    for (let x = -o.alero + 8; x < w + o.alero; x += o.techo === 'teja' ? 11 : 16)
      lines.push(`<line x1="${x}" y1="${2}" x2="${x}" y2="${roofH}" stroke="${tileDark}" stroke-width="${o.techo === 'teja' ? 2.4 : 1.4}" opacity=".55"/>`);
    const pw = Math.min(46, w * 0.22), ph = H * 0.66;
    const vx = w * 0.62, vw = Math.min(54, w * 0.25), vh = H * 0.36;
    const rejas = []; for (let i = 1; i < 5; i++) rejas.push(`<line x1="${vx + i * vw / 5}" y1="${H * 0.3 + roofH}" x2="${vx + i * vw / 5}" y2="${H * 0.3 + roofH + vh}" stroke="#2b2622" stroke-width="2.5"/>`);
    const cid = 'ucc-techo-' + (++casaN);
    return `<svg width="${w + 2 * o.alero}" height="${H + roofH}" viewBox="${-o.alero} 0 ${w + 2 * o.alero} ${H + roofH}" style="overflow:visible">
      <rect x="0" y="${roofH - 4}" width="${w}" height="${H + 4}" fill="${color}"/>
      <rect x="0" y="${roofH + H - 16}" width="${w}" height="16" fill="${shade(color, .78)}"/>
      <polygon points="${-o.alero},${roofH} ${w + o.alero},${roofH} ${w * 0.86},2 ${w * 0.14},2" fill="${tile}"/>
      <clipPath id="${cid}"><polygon points="${-o.alero},${roofH} ${w + o.alero},${roofH} ${w * 0.86},2 ${w * 0.14},2"/></clipPath>
      <g clip-path="url(#${cid})">${lines.join('')}</g>
      <rect x="${-o.alero}" y="${roofH - 5}" width="${w + 2 * o.alero}" height="7" fill="${tileDark}"/>
      <rect x="${w * 0.14}" y="${roofH + H - ph}" width="${pw}" height="${ph}" fill="${o.puerta}"/>
      <line x1="${w * 0.14 + pw / 2}" y1="${roofH + H - ph}" x2="${w * 0.14 + pw / 2}" y2="${roofH + H}" stroke="${shade(o.puerta, .6)}" stroke-width="2"/>
      <rect x="${vx}" y="${H * 0.3 + roofH}" width="${vw}" height="${vh}" fill="#3c2d22"/>
      ${rejas.join('')}
      <rect x="${vx - 4}" y="${H * 0.3 + roofH + vh}" width="${vw + 8}" height="5" fill="${shade(color, .8)}"/>
    </svg>`;
  }


  // Iglesia de San Lorenzo (Armero): fachada blanca de tres naves, torre central con campanario y cúpula
  function iglesia(o) {
    o = Object.assign({ color: '#f4efe2', sombra: '#d9d0bd', techo: '#a6532f', ventana: '#3a3530' }, o);
    const c = o.color, sd = o.sombra;
    return `<svg width="300" height="380" viewBox="0 0 300 380" style="overflow:visible">
      <rect x="10" y="200" width="280" height="180" fill="${sd}"/>
      <polygon points="0,205 60,160 60,205" fill="${o.techo}"/><polygon points="300,205 240,160 240,205" fill="${o.techo}"/>
      <rect x="60" y="170" width="180" height="210" fill="${c}"/>
      <polygon points="52,175 150,120 248,175" fill="${c}"/>
      <polygon points="66,170 150,128 234,170" fill="none" stroke="${sd}" stroke-width="4"/>
      <rect x="112" y="40" width="76" height="150" fill="${c}"/>
      <rect x="112" y="40" width="10" height="150" fill="${sd}" opacity=".6"/>
      <path d="M132 70 a18 18 0 0 1 36 0 v34 h-36z" fill="${o.ventana}"/>
      <rect x="106" y="34" width="88" height="10" fill="${sd}"/>
      <path d="M118 34 q32 -46 64 0z" fill="${c}"/>
      <path d="M118 34 q32 -46 64 0" fill="none" stroke="${sd}" stroke-width="3"/>
      <rect x="147" y="-26" width="6" height="26" fill="${o.ventana}"/><rect x="139" y="-17" width="22" height="5" fill="${o.ventana}"/>
      <path d="M126 380 v-74 a24 24 0 0 1 48 0 v74z" fill="#5b3d26"/>
      <circle cx="150" cy="222" r="15" fill="${o.ventana}"/>
      <path d="M80 300 v-44 a10 10 0 0 1 20 0 v44z" fill="${o.ventana}"/><path d="M200 300 v-44 a10 10 0 0 1 20 0 v44z" fill="${o.ventana}"/>
      <path d="M20 300 v-40 a9 9 0 0 1 18 0 v40z" fill="${o.ventana}" opacity=".8"/><path d="M262 300 v-40 a9 9 0 0 1 18 0 v40z" fill="${o.ventana}" opacity=".8"/>
      <rect x="0" y="366" width="300" height="14" fill="${shade(sd, .85)}"/>
    </svg>`;
  }
  // Ceiba: tronco con raíces tablares y copa ancha y plana, en capas
  function ceiba(o) {
    o = Object.assign({ tronco: '#8b8172', hoja: '#4f7a3a', hoja2: '#6b9448', luz: '#88ad5a' }, o);
    return `<svg width="520" height="560" viewBox="0 0 520 560" style="overflow:visible">
      <path d="M232 560 C236 470 240 380 246 250 L276 250 C282 380 286 470 292 560 Z" fill="${o.tronco}"/>
      <path d="M232 560 C210 540 190 548 170 560 Z M292 560 C318 538 338 546 358 560 Z M248 560 C246 530 236 520 214 560Z" fill="${shade(o.tronco, .85)}"/>
      <path d="M252 300 C220 250 170 230 120 228 M268 290 C300 240 360 220 410 222 M258 260 C250 200 240 170 230 150" stroke="${o.tronco}" stroke-width="16" fill="none" stroke-linecap="round"/>
      <ellipse cx="260" cy="190" rx="250" ry="70" fill="${o.hoja}"/>
      <ellipse cx="150" cy="200" rx="120" ry="52" fill="${o.hoja2}"/>
      <ellipse cx="370" cy="196" rx="130" ry="54" fill="${o.hoja2}"/>
      <ellipse cx="260" cy="150" rx="170" ry="60" fill="${o.hoja2}"/>
      <ellipse cx="230" cy="128" rx="110" ry="38" fill="${o.luz}"/>
      <ellipse cx="380" cy="168" rx="70" ry="24" fill="${o.luz}" opacity=".8"/>
    </svg>`;
  }
  // Árbol de copa redonda (samán, mango): varias bolas de follaje
  function arbol(o) {
    o = Object.assign({ w: 260, tronco: '#6e5a45', hoja: '#4c7436', luz: '#6f9a4a', seed: 3 }, o);
    const r = rng(o.seed); const w = o.w; const bolas = [];
    for (let i = 0; i < 7; i++) {
      const cx = w * (0.2 + r() * 0.6), cy = w * (0.25 + r() * 0.25), rr = w * (0.16 + r() * 0.1);
      bolas.push(`<circle cx="${cx}" cy="${cy}" r="${rr}" fill="${i < 4 ? o.hoja : o.luz}"/>`);
    }
    return `<svg width="${w}" height="${w * 1.25}" viewBox="0 0 ${w} ${w * 1.25}" style="overflow:visible">
      <path d="M${w * 0.46} ${w * 1.25} L${w * 0.48} ${w * 0.5} L${w * 0.54} ${w * 0.5} L${w * 0.56} ${w * 1.25}Z" fill="${o.tronco}"/>
      <path d="M${w * 0.5} ${w * 0.7} L${w * 0.3} ${w * 0.45} M${w * 0.52} ${w * 0.65} L${w * 0.72} ${w * 0.42}" stroke="${o.tronco}" stroke-width="${w * 0.03}"/>
      ${bolas.join('')}</svg>`;
  }
  // Palma (palma real de tierra caliente)
  function palma(o) {
    o = Object.assign({ h: 360, tronco: '#9a8f7f', hoja: '#4f7a3a' }, o);
    const H = o.h; const hojas = [];
    for (let i = 0; i < 9; i++) {
      const a = -160 + i * 40 + (i % 2) * 8; const rad = a * Math.PI / 180;
      const L = 110 + (i % 3) * 20; const ex = 60 + Math.cos(rad) * L, ey = 30 + Math.sin(rad) * L * 0.55 + L * 0.35;
      hojas.push(`<path d="M60 30 Q${60 + Math.cos(rad) * L * 0.6} ${30 + Math.sin(rad) * L * 0.6 - 20} ${ex} ${ey}" stroke="${o.hoja}" stroke-width="12" fill="none" stroke-linecap="round"/>`);
    }
    return `<svg width="120" height="${H}" viewBox="0 0 120 ${H}" style="overflow:visible">
      <path d="M54 ${H} Q50 ${H * 0.5} 58 30 L64 30 Q60 ${H * 0.5} 68 ${H}Z" fill="${o.tronco}"/>${hojas.join('')}</svg>`;
  }
  // Poste de luz de madera con travesaño
  function poste(o) {
    o = Object.assign({ h: 420, color: '#5d4a38' }, o);
    return `<svg width="120" height="${o.h}" viewBox="0 0 120 ${o.h}" style="overflow:visible">
      <rect x="55" y="0" width="10" height="${o.h}" fill="${o.color}"/>
      <rect x="10" y="26" width="100" height="8" fill="${o.color}"/>
      <circle cx="18" cy="22" r="5" fill="#cfd3d6"/><circle cx="60" cy="22" r="5" fill="#cfd3d6"/><circle cx="102" cy="22" r="5" fill="#cfd3d6"/></svg>`;
  }
  // Frailejón (páramo): tallo con hojas secas y roseta plateada
  function frailejon(o) {
    o = Object.assign({ h: 220, seed: 1 }, o);
    const H = o.h; const r = rng(o.seed); const hojas = [];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2; const L = 34 + r() * 14;
      hojas.push(`<ellipse cx="${50 + Math.cos(a) * L * 0.5}" cy="${26 + Math.sin(a) * L * 0.22}" rx="${L * 0.55}" ry="7" transform="rotate(${a * 57.3 * 0.25 - 20} ${50 + Math.cos(a) * L * 0.5} ${26 + Math.sin(a) * L * 0.22})" fill="${i % 2 ? '#b8c2a0' : '#a3b08d'}"/>`);
    }
    return `<svg width="100" height="${H}" viewBox="0 0 100 ${H}" style="overflow:visible">
      <path d="M40 ${H} L42 30 L58 30 L60 ${H}Z" fill="#6e6150"/>
      <path d="M40 ${H} L42 44 L58 44 L60 ${H}Z" fill="#8a7a62" opacity=".7"/>
      ${hojas.join('')}<ellipse cx="50" cy="22" rx="14" ry="8" fill="#d8dcc4"/></svg>`;
  }

  // pone un SVG en el escenario: x = centro, y = base (pies), escala opcional
  function poner(parent, svg, x, y, esc = 1, z = 1, extra = '') {
    const d = h('div', '', parent, `position:absolute;left:0;top:0;z-index:${z};${extra}`);
    d.innerHTML = svg;
    const el = d.firstElementChild; const w = parseFloat(el.getAttribute('width')), hh = parseFloat(el.getAttribute('height'));
    d.style.left = (x - w * esc / 2) + 'px'; d.style.top = (y - hh * esc) + 'px';
    d.style.width = w + 'px'; d.style.height = hh + 'px';
    if (esc !== 1) { d.style.transform = `scale(${esc})`; d.style.transformOrigin = '0 0'; }
    return d;
  }
  injectCSS();
  window.UCC = { rng, dur, h, persona, anim: A, camara, particulas, acabado, rotulo, casa, poner, iglesia, ceiba, arbol, palma, poste, frailejon, shade, PIEL, PELO };
})();
