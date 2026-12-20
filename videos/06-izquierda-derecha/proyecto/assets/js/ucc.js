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
.pj-sombra{left:22px;width:76px;top:279px;height:12px;border-radius:50%;background:rgba(0,0,0,.22)}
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
.ucc-tit{position:absolute;left:130px;width:750px;text-align:center;font-family:Oswald,sans-serif;font-weight:700;text-transform:uppercase;color:#fbf7ee;line-height:1.02;letter-spacing:.01em;-webkit-text-stroke:3px rgba(45,25,12,.7);paint-order:stroke fill;text-shadow:0 4px 18px rgba(0,0,0,.55),0 1px 2px rgba(0,0,0,.6)}
.ucc-sub{position:absolute;left:130px;width:750px;text-align:center;font-family:'EB Garamond',serif;font-style:italic;color:#f3ead8;-webkit-text-stroke:1.5px rgba(45,25,12,.6);paint-order:stroke fill;text-shadow:0 2px 10px rgba(0,0,0,.7)}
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
    pos.setAttribute('data-layout-ignore', ''); // el muñeco no lleva texto: sus piezas giradas no son errores de layout
    const mov = h('div', 'pj-mov', pos);
    const esp = h('div', 'pj-esp', mov, lado && o.mira === 'I' ? 'transform:scaleX(-1)' : '');
    const pj = h('div', 'pj', esp);
    h('div', 'pj-sombra', pj);
    const ropa = o.ropa;
    const larga = ropa.manga === 'larga';
    const sleeveCSS = tela(ropa.tipo, ropa.color, ropa.color2);
    const calzadoC = o.calzado === 'bota' ? '#1c1c1c' : o.calzado === 'alpargata' ? '#d8c9a8' : o.calzado === 'descalzo' ? shade(piel, .9) : o.calzado === 'sandalia' ? shade(piel, .95) : '#3a2a20';
    const piernaColor = o.falda ? piel : o.pantalon;
    const parts = { pos, mov, esp, pj, piernas: {}, shins: {}, brazos: {}, antes: {}, vista: o.vista, mira: o.mira };
    const pierna = (l) => {
      const p = h('div', 'pj-pierna' + (V.atras === l ? ' pj-lejos' : ''), pj, `left:${V.pierna[l]}px;background:${piernaColor}`);
      const sh = h('div', 'pj-shin', p, `background:${piernaColor}`);
      const zap = h('div', 'pj-zap' + (o.calzado === 'bota' ? ' bota' : ''), sh, `background:${calzadoC}`);
      if (lado) zap.style.left = '-2px', zap.style.width = (o.calzado === 'bota' ? 26 : 30) + 'px';
      if (o.calzado === 'sandalia') zap.style.boxShadow = 'inset 0 4px 0 #5a3a22';
      if (o.calzado === 'alpargata') zap.style.boxShadow = 'inset 0 -3px 0 #8a7a5a, inset 0 3px 0 #2b2b2b';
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
    // ---- prendas extra (02-arepa): delantal, cordón de fraile, manta al hombro, collar, prendedor, carriel ----
    if (o.delantal) {
      h('div', '', torso, `left:${lado ? V.torso[1] * 0.45 : 6}px;top:${lado ? 40 : 30}px;width:${lado ? V.torso[1] * 0.6 : V.torso[1] - 12}px;height:60px;border-radius:4px;background:${o.delantal};box-shadow:inset 0 2px 0 rgba(0,0,0,.08)`);
      parts.delantal = h('div', '', pj, `left:${lado ? V.torso[0] + V.torso[1] * 0.42 : V.torso[0] + 4}px;top:118px;width:${lado ? V.torso[1] * 0.66 : V.torso[1] - 8}px;height:${o.falda ? Math.min(78, (o.falda.largo || 88) - 8) : 64}px;border-radius:2px 2px 8px 8px;background:${o.delantal};box-shadow:inset -4px 0 0 rgba(0,0,0,.07)`);
      h('div', '', pj, `left:${V.torso[0] - 1}px;top:117px;width:${V.torso[1] + 2}px;height:5px;background:${shade(o.delantal, .8)}`);
    }
    if (o.cordon) {
      const cc = o.cordon === true ? '#efe6cf' : o.cordon;
      h('div', '', pj, `left:${V.torso[0] - 1}px;top:120px;width:${V.torso[1] + 2}px;height:5px;border-radius:3px;background:${cc}`);
      const cx = lado ? V.torso[0] + V.torso[1] - 8 : V.torso[0] + V.torso[1] * 0.35;
      h('div', '', pj, `left:${cx}px;top:122px;width:3px;height:70px;background:${cc}`);
      [148, 166, 184].forEach((y) => h('div', '', pj, `left:${cx - 2.5}px;top:${y}px;width:8px;height:7px;border-radius:50%;background:${cc}`));
    }
    if (o.banda) h('div', '', torso, `left:-20px;top:30px;width:${V.torso[1] + 50}px;height:16px;transform:rotate(-38deg);background:${o.banda};box-shadow:inset 0 3px 0 ${shade(o.banda, 1.25)}`);
    if (o.collar) h('div', '', torso, `left:${lado ? V.torso[1] * 0.35 : 8}px;top:-6px;width:${lado ? V.torso[1] * 0.6 : V.torso[1] - 16}px;height:16px;border-radius:0 0 50% 50%;border-bottom:4px dotted ${o.collar}`);
    if (o.prendedor) h('div', '', torso, `left:${lado ? V.torso[1] * 0.55 : 8}px;top:7px;width:7px;height:7px;border-radius:50%;background:${o.prendedor};box-shadow:0 0 0 1.5px ${shade(o.prendedor, .7)}`);
    if (o.carriel) {
      h('div', '', torso, `left:-10px;top:36px;width:${V.torso[1] + 30}px;height:4px;transform:rotate(${lado ? -50 : -42}deg);background:#3b2516`);
      parts.carriel = h('div', '', pj, `left:${lado ? V.torso[0] + V.torso[1] - 22 : V.torso[0] + V.torso[1] - 14}px;top:118px;width:26px;height:22px;border-radius:4px 4px 9px 9px;background:#5a3520;box-shadow:inset 0 -3px 0 #3b2214;background-image:linear-gradient(#7a4a2a,#7a4a2a);background-size:100% 9px;background-repeat:no-repeat`);
      h('div', '', parts.carriel, 'left:10px;top:6px;width:6px;height:6px;border-radius:50%;background:#c9a24a');
    }
    if (o.chaleco === 'cruzroja') { h('div', 'pj-chaleco', torso, 'background:#f4f4f1'); h('div', 'pj-cruz', torso, lado ? 'left:14px' : ''); }
    if (o.chaleco === 'defensacivil') { h('div', 'pj-chaleco', torso, 'background:#e8742a'); h('div', 'pj-franja', torso); }
    if (!o.espalda && (ropa.tipo === 'guayabera' || ropa.tipo === 'chaqueta')) {
      if (lado) h('div', 'pj-bolsillo', torso, `left:${V.torso[1] - 18}px`);
      else { h('div', 'pj-bolsillo', torso, 'left:8px'); h('div', 'pj-bolsillo', torso, 'left:29px'); }
    }
    if (ropa.tipo === 'chaqueta' && !o.espalda) h('div', '', torso, `left:${lado ? V.torso[1] - 8 : 23}px;top:8px;width:2px;height:80px;background:${shade(ropa.color, .6)}`);
    if (lado) brazo('D'); else { brazo('I'); brazo('D'); }
    if (o.ruana) { // ruana o poncho de lana: cae de los hombros y tapa el brazo hasta el codo
      const ru = o.ruana, rc = ru.color || '#6b5a48', r2 = ru.color2 || shade(rc, .7);
      const rw = V.torso[1] + (lado ? 26 : 40), rl = V.torso[0] - (lado ? 13 : 20);
      parts.ruana = h('div', '', pj, `left:${rl}px;top:44px;width:${rw}px;height:${ru.largo || 74}px;clip-path:polygon(${lado ? '22% 0,78% 0' : '30% 0,70% 0'},100% 92%,96% 100%,4% 100%,0 92%);background:${rc};background-image:repeating-linear-gradient(90deg,transparent 0 ${lado ? 14 : 18}px,${r2} ${lado ? 14 : 18}px ${lado ? 17 : 21}px);box-shadow:inset -6px 0 0 rgba(0,0,0,.12)`);
      if (!lado) h('div', '', pj, `left:${V.cuello - 4}px;top:44px;width:22px;height:10px;border-radius:0 0 50% 50%;background:${shade(rc, .55)}`);
    }
    h('div', 'pj-cuello', pj, `left:${V.cuello}px;background:${shade(piel, .9)}`);
    if (o.panuelo) h('div', '', pj, `left:${V.cuello - (lado ? 2 : 7)}px;top:46px;width:${lado ? 20 : 28}px;height:17px;background:${o.panuelo};clip-path:polygon(0 0,100% 0,${lado ? '80%' : '50%'} 100%)`); // pañuelo al cuello (03)
    if (!o.espalda && !lado && ropa.tipo !== 'vestido' && ropa.tipo !== 'estampada') h('div', 'pj-cuellocam', pj, `background:${shade(ropa.color, .85)}`);
    const cab = h('div', 'pj-cabeza', pj);
    // la cabeza del niño va más grande: se escala un contenedor interno, no el que anima GSAP
    const cabIn = o.nino ? h('div', '', cab, 'left:0;top:0;width:40px;height:48px;transform:scale(1.3);transform-origin:50% 90%') : cab;
    parts.cabeza = cab;
    const tipoPelo = o.pelo ? o.pelo.tipo : 'corto';
    const sc = o.sombrero === 'capucha' ? null : o.sombreroColor;
    if (o.sombrero === 'capucha' && !o.espalda) h('div', 'pj-capucha', cabIn, `background:${o.sombreroColor || shade(ropa.color, .85)}`);
    // pelo largo: cae por los lados (de frente) o por la nuca (de lado); nunca debajo de la barbilla
    if (tipoPelo === 'largo' || tipoPelo === 'cola') h('div', 'pj-peloatras', cabIn, `background:${peloC};${tipoPelo === 'cola' ? 'height:44px;' : ''}${lado ? 'left:-3px;width:30px;clip-path:polygon(0 0,100% 0,100% 40%,22% 40%,22% 100%,0 100%)' : (o.espalda ? '' : 'clip-path:polygon(0 0,100% 0,100% 100%,84% 100%,84% 38%,16% 38%,16% 100%,0 100%)')}`);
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
      else Object.entries(V.ojos).forEach(([l, [x, sx]]) => {
        // ojosVivos: blanco + pupila (para planos cerrados, donde el punto negro solo se lee como ojo vacío)
        const e = o.ojosVivos
          ? h('div', 'pj-ojo', rasgos, `left:${x - 1.2}px;top:20.5px;width:${7 * sx}px;height:7.5px;background:radial-gradient(circle at ${o.mira === 'I' ? 38 : 62}% 55%,#1d1712 0 34%,#fffaf0 38%);box-shadow:0 0 0 .5px #3a2a1e`)
          : h('div', 'pj-ojo', rasgos, `left:${x}px;width:${4.5 * sx}px`);
        parts.ojos.push(e); });
      Object.entries(V.cejas).forEach(([l, x]) => { parts.cejas[l] = h('div', 'pj-ceja', rasgos, `left:${x}px;background:${shade(peloC, .9)}`); });
      h('div', 'pj-nariz' + (o.vista === 'perfil' ? ' perfil' : ''), rasgos, o.vista === 'perfil' ? `left:${V.nariz}px;background:${shade(piel, .93)}` : `left:${V.nariz - (o.ojosVivos && lado ? 3 : 0)}px`); // con ojosVivos la nariz va entre los dos ojos, no encima de uno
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
    } else if (o.sombrero === 'aguadeño') { // paja blanca, ala ancha, cinta negra
      const base = sc || '#f1ead6', tr = 'background-image:repeating-linear-gradient(90deg,rgba(120,100,60,.13) 0 2px,transparent 2px 5px);';
      h('div', 'pj-ala', cabIn, `left:-22px;width:84px;top:8px;height:13px;background:${base};${tr}`);
      h('div', 'pj-copa', cabIn, `top:-13px;height:25px;border-radius:14px 14px 3px 3px;background:${base};${tr}`);
      h('div', 'pj-cinta', cabIn, 'top:4px;height:6px;background:#1b1714');
    } else if (o.sombrero === 'casco') {
      h('div', 'pj-casco', cabIn, `background:${sc || '#f0f0ea'};box-shadow:inset 0 -4px 0 rgba(0,0,0,.18)`);
    } else if (o.sombrero === 'fieltro') { // fieltro de copa con pellizco y cinta (bogotano, político, campesino de tierra fría) (05)
      const base = sc || '#3a3633';
      h('div', 'pj-ala', cabIn, `left:-11px;top:8px;width:62px;height:9px;background:${base};box-shadow:inset 0 -2px 0 ${shade(base, .7)}`);
      h('div', 'pj-copa', cabIn, `left:5px;top:-12px;width:30px;height:22px;border-radius:11px 11px 3px 3px;background:${base}`);
      h('div', '', cabIn, `left:15px;top:-12px;width:10px;height:5px;border-radius:0 0 50% 50%;background:${shade(base, .6)}`);
      h('div', 'pj-cinta', cabIn, `left:5px;top:4px;width:30px;height:5px;background:${shade(base, .55)}`);
    } else if (o.sombrero === 'copa') { // sombrero de copa (siglo XIX) (06)
      const base = sc || '#1f1e22';
      h('div', 'pj-copa', cabIn, `left:6px;top:-32px;width:28px;height:42px;border-radius:5px 5px 2px 2px;background:${base};box-shadow:inset -5px 0 0 ${shade(base, .6)}`);
      h('div', 'pj-cinta', cabIn, `left:6px;top:2px;width:28px;height:6px;background:${shade(base, 1.25)}`);
      h('div', 'pj-ala', cabIn, `left:-5px;top:7px;width:50px;height:7px;background:${base}`);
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
      // las cejas giran en espejo: en 'preocupacion' sube la punta interior (hasta 04 bajaba y la cara se veía brava)
      if (ce.I) tl.to(ce.I, { rotation: g.ceja[0], y: g.ceja[1], duration: d, ease: 'power2.out' }, t);
      if (ce.D) tl.to(ce.D, { rotation: p.vista === 'perfil' ? g.ceja[0] : -g.ceja[0], y: g.ceja[1], duration: d, ease: 'power2.out' }, t);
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
    // arrodillado (perfil): muslos casi verticales, canillas hacia atrás en el piso; el cuerpo baja
    arrodillar(tl, p, inclinar = 0) {
      tl.set([p.shins.I, p.shins.D], { rotation: 86 }, 0);
      tl.set([p.piernas.I, p.piernas.D], { rotation: -6 }, 0);
      tl.set(p.mov, { y: 76 }, 0);
      tl.set(p.pj.querySelector('.pj-sombra'), { y: -63, x: -30, scaleX: 1.5 }, 0); // la sombra queda bajo las rodillas
      if (inclinar) tl.set(p.pj, { rotation: inclinar, transformOrigin: '50% 45%' }, 0);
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

  // ================= 02-arepa: animales, plantas, vivienda, cocina y arepas (SVG en texto) =================
  // Caballo (o mula) de perfil mirando a la derecha. Clases para animar: cb-cab (cabeza, gira en 530 92),
  // cb-pupila, cb-ceja, cb-oreja, cb-cola (gira en 124 238), cb-pataD (pata delantera de adelante, gira en 470 335),
  // cb-cuerpo (respira). viewBox 640×560, cascos en y=550.
  function caballo(o) {
    o = Object.assign({ color: '#9b5a2e', oscuro: '#2b1a12', mula: false, silla: true, carga: false, manta: '#a8382b' }, o);
    const c = o.color, k = o.oscuro, cl = shade(c, .78), mu = o.mula;
    const oreja = mu ? 'M518 66 L492 -4 L532 54 Z M538 58 L536 -10 L556 54 Z' : 'M520 64 L512 24 L533 54 Z M538 58 L541 18 L553 54 Z';
    const pata = (x, dx, col, cls) => `<g class="${cls || ''}"><path d="M${x} 330 L${x + 12 + dx} 470 L${x + 6 + dx} 536 L${x + 28 + dx} 536 L${x + 34 + dx} 470 L${x + 32} 330 Z" fill="${col}"/>
      <path d="M${x + 8 + dx} 490 L${x + 6 + dx} 536 L${x + 28 + dx} 536 L${x + 31 + dx} 490 Z" fill="${mu ? shade(col, .8) : k}"/><rect x="${x + 2 + dx}" y="532" width="32" height="16" rx="4" fill="#1d1612"/></g>`;
    const trasera = (x, col) => `<path d="M${x} 300 C${x - 18} 370 ${x + 8} 420 ${x + 2} 452 L${x - 4} 536 L${x + 18} 536 L${x + 28} 452 C${x + 34} 410 ${x + 40} 360 ${x + 38} 300 Z" fill="${col}"/>
      <path d="M${x - 2} 488 L${x - 4} 536 L${x + 18} 536 L${x + 22} 488 Z" fill="${mu ? shade(col, .8) : k}"/><rect x="${x - 8}" y="532" width="32" height="16" rx="4" fill="#1d1612"/>`;
    return `<svg width="640" height="560" viewBox="0 0 640 560" style="overflow:visible">
      <ellipse cx="320" cy="548" rx="250" ry="14" fill="rgba(0,0,0,.18)"/>
      ${pata(438, 4, cl, 'cb-pata1')}<g class="cb-pata2">${trasera(214, cl)}</g>
      <g class="cb-cola"><path d="M124 232 C${mu ? '104 270 100 330 108 380 C118 392 128 392 132 380 C128 330 130 280 142 250' : '78 262 72 352 92 440 C104 452 118 430 120 410 C116 340 124 290 146 252'} Z" fill="${mu ? c : k}"/>${mu ? `<path d="M104 372 C100 400 112 420 122 412 C134 404 134 384 130 372 Z" fill="${k}"/>` : ''}</g>
      <g class="cb-cuerpo">
        <path d="M150 210 C200 182 300 196 400 200 C452 196 505 205 518 252 C528 300 502 346 460 352 L200 352 C150 352 112 322 116 270 C118 240 130 220 150 210 Z" fill="${c}"/>
        <path d="M170 330 C240 356 400 360 470 338 C470 352 460 356 440 358 L210 358 C190 356 176 346 170 330 Z" fill="${cl}"/>
        <path d="M430 215 C455 160 485 110 515 80 L560 96 C555 150 536 210 516 266 Z" fill="${c}"/>
        <path d="${mu ? 'M512 72 C484 112 458 160 436 212 L446 214 C468 164 494 118 522 84 Z' : 'M506 66 C476 110 450 160 428 216 L452 226 C474 168 498 118 528 82 Z'}" fill="${k}"/>
        ${o.silla && !o.carga ? `<path d="M250 200 L386 198 L396 272 L242 274 Z" fill="${o.manta}"/><path d="M250 262 L392 260 L396 272 L242 274 Z" fill="${shade(o.manta, .7)}"/>
          <path d="M262 190 C300 206 342 206 374 186 L382 222 C342 238 300 238 258 222 Z" fill="#4a2c1a"/><path d="M262 190 C270 180 282 182 290 196 Z" fill="#4a2c1a"/>
          <line x1="322" y1="232" x2="318" y2="318" stroke="#3a2416" stroke-width="5"/><path d="M304 318 h28 v10 h-28z" fill="#6b6258"/>` : ''}
        ${o.carga ? `<path d="M236 196 L392 194 L402 262 L228 266 Z" fill="#8a6a44"/>
          <path d="M214 176 C214 150 250 140 300 144 C360 140 410 150 412 178 C414 236 406 286 392 292 C330 300 280 300 226 292 C214 280 212 230 214 176 Z" fill="#c8a76a"/>
          <path d="M230 186 C270 176 360 176 398 188 M226 236 C280 228 352 228 404 238" stroke="#7a5a32" stroke-width="5" fill="none"/>
          <path d="M300 144 L300 296 M262 150 L258 294 M340 148 L344 296" stroke="#a88a52" stroke-width="2" opacity=".6"/>
          <path d="M250 136 C270 112 340 110 364 136 C350 150 268 152 250 136 Z" fill="#7a8a5a"/>` : ''}
      </g>
      ${pata(468, 0, c, 'cb-pataD')}<g class="cb-pata4">${trasera(246, c)}</g>
      <g class="cb-cab">
        <path d="M504 70 C520 48 556 48 572 64 L626 160 C634 180 620 194 600 192 L584 190 C558 162 528 122 504 96 Z" fill="${c}"/>
        <path d="M596 150 C612 154 626 162 628 172 C632 186 620 194 602 192 L584 190 C590 176 592 162 596 150 Z" fill="${mu ? '#d8cbb4' : shade(c, .85)}"/>
        <ellipse cx="612" cy="174" rx="5" ry="4" fill="#2a1a12"/>
        <path d="M592 186 Q604 182 614 188" stroke="#2a1a12" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <ellipse class="cb-boca" cx="602" cy="188" rx="8" ry="0" fill="#4a1e1a"/>
        <g class="cb-oreja"><path d="${oreja}" fill="${shade(c, .85)}"/></g>
        ${mu ? '' : `<path d="M524 56 C540 50 552 62 548 80 C540 72 530 66 520 68 Z" fill="${k}"/>`}
        ${o.silla || o.carga ? `<path d="M520 104 L600 176 M560 70 L520 112" stroke="#3a2416" stroke-width="4" fill="none"/>` : ''}
        <ellipse cx="548" cy="96" rx="12" ry="13" fill="#fbf7ee"/>
        <circle class="cb-pupila" cx="551" cy="97" r="6.5" fill="#1d1612"/><circle cx="553" cy="94" r="2" fill="#fff"/>
        <path class="cb-ceja" d="M534 80 Q548 72 562 80" stroke="${k}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      </g>
    </svg>`;
  }
  // Morrión (casco español del siglo XVI) para jinetes lejanos: silueta de jinete con lanza o arcabuz
  function jinete(o) {
    o = Object.assign({ color: '#5b4a3c', metal: '#9a9a92' }, o);
    const c = o.color;
    return `<svg width="160" height="170" viewBox="0 0 160 170" style="overflow:visible">
      <path d="M30 90 C40 76 100 76 118 84 L138 56 L150 62 L134 100 C128 112 116 116 106 114 L100 166 L92 166 L90 118 L56 118 L50 166 L42 166 L40 116 C30 112 26 100 30 90 Z" fill="${c}"/>
      <path d="M28 92 C18 100 14 120 18 136 C24 120 26 104 34 96Z" fill="${c}"/>
      <path d="M66 82 L62 48 L84 46 L86 82 Z" fill="${shade(c, .85)}"/>
      <path d="M58 46 C62 30 86 28 92 44 Z" fill="${o.metal}"/><path d="M54 46 L96 44 L94 48 L56 50 Z" fill="${o.metal}"/><path d="M74 30 C70 22 80 20 78 30" stroke="${o.metal}" stroke-width="3" fill="none"/>
      <line x1="88" y1="60" x2="140" y2="30" stroke="#3b3028" stroke-width="3"/>
    </svg>`;
  }
  function curi(o) {
    o = Object.assign({ color: '#8a5a32' }, o);
    return `<svg width="90" height="56" viewBox="0 0 90 56" style="overflow:visible">
      <ellipse cx="44" cy="52" rx="34" ry="4" fill="rgba(0,0,0,.18)"/>
      <path d="M8 40 C6 20 26 10 48 12 C70 12 84 24 84 38 C84 48 76 52 62 52 L20 52 C12 52 8 48 8 40 Z" fill="${o.color}"/>
      <path d="M30 14 C40 10 56 10 62 20 C50 22 40 22 30 14Z" fill="#f2e6d0"/>
      <circle cx="72" cy="30" r="3.4" fill="#1d1612"/><circle cx="73" cy="29" r="1" fill="#fff"/>
      <path d="M62 16 C64 8 72 8 72 16 Z" fill="${shade(o.color, .7)}"/><ellipse cx="84" cy="38" rx="3" ry="2.4" fill="#5a3420"/>
      <rect x="22" y="48" width="8" height="6" rx="3" fill="#5a3420"/><rect x="62" y="48" width="8" height="6" rx="3" fill="#5a3420"/>
    </svg>`;
  }
  // Garza blanca de pie (mira a la derecha)
  function garza(o) {
    o = Object.assign({ color: '#f7f5ee' }, o);
    return `<svg width="90" height="160" viewBox="0 0 90 160" style="overflow:visible">
      <line x1="40" y1="100" x2="38" y2="158" stroke="#2b2620" stroke-width="3"/><line x1="48" y1="100" x2="52" y2="158" stroke="#2b2620" stroke-width="3"/>
      <path d="M18 84 C20 64 44 58 62 70 C66 86 58 104 40 106 C28 106 16 98 18 84 Z" fill="${o.color}"/>
      <path d="M18 84 C8 96 4 108 2 116 C14 108 22 102 28 98Z" fill="${shade(o.color, .9)}"/>
      <path class="gz-cuello" d="M56 72 C66 54 52 40 58 22 C60 14 70 10 74 16" stroke="${o.color}" stroke-width="9" fill="none" stroke-linecap="round"/>
      <path d="M74 12 L94 18 L74 20 Z" fill="#e2b33a"/><circle cx="70" cy="15" r="1.8" fill="#1d1612"/>
    </svg>`;
  }
  // Babilla asomada en el agua: hocico, ojos y lomo
  function babilla(o) {
    o = Object.assign({ color: '#556b3a' }, o);
    return `<svg width="200" height="40" viewBox="0 0 200 40" style="overflow:visible">
      <path d="M0 30 C30 22 60 20 92 24 L150 24 C170 22 188 26 198 32 C170 36 120 36 0 34 Z" fill="${o.color}"/>
      <g fill="${shade(o.color, .8)}">${[14, 30, 46, 62, 78].map((x) => `<path d="M${x} 26 l6 -6 l6 6z"/>`).join('')}</g>
      <ellipse cx="128" cy="20" rx="9" ry="7" fill="${o.color}"/><ellipse cx="148" cy="20" rx="9" ry="7" fill="${o.color}"/>
      <circle cx="130" cy="18" r="3" fill="#e8d36a"/><circle cx="150" cy="18" r="3" fill="#e8d36a"/>
      <rect x="129.3" y="15.5" width="1.4" height="5" fill="#111"/><rect x="149.3" y="15.5" width="1.4" height="5" fill="#111"/>
      <path d="M0 34 Q100 40 200 34" stroke="rgba(255,255,255,.5)" stroke-width="2" fill="none"/>
    </svg>`;
  }
  // Cardón (cactus columnar de zona seca) con brazos
  function cardon(o) {
    o = Object.assign({ h: 320, color: '#6f8a5a', seed: 2 }, o);
    const H = o.h, c = o.color, r = rng(o.seed), cs = shade(c, .78);
    const col = (x, y0, y1, w) => `<path d="M${x - w / 2} ${y1} L${x - w / 2} ${y0 + w / 2} Q${x - w / 2} ${y0} ${x} ${y0} Q${x + w / 2} ${y0} ${x + w / 2} ${y0 + w / 2} L${x + w / 2} ${y1} Z" fill="${c}"/>
      <path d="M${x - 3} ${y0 + 8} L${x - 3} ${y1}" stroke="${cs}" stroke-width="3"/><path d="M${x + w / 2 - 6} ${y0 + 10} L${x + w / 2 - 6} ${y1}" stroke="${cs}" stroke-width="5"/>`;
    const ay1 = H * (0.35 + r() * 0.15), ay2 = H * (0.45 + r() * 0.15);
    return `<svg width="160" height="${H}" viewBox="0 0 160 ${H}" style="overflow:visible">
      ${col(80, 0, H, 34)}
      <path d="M64 ${H * 0.72} L36 ${H * 0.72} L36 ${ay2 + 20}" stroke="${c}" stroke-width="26" fill="none" stroke-linejoin="round"/>${col(36, ay2, H * 0.72, 26)}
      <path d="M96 ${H * 0.62} L126 ${H * 0.62} L126 ${ay1 + 20}" stroke="${c}" stroke-width="24" fill="none" stroke-linejoin="round"/>${col(126, ay1, H * 0.62, 24)}
    </svg>`;
  }
  // Tuna (nopal de pencas)
  function tuna(o) {
    o = Object.assign({ color: '#7a9a5a' }, o);
    const c = o.color, d = shade(c, .82);
    return `<svg width="140" height="130" viewBox="0 0 140 130" style="overflow:visible">
      <ellipse cx="70" cy="96" rx="26" ry="34" fill="${c}"/><ellipse cx="40" cy="66" rx="20" ry="28" fill="${d}" transform="rotate(-28 40 66)"/>
      <ellipse cx="98" cy="58" rx="20" ry="28" fill="${c}" transform="rotate(24 98 58)"/><ellipse cx="74" cy="44" rx="15" ry="20" fill="${d}"/>
      <circle cx="106" cy="30" r="6" fill="#c8455a"/><circle cx="66" cy="24" r="5" fill="#d9a23d"/>
    </svg>`;
  }
  // Bohío muisca: pared circular de bahareque y techo cónico alto de paja
  function bohio(o) {
    o = Object.assign({ w: 260, pared: '#b89a72', paja: '#c9a35a' }, o);
    const w = o.w, pw = o.pared, pa = o.paja;
    const varas = Array.from({ length: 9 }, (_, i) => `<line x1="${w * 0.12 + i * w * 0.095}" y1="${w * 0.72}" x2="${w * 0.12 + i * w * 0.095}" y2="${w * 1.02}" stroke="${shade(pw, .82)}" stroke-width="3" opacity=".6"/>`).join('');
    const paja = Array.from({ length: 14 }, (_, i) => `<line x1="${w / 2}" y1="${w * 0.06}" x2="${w * 0.02 + i * w * 0.074}" y2="${w * 0.74}" stroke="${shade(pa, .78)}" stroke-width="3" opacity=".55"/>`).join('');
    return `<svg width="${w}" height="${w * 1.05}" viewBox="0 0 ${w} ${w * 1.05}" style="overflow:visible">
      <path d="M${w * 0.1} ${w * 0.66} L${w * 0.9} ${w * 0.66} L${w * 0.92} ${w * 1.02} Q${w / 2} ${w * 1.08} ${w * 0.08} ${w * 1.02} Z" fill="${pw}"/>${varas}
      <path d="M${w * 0.42} ${w * 1.04} L${w * 0.42} ${w * 0.84} Q${w / 2} ${w * 0.78} ${w * 0.58} ${w * 0.84} L${w * 0.58} ${w * 1.04} Z" fill="#3a2a1e"/>
      <path d="M${w / 2} 0 L${w * 1.0} ${w * 0.72} Q${w / 2} ${w * 0.8} 0 ${w * 0.72} Z" fill="${pa}"/>${paja}
      <path d="M0 ${w * 0.72} Q${w / 2} ${w * 0.8} ${w} ${w * 0.72} L${w * 0.98} ${w * 0.76} Q${w / 2} ${w * 0.84} ${w * 0.02} ${w * 0.76} Z" fill="${shade(pa, .7)}"/>
      <path d="M${w / 2 - 6} 0 L${w / 2} -${w * 0.08} L${w / 2 + 6} 0 Z" fill="${shade(pa, .7)}"/>
    </svg>`;
  }
  // Casa de palma y caña de tierra caliente (Sinú): paredes de caña, techo de palma a dos aguas
  function choza(o) {
    o = Object.assign({ w: 280, cana: '#c9b07a', palma: '#9a8248' }, o);
    const w = o.w, H = w * 0.42, R = w * 0.5;
    const canas = Array.from({ length: Math.floor(w / 10) }, (_, i) => `<line x1="${w * 0.08 + i * 10}" y1="${R}" x2="${w * 0.08 + i * 10}" y2="${R + H}" stroke="${shade(o.cana, .8)}" stroke-width="2"/>`).join('');
    const hojas = Array.from({ length: 16 }, (_, i) => `<path d="M${-w * 0.08 + i * w * 0.075} ${R + 4} l${w * 0.03} -${R * 0.75}" stroke="${shade(o.palma, .75)}" stroke-width="3" opacity=".6"/>`).join('');
    return `<svg width="${w}" height="${R + H}" viewBox="0 0 ${w} ${R + H}" style="overflow:visible">
      <rect x="${w * 0.08}" y="${R - 4}" width="${w * 0.84}" height="${H + 4}" fill="${o.cana}"/>${canas}
      <rect x="${w * 0.44}" y="${R + H * 0.3}" width="${w * 0.14}" height="${H * 0.7}" fill="#3a2a1e"/>
      <path d="M${-w * 0.1} ${R + 6} L${w * 0.18} ${R * 0.12} L${w * 0.82} ${R * 0.12} L${w * 1.1} ${R + 6} Z" fill="${o.palma}"/>${hojas}
      <path d="M${-w * 0.1} ${R + 6} L${w * 1.1} ${R + 6} L${w * 1.08} ${R + 16} L${-w * 0.08} ${R + 16} Z" fill="${shade(o.palma, .7)}"/>
      <line x1="${w * 0.18}" y1="${R * 0.12}" x2="${w * 0.82}" y2="${R * 0.12}" stroke="${shade(o.palma, .6)}" stroke-width="6"/>
    </svg>`;
  }
  // Budare de barro sobre tres piedras (tulpa) con leña y llamas. Clases: bd-llama (titilan), bd-disco
  function budare(o) {
    o = Object.assign({ w: 240, barro: '#b8623a', fuego: true }, o);
    const w = o.w, b = o.barro;
    return `<svg width="${w}" height="${w * 0.62}" viewBox="0 0 240 150" preserveAspectRatio="none" style="overflow:visible">
      <ellipse cx="120" cy="142" rx="118" ry="9" fill="rgba(0,0,0,.2)"/>
      ${o.fuego ? `<g class="bd-llama"><path d="M84 132 C80 110 96 104 100 88 C108 106 120 98 116 80 C132 96 140 112 134 132 Z" fill="#f29a2e"/><path d="M98 132 C96 118 106 114 110 104 C116 116 124 116 122 132 Z" fill="#ffd24a"/></g>
      <path d="M50 138 L190 126 L192 134 L52 146 Z" fill="#5a3a22"/><path d="M60 128 L180 140 L178 147 L58 136 Z" fill="#6b4529"/>` : ''}
      <path d="M8 146 C4 116 26 108 44 112 C56 116 58 136 52 146 Z" fill="#8a8478"/><path d="M190 146 C184 118 204 108 222 114 C238 120 236 138 232 146 Z" fill="#7a746a"/>
      <path d="M100 100 C96 86 110 80 122 82 C136 84 140 96 136 104 Z" fill="#6d675d"/>
      <g class="bd-disco"><ellipse cx="120" cy="86" rx="116" ry="26" fill="${shade(b, .55)}"/><ellipse cx="120" cy="80" rx="116" ry="26" fill="${b}"/>
      <ellipse cx="120" cy="80" rx="104" ry="21" fill="${shade(b, 1.12)}"/><ellipse cx="120" cy="80" rx="104" ry="21" fill="none" stroke="${shade(b, .8)}" stroke-width="2"/></g>
    </svg>`;
  }
  // Piedra de moler sin patas (losa cóncava gris); la mano (rodillo) va aparte: manoMoler()
  function metate(o) {
    o = Object.assign({ w: 220, color: '#8e8a82' }, o);
    const c = o.color;
    return `<svg width="220" height="70" viewBox="0 0 220 70" style="overflow:visible">
      <ellipse cx="110" cy="64" rx="110" ry="7" fill="rgba(0,0,0,.2)"/>
      <path d="M4 26 Q110 50 216 22 L212 58 Q110 70 8 58 Z" fill="${shade(c, .8)}"/>
      <path d="M4 26 Q110 50 216 22 Q206 14 196 16 Q110 34 16 18 Q8 18 4 26 Z" fill="${c}"/>
      <path d="M30 26 Q110 40 190 22" stroke="${shade(c, 1.2)}" stroke-width="3" fill="none" opacity=".6"/>
      <ellipse cx="160" cy="27" rx="26" ry="5" fill="#efd58a"/><ellipse cx="150" cy="25" rx="14" ry="3" fill="#f6e3a6"/>
    </svg>`;
  }
  function manoMoler(o) {
    o = Object.assign({ color: '#7d786f' }, o);
    return `<svg width="120" height="30" viewBox="0 0 120 30" style="overflow:visible"><rect x="2" y="4" width="116" height="22" rx="11" fill="${o.color}"/><rect x="8" y="6" width="104" height="6" rx="3" fill="${shade(o.color, 1.2)}" opacity=".7"/></svg>`;
  }
  // Mata de maíz criollo con mazorcas (colores: blanco, amarillo, rojo, morado, pintado)
  const MAZ = { blanco: ['#f4ecd4', '#ddd0aa'], amarillo: ['#f1c33c', '#d99f22'], rojo: ['#b8342c', '#8a2420'], morado: ['#5a2b5e', '#3e1c42'], pintado: ['#f1c33c', '#8a2420'] };
  function mazorca(color, w = 26) {
    const [a, b] = MAZ[color] || MAZ.amarillo; const rows = [];
    for (let y = 8; y < 74; y += 8) for (let x = 5; x < 22; x += 7) rows.push(`<ellipse cx="${x + (y % 16 ? 3 : 0)}" cy="${y}" rx="3.4" ry="3.6" fill="${(x + y) % 3 ? a : b}"/>`);
    return `<svg width="${w}" height="${w * 3.2}" viewBox="0 0 26 84" style="overflow:visible"><path d="M13 0 C24 4 26 40 22 70 C20 80 6 80 4 70 C0 40 2 4 13 0 Z" fill="${b}"/>${rows.join('')}
      <path d="M4 50 C-4 66 4 84 13 84 C6 72 6 60 10 50 Z M22 50 C30 66 22 84 13 84 C20 72 20 60 16 50 Z" fill="#c9c08a"/></svg>`;
  }
  function maiz(o) {
    o = Object.assign({ h: 300, seed: 1, hoja: '#5f8a3a', mazorcas: ['amarillo'] }, o);
    const H = o.h, r = rng(o.seed), hs = [];
    for (let i = 0; i < 7; i++) {
      const y = H * (0.25 + i * 0.1), s = i % 2 ? 1 : -1, L = 60 + r() * 50;
      hs.push(`<path d="M50 ${y} Q${50 + s * L * 0.6} ${y - 30} ${50 + s * L} ${y + 10 + r() * 20}" stroke="${i % 3 ? o.hoja : shade(o.hoja, .82)}" stroke-width="8" fill="none" stroke-linecap="round"/>`);
    }
    const mz = o.mazorcas.map((c, i) => { const [a, b] = MAZ[c] || MAZ.amarillo; const y = H * (0.48 + i * 0.13), s = i % 2 ? 1 : -1;
      return `<g transform="translate(${50 + s * 6} ${y}) rotate(${s * 22})"><path d="M-7 0 C-9 -18 -4 -34 0 -38 C4 -34 9 -18 7 0 Z" fill="${a}" stroke="${b}" stroke-width="2"/><path d="M-8 0 C-12 -14 -8 -30 0 -40 C-4 -22 -2 -10 4 2 Z" fill="#9ab060"/><path d="M0 -38 q-2 -10 4 -16" stroke="#b5523a" stroke-width="2" fill="none"/></g>`; }).join('');
    return `<svg width="100" height="${H}" viewBox="0 0 100 ${H}" style="overflow:visible">
      <path d="M47 ${H} L49 10 L53 10 L55 ${H} Z" fill="${shade(o.hoja, .88)}"/>${hs.join('')}${mz}
      <path d="M51 12 l-14 -12 M51 12 l0 -16 M51 12 l14 -12 M51 12 l-8 -16 M51 12 l8 -16" stroke="#d9b65a" stroke-width="3" stroke-linecap="round"/>
    </svg>`;
  }
  // Arepas: 'paisa' (blanca, delgada, parrilla, mantequilla) | 'boyacense' (gruesa, amarillo pálido; abierta: cuajada)
  // | 'santandereana' (amarilla, delgada, chicharrón) | 'huevo' (dorada y frita; mordida: yema) | 'oro' (genérica dorada)
  // | 'casabe' (torta de yuca). Vista de 3/4, ancho w px.
  function arepa(tipo, w = 120, o = {}) {
    const T = { paisa: ['#f5f0e1', '#e2d6b8', 10], boyacense: ['#f2d58a', '#d9a948', 26], santandereana: ['#efc04a', '#d39a2c', 10], huevo: ['#dca04a', '#a8661e', 18], oro: ['#f1c45a', '#c98d2a', 16], casabe: ['#f3ead2', '#d9c9a0', 6] }[tipo] || ['#f1c45a', '#c98d2a', 16];
    const [a, b, gr] = T, r = rng(o.seed || 5), ry = 34;
    const manchas = Array.from({ length: 9 }, () => `<ellipse cx="${30 + r() * 140}" cy="${78 - ry * 0.6 + r() * ry * 1.1}" rx="${5 + r() * 9}" ry="${3 + r() * 4}" fill="${b}" opacity="${0.25 + r() * 0.35}"/>`).join('');
    let extra = '';
    if (tipo === 'paisa') extra = [0, 1, 2, 3].map((i) => `<path d="M${40 + i * 34} ${58} l26 34" stroke="#7a4a22" stroke-width="5" stroke-linecap="round" opacity=".55"/>`).join('') + (o.mantequilla !== false ? `<g class="ar-mant"><path d="M84 62 h30 l6 8 v14 h-36 z" fill="#f7dc6f"/><path d="M84 62 h30 l6 8 h-36z" fill="#fbe99a"/><path d="M80 84 Q100 94 124 82" stroke="#f5d050" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/></g>` : '');
    if (tipo === 'santandereana') extra = Array.from({ length: 11 }, () => { const x = 40 + r() * 120, y = 60 + r() * 34; return `<path d="M${x} ${y} l${7 + r() * 5} -3 l3 ${6 + r() * 4} l-9 3z" fill="${r() < 0.5 ? '#9a4a1e' : '#c46a2a'}"/>`; }).join('');
    if (tipo === 'huevo') extra = Array.from({ length: 14 }, () => `<circle cx="${36 + r() * 128}" cy="${60 + r() * 36}" r="${1.5 + r() * 2.5}" fill="#f0c070" opacity=".7"/>`).join('') + (o.mordida ? `<path d="M150 50 C140 70 152 92 176 98 L200 78 L200 40 Z" fill="#000" class="ar-hueco"/>` : '');
    if (tipo === 'boyacense' && o.abierta) extra = `<ellipse cx="100" cy="74" rx="76" ry="22" fill="#fbf4e2"/><ellipse cx="100" cy="74" rx="66" ry="17" fill="#fffaf0"/>${Array.from({ length: 8 }, () => `<ellipse cx="${50 + r() * 100}" cy="${66 + r() * 16}" rx="${6 + r() * 6}" ry="${3 + r() * 3}" fill="#f4ecd6"/>`).join('')}`;
    if (tipo === 'casabe') extra = Array.from({ length: 30 }, () => `<circle cx="${30 + r() * 140}" cy="${56 + r() * 44}" r="1.4" fill="#c9b689" opacity=".7"/>`).join('');
    const mid = `<ellipse cx="100" cy="${78}" rx="96" ry="${ry}" fill="${a}"/>`;
    // la arepa de huevo mordida: se recorta el pedazo y se ve la yema
    const cuerpo = `<ellipse cx="100" cy="${78 + gr * 0.5}" rx="96" ry="${ry}" fill="${b}"/>${mid}${manchas}${extra}`;
    if (tipo === 'huevo' && o.mordida) {
      const id = 'arm' + (o.seed || 5) + Math.round(w);
      return `<svg width="${w}" height="${w * 0.66}" viewBox="0 0 200 132" style="overflow:visible"><defs><mask id="${id}"><rect x="-10" y="0" width="220" height="140" fill="#fff"/><path d="M148 34 C134 52 136 88 156 104 C150 90 164 80 172 92 C170 76 186 72 196 82 L206 30 Z" fill="#000"/></mask></defs>
        <g mask="url(#${id})"><ellipse cx="100" cy="${78 + gr * 0.5}" rx="96" ry="${ry}" fill="${b}"/>${mid}${manchas}</g>
        <path d="M150 52 C140 66 142 88 158 100 C166 92 176 92 184 98 C186 86 190 78 196 76" stroke="#f3e2b0" stroke-width="7" fill="none" stroke-linecap="round"/>
        <ellipse class="ar-yema" cx="170" cy="84" rx="14" ry="10" fill="#f6a81e"/><ellipse cx="166" cy="81" rx="4" ry="2.5" fill="#ffd36a"/></svg>`;
    }
    return `<svg width="${w}" height="${w * 0.66}" viewBox="0 0 200 132" style="overflow:visible">${cuerpo}</svg>`;
  }
  // Banderas (ondean con la clase bn-tela): 'col' (amarillo 1/2, azul 1/4, rojo 1/4) | 'ven' (franjas iguales y arco de 8 estrellas)
  function bandera(pais, w = 160) {
    const H = w * 0.66;
    const est = (cx, cy, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1); } return `<path d="${d}Z" fill="#fff"/>`; };
    const tela = pais === 'col'
      ? `<rect width="${w}" height="${H / 2}" fill="#fcd116"/><rect y="${H / 2}" width="${w}" height="${H / 4}" fill="#003893"/><rect y="${H * 0.75}" width="${w}" height="${H / 4}" fill="#ce1126"/>`
      : `<rect width="${w}" height="${H / 3}" fill="#ffcc00"/><rect y="${H / 3}" width="${w}" height="${H / 3}" fill="#00247d"/><rect y="${H * 2 / 3}" width="${w}" height="${H / 3}" fill="#cf142b"/>${Array.from({ length: 8 }, (_, i) => { const a = Math.PI * (1.12 + i * 0.109); return est(w / 2 + Math.cos(a) * H * 0.26, H * 0.62 + Math.sin(a) * H * 0.26, H * 0.035); }).join('')}`;
    return `<svg width="${w + 12}" height="${H * 2.6}" viewBox="-12 0 ${w + 12} ${H * 2.6}" style="overflow:visible">
      <rect x="-10" y="0" width="8" height="${H * 2.6}" rx="3" fill="#6b4a2e"/><circle cx="-6" cy="0" r="7" fill="#c9a24a"/>
      <g class="bn-tela">${tela}</g></svg>`;
  }
  // Nube de humo blanco (disparo lejano, "puf")
  function humo(w = 120) {
    return `<svg width="${w}" height="${w * 0.6}" viewBox="0 0 120 72" style="overflow:visible"><g fill="#f4f1ea"><circle cx="34" cy="44" r="24"/><circle cx="62" cy="32" r="28"/><circle cx="90" cy="44" r="22"/><circle cx="60" cy="52" r="20"/></g></svg>`;
  }
  // Marcador de partido (dos equipos) para los "versus" con humor. Devuelve { el, a, b } (spans del puntaje).
  // o: { x, y, a:{sigla, bandera:'col'|'ven'|css, pts}, b:{...} }. Puntos como texto ('0', '½', '1').
  function marcador(parent, o) {
    const fondo = { col: 'linear-gradient(#fcd116 0 50%,#003893 50% 75%,#ce1126 75%)', ven: 'linear-gradient(#ffcc00 0 33.3%,#00247d 33.3% 66.6%,#cf142b 66.6%)' };
    const el = h('div', '', parent, `position:absolute;left:${o.x}px;top:${o.y}px;width:620px;height:128px;border-radius:24px;background:#1f1a2e;box-shadow:0 10px 30px rgba(0,0,0,.35),inset 0 -6px 0 rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center;gap:0;font-family:Oswald,sans-serif;font-weight:700;color:#fff6dc;z-index:60`);
    const lado = (t) => {
      const w = h('div', '', el, 'display:flex;align-items:center;gap:16px;width:270px;justify-content:center');
      // ícono de bandera en SVG: la de Venezuela lleva su arco de 8 estrellas, visible a este tamaño
      const ic = h('div', '', w, 'width:72px;height:48px;border-radius:5px;overflow:hidden;box-shadow:0 0 0 3px rgba(255,255,255,.9)');
      if (t.bandera === 'col') ic.innerHTML = '<svg width="72" height="48" viewBox="0 0 72 48"><rect width="72" height="24" fill="#fcd116"/><rect y="24" width="72" height="12" fill="#003893"/><rect y="36" width="72" height="12" fill="#ce1126"/></svg>';
      else if (t.bandera === 'ven') ic.innerHTML = `<svg width="72" height="48" viewBox="0 0 72 48"><rect width="72" height="16" fill="#ffcc00"/><rect y="16" width="72" height="16" fill="#00247d"/><rect y="32" width="72" height="16" fill="#cf142b"/>${Array.from({ length: 8 }, (_, i) => { const a = Math.PI * (1.08 + i * 0.12); return `<circle cx="${(36 + Math.cos(a) * 13).toFixed(1)}" cy="${(31 + Math.sin(a) * 13).toFixed(1)}" r="1.9" fill="#fff"/>`; }).join('')}</svg>`;
      else ic.style.background = fondo[t.bandera] || t.bandera;
      h('div', '', w, 'font-size:52px;letter-spacing:.04em').textContent = t.sigla;
      const p = h('div', '', w, 'font-size:74px;min-width:56px;text-align:center;color:#ffc94a;line-height:1'); p.textContent = t.pts;
      return { w, p };
    };
    const a = lado(o.a); h('div', '', el, 'font-size:56px;opacity:.6;width:40px;text-align:center').textContent = '–'; const b = lado(o.b);
    return { el, a: a.p, b: b.p, ladoA: a.w, ladoB: b.w };
  }

  // ================= 03-hombre-caiman: caimán aguja, Hombre Caimán, ribera y río =================
  // Caimán aguja (Crocodylus acutus) de perfil mirando a la derecha. viewBox 900×260, patas en y=250.
  // Rasgos reales: hocico largo y fino, joroba delante de los ojos, 4.º diente de abajo por fuera,
  // bandas oscuras en lomo y cola, panza blanco-amarillenta, iris verde plateado, cola con cresta doble.
  // Clases: cm-cola (gira en 390 170), cm-cab (cabeza, gira en 650 160), cm-mand (mandíbula, gira en 700 184),
  // cm-ojo (párpado: scaleY), cm-pata1..4 (1-2 traseras, 3-4 delanteras; 2 y 4 las de adelante), cm-cuerpo.
  // o: { color, banda, panza, abierta: grados de boca abierta (pose fija), ojosBrillan (de noche) }
  let cmN = 0;
  function cuerpoCaiman(o, id) {
    const c = o.color, k = o.banda, pz = o.panza, cl = shade(c, .8);
    const yTop = (x) => 120 + Math.pow(Math.max(0, 1 - x / 392), 1.25) * 82;
    let crestas = '';
    for (let x = 380; x > 30; x -= 22) {
      const y = yTop(x), hgt = 10 + (x / 392) * 6;
      if (x > 170) crestas += `<path d="M${x - 9} ${y + 3} L${x - 2} ${y - hgt} L${x + 6} ${y + 3} Z" fill="${cl}"/><path d="M${x - 20} ${y + 5} L${x - 13} ${y - hgt + 3} L${x - 5} ${y + 5} Z" fill="${c}"/>`;
      else crestas += `<path d="M${x - 9} ${y + 3} L${x - 3} ${y - hgt} L${x + 5} ${y + 3} Z" fill="${c}"/>`;
    }
    let placas = '';
    [[410, 112], [446, 106], [482, 103], [518, 102], [554, 104], [590, 108], [622, 114]].forEach(([x, y], i) => {
      placas += `<ellipse cx="${x}" cy="${y}" rx="13" ry="7" fill="${i % 2 ? cl : shade(c, .9)}"/><ellipse cx="${x + 2}" cy="${y + 14}" rx="12" ry="6" fill="${shade(c, .86)}"/>`;
    });
    const bandas = [60, 120, 180, 240, 300, 360, 430, 500, 570].map((x) => `<path d="M${x} 80 L${x + 26} 80 L${x + 16} 196 L${x - 8} 196 Z" fill="${k}" opacity=".55"/>`).join('');
    const pata = (cls, x, col, back) => `<g class="${cls}"><path d="M${x - 22} 192 C${x - 30} 214 ${x - 30} 232 ${x - 26} 244 L${x - 4} 244 C${x} 232 ${x + 8} 214 ${x + 18} 196 Z" fill="${col}"/>
      <path d="M${x - 34} 250 C${x - 36} 242 ${x - 26} 238 ${x - 14} 240 L${x + 10} 242 C${x + 18} 244 ${x + 20} 250 ${x + 14} 252 Z" fill="${col}"/>
      <path d="M${x + 12} 247 l12 3 M${x + 6} 250 l13 4 M${x - 32} 249 l-8 3" stroke="${col}" stroke-width="5" stroke-linecap="round"/>${back ? '' : `<path d="M${x - 18} 206 C${x - 12} 214 ${x - 4} 214 ${x + 6} 208" stroke="${shade(col, .8)}" stroke-width="3" fill="none"/>`}</g>`;
    return {
      atras: `${pata('cm-pata1', 400, shade(cl, .85), true)}${pata('cm-pata3', 640, shade(cl, .85), true)}`,
      cola: `<g class="cm-cola"><path d="M392 118 C300 128 210 162 100 190 C56 198 24 201 2 203 C24 209 64 212 110 213 C210 215 300 224 396 226 Z" fill="${c}"/>
        <path d="M396 214 C300 214 210 207 110 206 C70 206 30 205 6 204 C40 210 90 212 140 213 C230 216 320 226 396 228 Z" fill="${pz}" opacity=".7"/>
        <clipPath id="${id}-ccl"><path d="M392 118 C300 128 210 162 100 190 C56 198 24 201 2 203 C24 209 64 212 110 213 C210 215 300 224 396 226 Z"/></clipPath>
        <g clip-path="url(#${id}-ccl)">${[40, 100, 160, 220, 280, 340].map((x) => `<path d="M${x} 100 L${x + 22} 100 L${x + 14} 230 L${x - 6} 230 Z" fill="${k}" opacity=".6"/>`).join('')}</g>${crestas}</g>`,
      cuerpo: `<g class="cm-cuerpo"><path d="M330 140 C372 100 560 92 650 116 C694 128 708 152 700 182 C690 214 642 230 560 230 L400 230 C352 228 326 204 330 140 Z" fill="${c}"/>
        <clipPath id="${id}-cbl"><path d="M330 140 C372 100 560 92 650 116 C694 128 708 152 700 182 C690 214 642 230 560 230 L400 230 C352 228 326 204 330 140 Z"/></clipPath>
        <g clip-path="url(#${id}-cbl)">${bandas}<path d="M320 206 C420 214 560 216 710 196 L710 240 L320 240 Z" fill="${pz}"/>
        ${[360, 392, 424, 456, 488, 520, 552, 584, 616, 648].map((x) => `<path d="M${x} 210 L${x} 232" stroke="${shade(pz, .85)}" stroke-width="2"/>`).join('')}</g>${placas}</g>`,
      adelante: `${pata('cm-pata2', 436, c)}${pata('cm-pata4', 668, c)}`,
    };
  }
  function caiman(o) {
    o = Object.assign({ color: '#6c7646', banda: '#323a22', panza: '#e8dfb2', abierta: 0, ojosBrillan: false }, o);
    const id = 'cm' + (++cmN), c = o.color, pz = o.panza, b = cuerpoCaiman(o, id);
    const dientes = (y, n, x0, x1, dir) => Array.from({ length: n }, (_, i) => { const x = x0 + (x1 - x0) * i / (n - 1); return `<path d="M${x - 3} ${y} L${x} ${y + dir * 7} L${x + 3} ${y} Z" fill="#f3efe0"/>`; }).join('');
    const a = o.abierta;
    const interior = a ? `<path d="M702 182 L886 180 L${700 + 184 * Math.cos(a * Math.PI / 180)} ${184 + 184 * Math.sin(a * Math.PI / 180)} Z" fill="#c9786a"/><path d="M702 184 L860 186 L${700 + 160 * Math.cos(a * Math.PI / 180)} ${184 + 160 * Math.sin(a * Math.PI / 180) - 6} Z" fill="#e0a48c"/>` : '';
    return `<svg width="900" height="260" viewBox="0 0 900 260" style="overflow:visible">
      <ellipse cx="460" cy="250" rx="380" ry="10" fill="rgba(0,0,0,.2)"/>
      ${b.atras}${b.cola}${b.cuerpo}${b.adelante}
      <g class="cm-cab">
        ${interior}
        <g class="cm-mand" ${a ? `transform="rotate(${a} 700 184)"` : ''}>
          <path d="M688 180 L884 180 C892 184 890 194 878 196 L724 204 C700 206 686 196 688 180 Z" fill="${shade(c, .92)}"/>
          <path d="M700 196 C760 200 830 196 880 192 C870 198 800 204 724 206 Z" fill="${pz}"/>
          ${dientes(181, 9, 724, 868, -1)}
          <path d="M846 182 L851 160 L857 182 Z" fill="#f6f2e2"/>
        </g>
        <path d="M640 116 C668 100 708 98 730 114 C748 122 760 124 772 126 C820 136 872 148 893 166 C900 174 894 182 882 183 L704 186 C676 186 652 176 646 156 Z" fill="${c}"/>
        <path d="M720 150 C780 156 850 164 892 172 C894 178 890 182 882 183 L704 186 C700 176 706 160 720 150 Z" fill="${shade(c, .88)}"/>
        ${dientes(183, 9, 730, 872, 1)}
        <ellipse cx="770" cy="124" rx="16" ry="6" fill="${shade(c, 1.12)}"/>
        <ellipse cx="882" cy="160" rx="9" ry="6" fill="${shade(c, .85)}"/><ellipse cx="884" cy="159" rx="3" ry="2" fill="#1d1a14"/>
        <path d="M696 150 C716 154 740 152 762 146" stroke="${shade(c, .7)}" stroke-width="3" fill="none" opacity=".6"/>
        <ellipse cx="712" cy="110" rx="20" ry="15" fill="${shade(c, 1.06)}"/>
        <g class="cm-ojo" style="transform-origin:714px 109px">
          <ellipse cx="714" cy="109" rx="11" ry="9" fill="${o.ojosBrillan ? '#f4e9a8' : '#b9c7a2'}"/>
          <ellipse cx="714" cy="109" rx="2.6" ry="8" fill="#141410"/><circle cx="717" cy="105" r="2.2" fill="#fff" opacity=".9"/>
        </g>
        <path d="M700 101 C708 95 722 95 730 101" stroke="${shade(c, .7)}" stroke-width="4" fill="none" stroke-linecap="round"/>
        ${o.ojosBrillan ? `<circle cx="714" cy="109" r="26" fill="#f4e9a8" opacity=".22"/>` : ''}
      </g>
    </svg>`;
  }
  // Hombre Caimán del canal (diseño propio, sin copiar estatuas): la cabeza de Saúl, con sombrero de paja y pañuelo,
  // sobre el cuerpo de caimán aguja de caiman(). viewBox 900×420 (y de -160 a 260), patas en y=250.
  // Clases: hc-cab (cabeza; gira en 716 40), hc-ojos (párpados: scaleY), hc-pupila, hc-cejaI/hc-cejaD,
  // hc-boca (attr d con UCC.BOCA_HC), hc-sombrero (gira en 716 -40), hc-pataD (pata delantera de adelante, gira en 676 196),
  // hc-sonrojo (opacity), más cm-cola, cm-pata1..3 del cuerpo.
  const BOCA_HC = { apenado: 'M-14 6 Q0 -2 14 6', sonrisa: 'M-15 0 Q0 13 15 0', neutral: 'M-12 3 Q0 5 12 3', o: 'M-6 4 Q0 14 6 4' };
  function hombreCaiman(o) {
    o = Object.assign({ color: '#6c7646', banda: '#323a22', panza: '#e8dfb2', piel: '#b07650', pelo: '#1f1a17', sombrero: '#d4b06a', panuelo: '#b8402e', boca: 'apenado' }, o);
    const id = 'cm' + (++cmN), c = o.color, p = o.piel, b = cuerpoCaiman(o, id);
    const sp = shade(p, .86), pa = o.sombrero, tr = `<pattern id="${id}-paja" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="${pa}"/><path d="M0 0 L7 7" stroke="${shade(pa, .82)}" stroke-width="1.6"/></pattern>`;
    // la pata delantera de adelante va aparte para poder levantarla (acomodarse el sombrero, saludar)
    const pataD = `<g class="hc-pataD"><path d="M650 190 C640 214 640 232 644 244 L666 244 C672 232 680 214 690 196 Z" fill="${c}"/>
      <path d="M634 250 C632 242 644 238 656 240 L680 242 C688 244 690 250 684 252 Z" fill="${c}"/>
      <path d="M682 247 l12 3 M676 250 l13 4 M638 249 l-8 3" stroke="${c}" stroke-width="5" stroke-linecap="round"/></g>`;
    return `<svg width="900" height="420" viewBox="0 -160 900 420" style="overflow:visible"><defs>${tr}</defs>
      <ellipse cx="460" cy="250" rx="380" ry="10" fill="rgba(0,0,0,.2)"/>
      ${b.atras}${b.cola}${b.cuerpo}${b.adelante.replace(/<g class="cm-pata4">[\s\S]*?<\/g>/, '')}
      <path d="M640 124 C660 96 676 76 690 60 L748 64 C752 92 742 126 712 160 C690 170 660 160 640 124 Z" fill="${c}"/>
      ${[[668, 120], [690, 104], [706, 86], [680, 140], [712, 124], [728, 98]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="5" fill="${shade(c, .86)}"/>`).join('')}
      ${pataD}
      <g class="hc-cab">
        <path d="M676 64 C692 82 742 82 756 64 L748 92 C730 104 700 104 684 92 Z" fill="${o.panuelo}"/>
        <path d="M708 90 L716 120 L726 90 Z" fill="${shade(o.panuelo, .8)}"/>
        <rect x="701" y="44" width="30" height="26" rx="8" fill="${sp}"/>
        <ellipse cx="670" cy="-2" rx="10" ry="15" fill="${sp}"/><ellipse cx="762" cy="-2" rx="10" ry="15" fill="${sp}"/>
        <path d="M672 -40 C672 -78 760 -78 760 -40 L762 6 C762 46 740 64 716 64 C692 64 670 46 670 6 Z" fill="${p}"/>
        <path d="M670 -36 C668 -70 764 -72 762 -36 C760 -26 752 -22 746 -30 C730 -40 700 -40 686 -30 C680 -22 672 -26 670 -36 Z" fill="${o.pelo}"/>
        <ellipse class="hc-sonrojo" cx="686" cy="24" rx="10" ry="6" fill="#d9705a" opacity=".35"/><ellipse class="hc-sonrojo" cx="746" cy="24" rx="10" ry="6" fill="#d9705a" opacity=".35"/>
        <g class="hc-ojos" style="transform-origin:716px 0px">
          <ellipse cx="697" cy="0" rx="11" ry="12" fill="#fbf7ee"/><ellipse cx="735" cy="0" rx="11" ry="12" fill="#fbf7ee"/>
          <g class="hc-pupila"><circle cx="698" cy="2" r="6.5" fill="#2a1c14"/><circle cx="736" cy="2" r="6.5" fill="#2a1c14"/><circle cx="700" cy="-1" r="2" fill="#fff"/><circle cx="738" cy="-1" r="2" fill="#fff"/></g>
        </g>
        <path class="hc-cejaI" d="M684 -18 Q697 -24 708 -18" stroke="${o.pelo}" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path class="hc-cejaD" d="M724 -18 Q735 -24 748 -18" stroke="${o.pelo}" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M716 4 C712 16 710 22 714 25 C718 26 722 24 721 22" stroke="${shade(p, .72)}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
        <g transform="translate(716 40)"><path class="hc-boca" d="${BOCA_HC[o.boca] || BOCA_HC.apenado}" stroke="#5e2a22" stroke-width="4.5" fill="#7a3328" fill-opacity="0" stroke-linecap="round"/></g>
        <g class="hc-sombrero">
          <ellipse cx="716" cy="-44" rx="86" ry="17" fill="url(#${id}-paja)"/><ellipse cx="716" cy="-46" rx="86" ry="17" fill="none" stroke="${shade(pa, .75)}" stroke-width="3"/>
          <path d="M676 -48 C674 -96 758 -96 756 -48 Z" fill="url(#${id}-paja)"/>
          <path d="M676 -60 C700 -55 734 -55 757 -60 L756 -48 C734 -44 700 -44 676 -48 Z" fill="#5b3a24"/>
          <path d="M690 -84 C704 -92 728 -92 742 -84" stroke="${shade(pa, 1.2)}" stroke-width="4" fill="none" opacity=".7"/>
        </g>
      </g>
    </svg>`;
  }
  // Juncos y matorral de orilla (agua dulce del Bajo Magdalena). w ancho, h alto, seed.
  function juncos(o) {
    o = Object.assign({ w: 400, h: 300, seed: 3, color: '#5f7a3a', oscuro: '#3f5626', flor: '#8a6a3a', n: 26 }, o);
    const r = rng(o.seed); let s = '';
    for (let i = 0; i < o.n; i++) {
      const x = r() * o.w, hh = o.h * (0.55 + r() * 0.45), dx = (r() - 0.5) * 60, col = r() > 0.5 ? o.color : o.oscuro, wd = 5 + r() * 5;
      s += `<path d="M${x - wd} ${o.h} Q${x + dx * 0.3} ${o.h - hh * 0.6} ${x + dx} ${o.h - hh} Q${x + dx * 0.3 + wd * 0.4} ${o.h - hh * 0.6} ${x + wd} ${o.h} Z" fill="${col}"/>`;
      if (r() > 0.72) s += `<ellipse cx="${x + dx}" cy="${o.h - hh + 6}" rx="4" ry="14" fill="${o.flor}" transform="rotate(${dx / 3} ${x + dx} ${o.h - hh + 6})"/>`;
    }
    return `<svg width="${o.w}" height="${o.h}" viewBox="0 0 ${o.w} ${o.h}" style="overflow:visible">${s}</svg>`;
  }
  // Matorral bajo y redondo de orilla
  function matorral(o) {
    o = Object.assign({ w: 300, h: 150, seed: 5, color: '#4f6b35', luz: '#6f8a45' }, o);
    const r = rng(o.seed); let s = '';
    for (let i = 0; i < 9; i++) { const x = o.w * (0.1 + 0.8 * i / 8) + (r() - 0.5) * 30, rr = o.h * (0.3 + r() * 0.3); s += `<circle cx="${x}" cy="${o.h - rr * 0.8}" r="${rr}" fill="${i % 3 ? o.color : o.luz}"/>`; }
    return `<svg width="${o.w}" height="${o.h}" viewBox="0 0 ${o.w} ${o.h}" style="overflow:visible">${s}<rect x="0" y="${o.h - 8}" width="${o.w}" height="8" fill="${shade(o.color, .8)}"/></svg>`;
  }
  // Canoa de madera de un solo tronco, de perfil (w de largo)
  function canoa(o) {
    o = Object.assign({ w: 360, color: '#6b4a2e' }, o);
    const w = o.w, c = o.color;
    return `<svg width="${w}" height="60" viewBox="0 0 ${w} 60" style="overflow:visible">
      <path d="M0 14 C40 20 ${w - 40} 20 ${w} 14 C${w - 20} 40 ${w - 60} 52 ${w / 2} 52 C60 52 20 40 0 14 Z" fill="${c}"/>
      <path d="M0 14 C40 20 ${w - 40} 20 ${w} 14 L${w - 4} 22 C${w - 40} 27 40 27 4 22 Z" fill="${shade(c, 1.25)}"/>
      <path d="M30 34 C120 40 ${w - 120} 40 ${w - 30} 34" stroke="${shade(c, .75)}" stroke-width="2" fill="none"/></svg>`;
  }
  // Trupillo (árbol espinoso de copa plana de La Guajira)
  function trupillo(o) {
    o = Object.assign({ w: 260, color: '#6f7d3e', tronco: '#5a4632' }, o);
    return `<svg width="${o.w}" height="200" viewBox="0 0 260 200" style="overflow:visible">
      <path d="M126 200 C124 160 118 130 100 100 M128 200 C132 150 150 120 170 96 M128 150 C110 130 80 116 60 104" stroke="${o.tronco}" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M20 104 C40 70 100 60 130 66 C170 56 230 70 246 100 C220 112 170 106 130 110 C90 112 50 116 20 104 Z" fill="${o.color}"/>
      <path d="M50 92 C90 80 170 80 220 90" stroke="${shade(o.color, 1.2)}" stroke-width="6" fill="none" opacity=".6"/></svg>`;
  }
  // Frasco de vidrio con tapón de tusa. color del líquido; clase fr-brillo para el destello.
  function frasco(o) {
    o = Object.assign({ color: '#c8302a', w: 60 }, o);
    return `<svg width="60" height="110" viewBox="0 0 60 110" style="overflow:visible">
      <circle class="fr-brillo" cx="30" cy="68" r="44" fill="${o.color}" opacity=".28"/>
      <path d="M22 8 L38 8 L38 32 C52 40 56 54 56 72 C56 94 46 106 30 106 C14 106 4 94 4 72 C4 54 8 40 22 32 Z" fill="rgba(230,240,240,.55)" stroke="rgba(255,255,255,.8)" stroke-width="2"/>
      <path d="M8 66 C8 58 52 58 52 66 C54 90 46 102 30 102 C14 102 6 90 8 66 Z" fill="${o.color}"/>
      <path d="M14 70 C14 84 18 92 24 96" stroke="rgba(255,255,255,.6)" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M20 0 L40 0 L39 12 L21 12 Z" fill="#d9c27a"/><path d="M22 2 L38 2 M22 6 L38 6" stroke="#b49a52" stroke-width="1.5"/></svg>`;
  }
  // Buchón (lirio de agua flotante) en mata
  function buchon(o) {
    o = Object.assign({ w: 140, color: '#5f8a3a', flor: '#b89ad8' }, o);
    return `<svg width="140" height="60" viewBox="0 0 140 60" style="overflow:visible">
      <ellipse cx="70" cy="50" rx="66" ry="10" fill="${shade(o.color, .7)}"/>
      ${[[24, 40], [50, 30], [80, 34], [108, 42], [64, 44]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="18" ry="12" fill="${i % 2 ? o.color : shade(o.color, 1.15)}"/>`).join('')}
      <circle cx="62" cy="18" r="6" fill="${o.flor}"/><circle cx="70" cy="14" r="6" fill="${o.flor}"/><circle cx="76" cy="20" r="5" fill="${shade(o.flor, 1.2)}"/></svg>`;
  }
  // ================= 04-cien-anos: manos que agarran, siluetas, libro desplegable, Macondo, correo y tren =================
  // Lleva la mano de un brazo a un punto del escenario (cinemática de dos huesos). X,Y en px del contenedor del personaje.
  // o: { codo: 1|-1 (para qué lado dobla; por defecto el codo sale hacia afuera o hacia atrás), ease, nivel: elemento que debe quedar derecho }
  const L1 = 45, L2 = 43;
  A.mano = function (tl, p, lado, t, X, Y, d = 0.3, o = {}) {
    const op = p.opts, s = p.escala, V = VISTAS[op.vista] || VISTAS.frente, esp = op.vista !== 'frente' && op.mira === 'I' ? -1 : 1;
    const bx = V.brazo[lado] + 7, by = 59;
    const lx = 60 + esp * ((X - op.x) / s - p.x), ly = 300 + (Y - op.y) / s - (p.dy || 0);
    const dx = lx - bx, dy = ly - by, dist = Math.min(L1 + L2 - 0.5, Math.max(6, Math.hypot(dx, dy)));
    const deg = 180 / Math.PI;
    const b = Math.acos((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist)), g = Math.acos((L1 * L1 + L2 * L2 - dist * dist) / (2 * L1 * L2));
    const al = Math.atan2(-dx, dy), afuera = op.vista === 'frente' && lado === 'D' ? 1 : -1; // el codo sale hacia afuera (de lado: hacia atrás)
    const codo = o.codo || (-Math.sin(al - b) * afuera > -Math.sin(al + b) * afuera ? 1 : -1);
    let th = (al - codo * b) * deg; const ph = codo * (180 - g * deg);
    p.rot = p.rot || {}; const prev = p.rot[lado] || 0; // el giro más corto desde la pose anterior
    while (th - prev > 180) th -= 360; while (th - prev < -180) th += 360;
    p.rot[lado] = th;
    if (!d) { tl.set(p.brazos[lado], { rotation: th }, t); tl.set(p.antes[lado], { rotation: ph }, t); if (o.nivel) tl.set(o.nivel, { rotation: -(th + ph) }, t); return; }
    const v = { duration: d, ease: o.ease || 'power2.inOut' };
    tl.to(p.brazos[lado], Object.assign({ rotation: th }, v), t);
    tl.to(p.antes[lado], Object.assign({ rotation: ph }, v), t);
    if (o.nivel) tl.to(o.nivel, Object.assign({ rotation: -(th + ph) }, v), t);
  };
  // Pega un SVG a la mano, con los dedos por encima. (ax, ay) = punto del dibujo que queda en la palma; w = ancho en px del escenario.
  function enMano(p, lado, svg, w, ax, ay, o = {}) {
    const a = p.antes[lado], s = p.escala, box = h('div', '', a, 'left:6.5px;top:49px;width:0;height:0');
    const d = h('div', '', box); d.innerHTML = svg;
    const el = d.firstElementChild, k = w / s / parseFloat(el.getAttribute('width'));
    el.style.position = 'absolute'; el.style.left = '0'; el.style.top = '0'; el.style.transformOrigin = '0 0';
    el.style.transform = `translate(${-ax * k}px,${-ay * k}px) scale(${k})`;
    if (o.dedos !== false) h('div', '', box, `left:-8px;top:-3px;width:15px;height:10px;border-radius:5px;background:${shade(PIEL[p.opts.piel] || p.opts.piel, .93)}`);
    return box;
  }
  // Camina una mula o caballo de caballo(): las cuatro patas, la cabeza y la cola.
  A.trotar = function (tl, el, t0, d, paso = 0.45) {
    const n = Math.max(1, Math.round(d / (paso * 2))), c = d / n;
    [['cb-pata1', '476 340', 0], ['cb-pata2', '232 310', 2], ['cb-pataD', '484 340', 2], ['cb-pata4', '264 310', 0]].forEach(([k, o, f]) => {
      const e = el.querySelector('.' + k); tl.set(e, { svgOrigin: o }, 0);
      const ks = f ? [13, -2, -13, 4, 13] : [-13, 4, 13, -2, -13];
      for (let i = 0; i < n; i++) tl.to(e, { keyframes: { rotation: ks }, duration: c, ease: 'none' }, t0 + i * c);
    });
    const cab = el.querySelector('.cb-cab'), col = el.querySelector('.cb-cola');
    tl.set(cab, { svgOrigin: '530 92' }, 0); tl.set(col, { svgOrigin: '124 238' }, 0);
    for (let i = 0; i < n * 2; i++) {
      tl.to(cab, { rotation: i % 2 ? -1 : 5, duration: c / 2, ease: 'sine.inOut' }, t0 + i * c / 2);
      tl.to(col, { rotation: i % 2 ? -6 : 8, duration: c / 2, ease: 'sine.inOut' }, t0 + i * c / 2);
    }
  };
  // Caricaturas sencillas de García Márquez (rizos, cejas y bigote poblados) y Mercedes Barcha (pelo largo partido al medio). o = opciones de persona().
  const FLEQUILLO = { // pelo partido al medio: deja libre la frente (clip-path sobre la caja de .pj-pelo)
    frente: "path('M-2 24 L-2 0 L38 0 L38 24 C36 15 30 9 18 5 C6 9 0 15 -2 24 Z')", lado: "path('M-2 24 L-2 0 L38 0 L36 13 C33 9 28 6 23 5 C17 8 12 13 10 24 Z')" };
  const partido = (p) => { const e = p.cabeza.querySelector('.pj-pelo'); e.style.height = '24px'; e.style.borderRadius = '50% 50% 0 0/70% 70% 0 0'; e.style.clipPath = FLEQUILLO[p.opts.vista === 'frente' ? 'frente' : 'lado']; };
  function gabo(parent, o) {
    const p = persona(parent, Object.assign({ piel: 'trigueña', pelo: { tipo: 'corto', color: 'negro' }, ojosVivos: true,
      ropa: { tipo: 'liso', color: '#3f5f7d', manga: 'larga' }, pantalon: '#34302f' }, o));
    const v = p.opts.vista, bx = v === 'perfil' ? [25, 12] : v === 'tresq' ? [17, 15] : [12, 16];
    h('div', '', p.rasgos, `left:${bx[0]}px;top:30px;width:${bx[1]}px;height:5.5px;border-radius:6px 6px 3px 3px;background:#1f1a17`);
    p.boca.style.top = '35.5px'; Object.values(p.cejas).forEach((e) => { e.style.height = '3.4px'; e.style.top = '15.5px'; });
    p.cabeza.querySelector('.pj-pelo').style.height = '12px';
    // pelo ondulado: bolitas sobre la línea del pelo
    [[2, 2], [9, -3], [17, -5], [25, -3], [31, 2]].forEach(([x, y]) => h('div', '', p.cabeza, `left:${x - 2}px;top:${y}px;width:13px;height:12px;border-radius:50%;background:#1f1a17`));
    return p;
  }
  function mercedes(parent, o) {
    const p = persona(parent, Object.assign({ piel: 'media', pelo: { tipo: 'largo', color: '#2a1a14' }, ojosVivos: true,
      ropa: { tipo: 'liso', color: '#a8434a', manga: 'corta' }, falda: { color: '#5a292e', largo: 96 } }, o));
    partido(p); return p;
  }
  // Etiqueta fija que separa ficción y hecho: 'novela' (verde banano) | 'real' (tira de papel y tinta)
  function etiqueta(parent, texto, tipo, y = 340) {
    const e = h('div', '', parent, 'position:absolute;left:130px;width:750px;text-align:center;z-index:96;top:' + y + 'px');
    const s = h('span', '', e, `display:inline-block;padding:8px 30px 10px;font-family:Oswald,sans-serif;font-weight:700;font-size:44px;letter-spacing:.06em;line-height:1.1;${tipo === 'real' ? 'color:#2a2531;background:#f6efdc;border:3px solid #2a2531;border-radius:4px' : 'color:#fffbe9;background:#2c6a2f;border:3px solid #f2c14e;border-radius:40px'}`);
    s.textContent = texto; return e;
  }
  // Gallina criolla mirando a la derecha. viewBox 220×200, patas en y=190. ga-cab (gira en 150 78), ga-ojos (scaleY), ga-pupila, ga-ala (80 90), ga-pico
  function gallina(o) {
    o = Object.assign({ color: '#b5632c', w: 220 }, o); const c = o.color, k = shade(c, .72);
    return `<svg width="${o.w}" height="${o.w * 200 / 220}" viewBox="0 0 220 200" style="overflow:visible">
      <ellipse cx="108" cy="191" rx="62" ry="6" fill="rgba(0,0,0,.2)"/>
      <path d="M92 148 L90 186 M90 186 l-13 4 M90 186 l14 4 M122 146 L124 186 M124 186 l-12 4 M124 186 l15 4" stroke="#d9992e" stroke-width="5" stroke-linecap="round" fill="none"/>
      <path d="M46 96 C20 84 8 56 16 34 C24 44 30 48 34 46 C30 32 34 18 44 10 C48 28 52 34 58 34 C60 24 66 20 72 20 C70 46 74 66 80 78 Z" fill="${k}"/>
      <path d="M38 92 C52 74 76 78 96 78 C118 76 130 62 138 46 L172 54 C178 92 176 132 144 150 C112 164 70 160 50 138 C38 124 32 106 38 92 Z" fill="${c}"/>
      <path d="M148 92 C170 98 168 136 140 150 C120 160 92 158 78 152 C112 152 140 128 148 92 Z" fill="${shade(c, 1.25)}" opacity=".6"/>
      <g class="ga-ala"><path d="M62 100 C84 88 118 92 128 106 C122 130 92 140 68 128 C80 126 84 122 86 118 C74 118 64 112 62 100 Z" fill="${k}"/><path d="M78 104 C92 100 106 102 114 108 M84 116 C94 116 102 116 108 118" stroke="${shade(k, .8)}" stroke-width="3" fill="none" stroke-linecap="round"/></g>
      <g class="ga-cab"><path d="M134 62 C132 30 150 20 164 22 C184 24 188 46 180 70 C172 90 142 90 134 62 Z" fill="${c}"/>
        <path d="M144 26 C138 12 148 6 154 14 C156 2 168 2 168 13 C176 6 186 14 178 26 C168 20 154 20 144 26 Z" fill="#d23a2e"/>
        <path class="ga-pico" d="M184 40 L206 50 L184 58 Z" fill="#eab040"/><path d="M180 58 C190 60 190 78 182 78 C174 76 174 62 180 58 Z" fill="#d23a2e"/>
        <g class="ga-ojos"><circle cx="168" cy="42" r="10.5" fill="#fffaf0" stroke="#3a241a" stroke-width="1.6"/><g class="ga-pupila"><circle cx="170" cy="43" r="5" fill="#1d1612"/><circle cx="172" cy="41" r="1.6" fill="#fff"/></g></g></g>
    </svg>`;
  }
  // Olla de hierro con asas
  function olla(o) {
    o = Object.assign({ w: 120, color: '#4a4c50' }, o); const c = o.color;
    return `<svg width="${o.w}" height="${o.w * 100 / 120}" viewBox="0 0 120 100" style="overflow:visible">
      <path d="M14 42 C-2 40 -2 62 16 60 M106 42 C122 40 122 62 104 60" stroke="${shade(c, .7)}" stroke-width="7" fill="none"/>
      <path d="M12 30 L108 30 L102 78 C98 94 86 98 60 98 C34 98 22 94 18 78 Z" fill="${c}"/><path d="M82 30 L108 30 L102 78 C98 94 86 98 70 98 C84 88 86 60 82 30 Z" fill="${shade(c, .75)}"/>
      <ellipse cx="60" cy="30" rx="50" ry="11" fill="${shade(c, 1.3)}"/><ellipse cx="60" cy="30" rx="42" ry="7.5" fill="#1c1a1a"/><path d="M28 46 L32 78" stroke="#fff" stroke-width="5" opacity=".28" stroke-linecap="round"/></svg>`;
  }
  // Taburete costeño: madera y cuero de vaca. viewBox 170×260, patas en y=256
  function taburete(o) {
    o = Object.assign({ w: 170, cuero: '#d9b98a', madera: '#7a4e2c' }, o); const m = o.madera, c = o.cuero;
    return `<svg width="${o.w}" height="${o.w * 260 / 170}" viewBox="0 0 170 260" style="overflow:visible"><ellipse cx="85" cy="254" rx="76" ry="7" fill="rgba(0,0,0,.2)"/>
      <path d="M36 150 L40 244 M136 150 L130 244" stroke="${shade(m, .7)}" stroke-width="11" stroke-linecap="round"/>
      <path d="M24 4 L30 160 M146 4 L140 160" stroke="${m}" stroke-width="13" stroke-linecap="round"/><path d="M26 20 C60 30 110 30 144 20 L141 92 C110 100 60 100 29 92 Z" fill="${c}"/>
      <path d="M52 36 C66 30 78 40 70 54 C60 62 46 52 52 36 Z M98 60 C116 52 124 66 114 80 C102 86 92 74 98 60 Z" fill="#8a5a36"/>
      <path d="M22 148 L148 148 L162 176 L8 176 Z" fill="${shade(c, 1.1)}"/><path d="M60 154 l22 2 l-6 12 l-20 -2 Z" fill="#8a5a36"/><rect x="8" y="174" width="154" height="11" rx="4" fill="${m}"/>
      <path d="M16 182 L12 252 M154 182 L158 252" stroke="${m}" stroke-width="13" stroke-linecap="round"/><path d="M16 218 L154 218" stroke="${m}" stroke-width="7"/></svg>`;
  }
  // Imán de herradura con las puntas hacia arriba. Se agarra en (50, 92)
  function iman(w = 100) {
    return `<svg width="${w}" height="${w * 1.1}" viewBox="0 0 100 110" style="overflow:visible"><path d="M8 4 L34 4 L34 56 C34 78 66 78 66 56 L66 4 L92 4 L92 58 C92 120 8 120 8 58 Z" fill="#c43a2c"/>
      <path d="M8 4 L34 4 L34 26 L8 26 Z M66 4 L92 4 L92 26 L66 26 Z" fill="#d9dcdc"/><path d="M78 30 L92 30 L92 58 C92 92 66 106 48 104 C72 98 80 80 78 58 Z" fill="#8f2419"/></svg>`;
  }
  // Maleta de cuero abierta, con catalejo, embudo y frascos. viewBox 260×190
  function maleta(w = 260) {
    return `<svg width="${w}" height="${w * 190 / 260}" viewBox="0 0 260 190" style="overflow:visible"><ellipse cx="130" cy="186" rx="126" ry="8" fill="rgba(0,0,0,.22)"/>
      <path d="M24 98 L10 12 C10 6 16 4 22 4 L238 4 C244 4 250 6 250 12 L236 98 Z" fill="#6e4426"/><path d="M36 92 L24 16 L236 16 L224 92 Z" fill="#b8402e"/>
      <path d="M50 96 L86 26 L108 36 L76 100 Z" fill="#c99a3a"/><path d="M84 22 L94 4 L120 16 L110 38 Z" fill="#e0b650"/><path d="M130 96 L130 60 L122 44 L122 34 L150 34 L150 44 L142 60 L142 96 Z" fill="#7fb7b0"/><circle cx="192" cy="66" r="26" fill="#4d8fb8"/><path d="M180 48 C196 50 190 64 180 68 C172 62 172 54 180 48 Z M198 70 C208 66 214 74 206 84 C196 86 192 78 198 70 Z" fill="#8fb35a"/><path d="M162 66 a30 30 0 0 0 60 0" stroke="#c99a3a" stroke-width="5" fill="none"/>
      <path d="M6 96 L254 96 L248 172 C248 180 242 184 234 184 L26 184 C18 184 12 180 12 172 Z" fill="#8a5a32"/><path d="M6 96 L254 96 L253 110 L7 110 Z" fill="#a87242"/><rect x="104" y="112" width="52" height="16" rx="8" fill="none" stroke="#3d2415" stroke-width="7"/><rect x="50" y="96" width="14" height="88" fill="#5d3a20"/><rect x="196" y="96" width="14" height="88" fill="#5d3a20"/></svg>`;
  }
  // Pescadito de oro articulado. pz-cola gira en (84, 30). Se agarra por (50, 46)
  function pescadito(w = 120) {
    return `<svg width="${w}" height="${w / 2}" viewBox="0 0 120 60" style="overflow:visible"><g class="pz-cola"><path d="M82 30 L112 8 C106 24 106 36 112 52 Z" fill="#d9962a"/><path d="M90 28 L106 18 M90 32 L106 42" stroke="#a86a16" stroke-width="2.4"/></g>
      <path d="M4 32 C14 8 52 2 88 28 C54 56 16 56 4 32 Z" fill="#f2c14e"/><path d="M34 12 C42 24 42 38 34 50 M48 11 C56 24 56 38 48 49 M62 14 C68 24 68 36 62 45" stroke="#c98a22" stroke-width="3" fill="none"/><path d="M40 10 C48 -2 60 0 66 14 Z" fill="#d9962a"/><circle cx="20" cy="26" r="5" fill="#b8302a"/><path d="M14 20 C30 12 50 12 64 18" stroke="#fff3bf" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".85"/></svg>`;
  }
  // Sábana colgada por arriba: sabanaD da el contorno; A.ondear la mueve con brisa suave.
  function sabanaD(w, H, a) {
    return `M0 0 C${w * .3} ${8} ${w * .7} ${8} ${w} 0 C${w + a * .4} ${H * .35} ${w - a * .6} ${H * .7} ${w + a} ${H} C${w * .78 + a} ${H - 22} ${w * .6 + a} ${H + 20} ${w * .42 + a} ${H - 4} C${w * .25 + a} ${H - 20} ${w * .12 + a} ${H + 14} ${a} ${H} C${-a * .6} ${H * .7} ${a * .4} ${H * .35} 0 0 Z`;
  }
  function sabana(o) {
    o = Object.assign({ w: 260, h: 340, color: '#fdfaf0' }, o); const { w, h: H } = o;
    return `<svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" style="overflow:visible"><path class="sb-tela" d="${sabanaD(w, H, 0)}" fill="${o.color}"/>
      <g class="sb-pliegues" stroke="${shade(o.color, .86)}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".75">${[.2, .42, .66, .86].map((x, i) => `<path d="M${w * x} 16 C${w * x + 12} ${H * .35} ${w * x - 12} ${H * .6} ${w * x + 6} ${H * (i % 2 ? .84 : .7)}"/>`).join('')}</g></svg>`;
  }
  A.ondear = function (tl, el, t0, d, o) {
    const t = el.querySelector('.sb-tela'), g = el.querySelector('.sb-pliegues'), n = Math.max(2, Math.round(d / 0.9));
    for (let i = 0; i < n; i++) {
      const a = (i % 2 ? -1 : 1) * o.amp * (i % 3 ? .7 : 1);
      tl.to(t, { attr: { d: sabanaD(o.w, o.h, a) }, duration: d / n, ease: 'sine.inOut' }, t0 + i * d / n);
      tl.to(g, { skewX: -a / o.h * 50, duration: d / n, ease: 'sine.inOut' }, t0 + i * d / n + .06);
    }
  };
  // Hoja de banano desde (x, y): ángulo a, largo L; cae por la punta
  function hojaB(x, y, a, L, c) {
    const W = L * .17, dr = L * .22;
    const cortes = [.35, .5, .64, .78].map((k) => `<path d="M${L * k} ${dr * k * k} l${-L * .03} ${-W * .8} M${L * k} ${dr * k * k} l${-L * .05} ${W * .8}" />`).join('');
    return `<g transform="translate(${x} ${y}) rotate(${a})${a < -90 || a > 90 ? ' scale(1 -1)' : ''}"><path d="M0 -3 C${L * .25} ${-W} ${L * .7} ${-W + dr * .2} ${L} ${dr} C${L * .7} ${W + dr * .6} ${L * .25} ${W} 0 3 Z" fill="${c}"/><path d="M0 0 C${L * .35} 0 ${L * .7} ${dr * .4} ${L * .97} ${dr * .96}" stroke="${shade(c, 1.35)}" stroke-width="${L * .022}" fill="none"/><g stroke="${shade(c, .72)}" stroke-width="2" fill="none" opacity=".7">${cortes}</g></g>`;
  }
  // Mata de banano con racimo verde. viewBox 300×h; la base en (150, h). Clase mb-hojas (gira en 150 h*.4)
  function banano(o) {
    o = Object.assign({ h: 420, seed: 1, hoja: '#4f9a3a', tallo: '#9aa85a', racimo: true, fruta: '#8fbf3f' }, o);
    const H = o.h, r = rng(o.seed), y = H * .42, L = H * .46, hs = [-168, -140, -112, -70, -42, -14].map((a, i) => hojaB(150, y, a + r() * 10 - 5, L * (.85 + r() * .25), i % 2 ? o.hoja : shade(o.hoja, .82)));
    const rac = o.racimo ? `<path d="M152 ${y} C178 ${y + 8} 186 ${y + H * .1} 184 ${y + H * .15}" stroke="${o.tallo}" stroke-width="7" fill="none"/>${[0, 1, 2, 3].map((i) => [-2, -1, 0, 1, 2].map((j) => `<path d="M${184 + j * 7} ${y + H * .1 + i * H * .045} q${j * 4} ${H * .03} ${j * 5} ${H * .045}" stroke="${j % 2 ? o.fruta : shade(o.fruta, .82)}" stroke-width="9" stroke-linecap="round"/>`).join('')).join('')}<path d="M184 ${y + H * .3} q-12 18 0 30 q12 -12 0 -30" fill="#8a2f4a"/>` : '';
    return `<svg width="300" height="${H}" viewBox="0 0 300 ${H}" style="overflow:visible"><path d="M130 ${H} C136 ${H * .7} 140 ${H * .55} 143 ${y} L157 ${y} C161 ${H * .55} 166 ${H * .7} 172 ${H} Z" fill="${o.tallo}"/><path d="M152 ${H} C154 ${H * .7} 152 ${H * .5} 151 ${y} L157 ${y} C161 ${H * .55} 166 ${H * .7} 172 ${H} Z" fill="${shade(o.tallo, .8)}"/><g class="mb-hojas">${hs.join('')}</g>${rac}</svg>`;
  }
  // Paraguas de una sola hoja de banano. viewBox 340×300; el tallo termina en (170, 296)
  function hojaParaguas(w = 340) {
    return `<svg width="${w}" height="${w * 300 / 340}" viewBox="0 0 340 300" style="overflow:visible"><path d="M170 60 C174 140 168 220 172 296" stroke="#8fa04a" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M4 124 C30 40 110 8 184 14 C262 18 322 62 338 132 C320 112 300 108 286 122 C270 104 246 100 230 112 C206 94 184 94 164 108 C140 94 116 96 98 112 C80 100 56 102 44 118 C30 108 14 112 4 124 Z" fill="#4f9a3a"/><path d="M6 120 C60 40 120 26 184 26 C250 28 306 66 336 128" stroke="#a9d46a" stroke-width="7" fill="none"/>
      <g stroke="#357a2a" stroke-width="4" fill="none"><path d="M98 112 C104 82 112 60 124 40 M164 108 C164 80 166 56 170 32 M230 112 C228 84 222 58 214 36 M286 122 C280 98 268 76 254 54 M44 118 C54 94 66 78 82 62"/></g></svg>`;
  }
  // Árbol macondo (Cavanillesia): tronco plateado con anillos y copa pequeña. viewBox 220×600, base en y=600
  function macondo(o) {
    o = Object.assign({ h: 600, tronco: '#b9bcb4', hoja: '#5f9a44', luz: '#86bd5a' }, o); const t = o.tronco;
    return `<svg width="${o.h * 220 / 600}" height="${o.h}" viewBox="0 0 220 600" style="overflow:visible"><path d="M104 140 C96 110 66 96 44 88 M110 130 C112 96 128 70 140 50 M114 144 C130 116 160 104 182 100" stroke="${shade(t, .85)}" stroke-width="11" fill="none" stroke-linecap="round"/>
      <path d="M60 600 C76 540 74 430 80 330 C84 240 94 180 98 130 L120 130 C126 180 138 240 142 330 C148 430 146 540 164 600 Z" fill="${t}"/><path d="M118 600 C128 480 124 260 112 130 L120 130 C126 180 138 240 142 330 C148 430 146 540 164 600 Z" fill="${shade(t, .78)}"/>
      <g stroke="${shade(t, .66)}" stroke-width="5" fill="none" opacity=".8">${[180, 222, 268, 318, 370, 424, 480, 536].map((y, i) => `<path d="M${98 - i * 4.2} ${y} Q110 ${y + 12} ${122 + i * 4.6} ${y}"/>`).join('')}</g>
      <g fill="${o.hoja}"><circle cx="44" cy="80" r="32"/><circle cx="78" cy="54" r="36"/><circle cx="128" cy="40" r="42"/><circle cx="180" cy="86" r="34"/><circle cx="156" cy="66" r="34"/></g><g fill="${o.luz}"><circle cx="66" cy="44" r="20"/><circle cx="120" cy="24" r="24"/><circle cx="176" cy="72" r="18"/></g></svg>`;
  }
  // Matera de begonias. viewBox 150×150
  function begonias(o) {
    o = Object.assign({ w: 150, flor: '#e0567a', hoja: '#4c8a45', barro: '#b5603a', seed: 1 }, o); const r = rng(o.seed); let hs = '', fl = '';
    for (let i = 0; i < 11; i++) { const x = 18 + r() * 114, y = 34 + r() * 50; hs += `<ellipse cx="${x}" cy="${y}" rx="20" ry="13" transform="rotate(${r() * 90 - 45} ${x} ${y})" fill="${i % 3 ? o.hoja : shade(o.hoja, .78)}"/>`; }
    for (let i = 0; i < 8; i++) { const x = 18 + r() * 114, y = 18 + r() * 50; fl += `<circle cx="${x - 5}" cy="${y}" r="7" fill="${o.flor}"/><circle cx="${x + 5}" cy="${y}" r="7" fill="${shade(o.flor, 1.2)}"/><circle cx="${x}" cy="${y - 5}" r="6" fill="${o.flor}"/><circle cx="${x}" cy="${y}" r="3" fill="#f7d774"/>`; }
    return `<svg width="${o.w}" height="${o.w}" viewBox="0 0 150 150" style="overflow:visible">${hs}<path d="M36 92 L114 92 L104 148 L46 148 Z" fill="${o.barro}"/><rect x="30" y="84" width="90" height="15" rx="4" fill="${shade(o.barro, 1.2)}"/>${fl}</svg>`;
  }
  // Fantasma fastidioso: azulado, translúcido, con sombrero. viewBox 220×380. ft-ojos, ft-brazo (gira en 150 170), ft-cuerpo
  function fantasma(w = 220) {
    return `<svg width="${w}" height="${w * 380 / 220}" viewBox="0 0 220 380" style="overflow:visible"><ellipse cx="110" cy="190" rx="130" ry="190" fill="#a9d4f2" opacity=".13"/><g opacity=".82">
      <path class="ft-cuerpo" d="M58 150 C60 122 88 116 110 116 C134 116 160 122 164 152 L178 330 C166 350 154 318 140 340 C128 360 118 326 104 344 C92 360 82 326 68 344 C56 356 46 340 44 328 Z" fill="#a5cdee"/><path d="M136 120 C156 124 162 136 164 152 L178 330 C168 346 160 330 150 330 C156 250 152 180 136 120 Z" fill="#7fb0dc" opacity=".7"/>
      <path d="M58 156 C36 190 32 226 44 250" stroke="#a5cdee" stroke-width="24" fill="none" stroke-linecap="round"/>
      <path d="M74 66 C74 34 146 34 146 66 L146 92 C146 120 128 130 110 130 C92 130 74 120 74 92 Z" fill="#c3e0f6"/>
      <g class="ft-ojos"><ellipse cx="100" cy="82" rx="10" ry="11" fill="#f6fbff"/><ellipse cx="130" cy="82" rx="10" ry="11" fill="#f6fbff"/><circle cx="104" cy="84" r="5" fill="#27486e"/><circle cx="134" cy="84" r="5" fill="#27486e"/></g>
      <path d="M86 68 L108 64 M122 62 L144 70" stroke="#4f7fb0" stroke-width="5" stroke-linecap="round"/><path d="M98 110 Q114 100 130 108" stroke="#4f7fb0" stroke-width="5" fill="none" stroke-linecap="round"/>
      <ellipse cx="110" cy="50" rx="66" ry="13" fill="#7fa9d2"/><path d="M74 48 C74 6 146 6 146 48 Z" fill="#8fb8de"/><path d="M74 40 L146 40 L146 49 L74 49 Z" fill="#567fae"/>
      <g class="ft-brazo"><path d="M150 168 C172 176 186 172 204 160" stroke="#b4d7f3" stroke-width="24" fill="none" stroke-linecap="round"/><path d="M204 158 L226 148" stroke="#c3e0f6" stroke-width="10" stroke-linecap="round"/></g></g></svg>`;
  }
  // Locomotora de vapor negra mirando a la derecha. viewBox 600×300, riel en y=292. Ruedas: [data-eje="cx cy"] (A.rodar), chimenea en (478, 40)
  const rueda = (x, y, r, c = '#23222a') => `<g data-eje="${x} ${y}"><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r * .78}" fill="none" stroke="#8d8a86" stroke-width="${r * .1}"/>${[0, 45, 90, 135].map((a) => `<path d="M${x - r * .74} ${y} L${x + r * .74} ${y}" stroke="#8d8a86" stroke-width="${r * .1}" transform="rotate(${a} ${x} ${y})"/>`).join('')}<circle cx="${x}" cy="${y}" r="${r * .2}" fill="#b98a3a"/></g>`;
  function locomotora(o) {
    o = Object.assign({ w: 600, color: '#2b2a33', filo: '#a8452f' }, o); const c = o.color, l = shade(c, 1.22);
    return `<svg width="${o.w}" height="${o.w / 2}" viewBox="0 0 600 300" style="overflow:visible"><path d="M20 60 L180 60 L180 70 L20 70 Z" fill="${shade(c, .7)}"/><path d="M34 70 L168 70 L168 226 L34 226 Z" fill="${c}"/><rect x="56" y="88" width="76" height="62" rx="6" fill="#e9c98a"/><path d="M94 88 V150" stroke="${c}" stroke-width="6"/>
      <path d="M168 112 L520 112 C534 112 540 124 540 160 C540 198 534 212 520 212 L168 212 Z" fill="${c}"/><path d="M168 120 L524 120 C530 124 532 132 534 140 L168 140 Z" fill="${l}"/>${[230, 310, 390, 466].map((x) => `<rect x="${x}" y="112" width="8" height="100" fill="${o.filo}"/>`).join('')}
      <path d="M460 112 L466 62 L456 40 L500 40 L490 62 L496 112 Z" fill="${c}"/><rect x="450" y="32" width="56" height="12" rx="5" fill="${o.filo}"/><path d="M336 112 C336 78 378 78 378 112 Z" fill="${l}"/><path d="M262 112 C262 92 290 92 290 112 Z" fill="#b98a3a"/>
      <circle cx="544" cy="126" r="18" fill="#b98a3a"/><circle cx="548" cy="126" r="12" fill="#fff0bd"/><path d="M30 212 L560 212 L560 230 L30 230 Z" fill="${shade(c, .8)}"/><path d="M548 226 L598 288 L530 288 Z" fill="${o.filo}"/><path d="M556 236 L548 286 M570 250 L562 286 M584 268 L578 286" stroke="${c}" stroke-width="4"/>
      ${rueda(110, 246, 44)}${rueda(220, 246, 44)}${rueda(330, 246, 44)}${rueda(430, 266, 24)}${rueda(498, 266, 24)}
      <rect class="lo-biela" x="102" y="262" width="240" height="11" rx="5" fill="#a9a6a0"/></svg>`;
  }
  // Vagón de madera. viewBox 640×290, riel en y=292 (mismo alto que la locomotora). Ventanas en x=[70,210,350,490], 96×104 en y=84
  function vagon(o) {
    o = Object.assign({ w: 640, color: '#8a6a4e', techo: '#4a4450' }, o); const c = o.color;
    return `<svg width="${o.w}" height="${o.w * 290 / 640}" viewBox="0 0 640 290" style="overflow:visible"><path fill-rule="evenodd" d="M20 62 H620 V222 H20 Z ${[70, 210, 350, 490].map((x) => `M${x} 84 H${x + 96} V188 H${x} Z`).join(' ')}" fill="${c}"/>
      <g stroke="${shade(c, .78)}" stroke-width="3">${[20, 48, 186, 324, 462, 602].map((x) => `<path d="M${x} 66 V222"/>`).join('')}<path d="M20 200 H620"/></g><path d="M4 62 C40 30 600 30 636 62 Z" fill="${o.techo}"/><rect x="0" y="58" width="640" height="12" rx="4" fill="${shade(o.techo, .7)}"/>
      ${[70, 210, 350, 490].map((x) => `<rect x="${x - 5}" y="79" width="106" height="114" fill="none" stroke="${shade(c, .6)}" stroke-width="10"/>`).join('')}<rect x="12" y="218" width="616" height="18" fill="#2b2a33"/>
      ${rueda(90, 262, 28)}${rueda(170, 262, 28)}${rueda(470, 262, 28)}${rueda(550, 262, 28)}</svg>`;
  }
  // Gira todos los [data-eje] de un SVG (ruedas) tantas vueltas en d segundos
  A.rodar = function (tl, el, t0, d, vueltas) {
    el.querySelectorAll('[data-eje]').forEach((e) => { tl.set(e, { svgOrigin: e.getAttribute('data-eje') }, 0); tl.to(e, { rotation: 360 * vueltas, duration: d, ease: 'none' }, t0); });
  };
  // Máquina de escribir de los 60, de lado (teclas a la izquierda). viewBox 260×190. mq-carro, mq-papel, mq-tecla (varias)
  function maquina(o) {
    o = Object.assign({ w: 260, color: '#5f7f78' }, o); const c = o.color;
    return `<svg width="${o.w}" height="${o.w * 190 / 260}" viewBox="0 0 260 190" style="overflow:visible"><g class="mq-carro"><g class="mq-papel"><path d="M152 70 L162 -46 L236 -38 L214 76 Z" fill="#fbf6e6"/><path d="M170 -28 L222 -23 M168 -10 L218 -5 M167 8 L208 12 M165 26 L214 31" stroke="#8d8798" stroke-width="4" stroke-linecap="round"/></g><rect x="136" y="58" width="104" height="26" rx="13" fill="#2b2a33"/><circle cx="140" cy="71" r="17" fill="#45434e"/><path d="M128 60 L108 46" stroke="#8d8a86" stroke-width="6" stroke-linecap="round"/></g>
      <path d="M12 154 C20 140 78 122 96 116 L116 86 L244 86 C252 86 256 94 256 104 L256 176 C256 184 250 186 242 186 L18 186 C6 186 6 166 12 154 Z" fill="${c}"/><path d="M12 166 L256 166 L256 176 C256 184 250 186 242 186 L18 186 C8 186 8 176 12 166 Z" fill="${shade(c, .72)}"/><path d="M122 96 L240 96 L240 104 L116 104 Z" fill="${shade(c, 1.35)}"/>
      ${[0, 1, 2, 3, 4].map((i) => `<g class="mq-tecla"><path d="M${28 + i * 17} ${150 - i * 7} v12" stroke="#2b2a33" stroke-width="4"/><ellipse cx="${28 + i * 17}" cy="${147 - i * 7}" rx="10" ry="5" fill="#f6efdc" stroke="#2b2a33" stroke-width="2"/></g>`).join('')}</svg>`;
  }
  // Balanza de correos. viewBox 300×210, base en y=206. bz-plato (y), bz-aguja (gira en 150 136); el plato está en y=40
  function balanza(o) {
    o = Object.assign({ w: 300, color: '#7d4a36' }, o); const c = o.color;
    return `<svg width="${o.w}" height="${o.w * .7}" viewBox="0 0 300 210" style="overflow:visible"><g class="bz-plato"><rect x="141" y="44" width="18" height="50" fill="#8d8a86"/><path d="M40 34 L260 34 L246 50 L54 50 Z" fill="#b9b4aa"/><rect x="34" y="28" width="232" height="9" rx="4" fill="#d9d4c8"/></g>
      <path d="M96 84 L204 84 L232 196 L68 196 Z" fill="${c}"/><path d="M176 84 L204 84 L232 196 L196 196 Z" fill="${shade(c, .75)}"/><rect x="54" y="192" width="192" height="15" rx="5" fill="${shade(c, .6)}"/><circle cx="150" cy="136" r="40" fill="#f6efdc" stroke="#b98a3a" stroke-width="6"/>
      <g stroke="#2a2531" stroke-width="3">${[-120, -90, -60, -30, 0, 30, 60, 90, 120].map((a) => `<path d="M150 104 v7" transform="rotate(${a} 150 136)"/>`).join('')}</g><path class="bz-aguja" d="M147 142 L150 108 L153 142 Z" fill="#b8302a"/><circle cx="150" cy="136" r="5" fill="#2a2531"/></svg>`;
  }
  // Paquete de papel kraft con cabuya. mitad: '1' (izquierda) | '2' (derecha) | null (entero). Las mitades encajan una con otra.
  // viewBox entero 400×210; mitad 210×210. El borde roto deja ver las hojas.
  function paquete(o) {
    o = Object.assign({ mitad: null, k: 1, papel: '#c99a62', numero: true }, o); const p = o.papel, d = shade(p, .8), m = o.mitad;
    const num = { 1: 'M88 84 C98 78 104 70 108 60 C110 92 108 124 109 152 M88 154 C102 150 118 152 132 150', 2: 'M78 86 C84 56 128 56 126 88 C124 112 96 128 78 152 C98 148 116 150 134 148' };
    const cab = (x0, x1, y) => `<path d="M${x0} ${y} L${x1} ${y}" stroke="#f1e3c0" stroke-width="7"/><path d="M${x0} ${y + 4} L${x1} ${y + 4}" stroke="#a8875a" stroke-width="2"/>`;
    if (!m) return `<svg width="${400 * o.k}" height="${210 * o.k}" viewBox="0 0 400 210" style="overflow:visible"><path d="M4 26 L26 4 L396 4 L376 26 Z" fill="${shade(p, 1.3)}"/><path d="M376 26 L396 4 L396 184 L376 206 Z" fill="${d}"/><rect x="4" y="26" width="372" height="180" rx="4" fill="${p}"/><path d="M4 26 L76 60 L304 60 L376 26" stroke="${d}" stroke-width="4" fill="none"/>${cab(4, 376, 112)}<path d="M190 26 V206" stroke="#f1e3c0" stroke-width="7"/><path d="M190 112 c-34 -30 -54 -4 -2 2 c52 -8 34 -34 2 -2 l-18 30 M190 112 l20 28" stroke="#f1e3c0" stroke-width="7" fill="none" stroke-linecap="round"/><g transform="translate(296 44)"><rect width="56" height="46" fill="#fbf6e6"/><rect x="5" y="5" width="46" height="36" fill="#a8452f"/><path d="M10 34 L24 18 L34 28 L40 22 L48 34 Z" fill="#f6efdc"/></g></svg>`;
    const iz = m === '1', borde = [4, 24, 44, 62, 84, 104, 126, 146, 168, 188, 206], zig = [0, 14, -6, 12, -2, 16, -8, 10, -4, 12, 2];
    const lado = (x, s) => borde.map((y, i) => `L${x + s * zig[i]} ${y}`).join(' ');
    const X = iz ? 186 : 24, cuerpo = iz ? `M4 8 ${lado(X, 1)} L4 206 Z` : `M206 8 ${lado(X, 1)} L206 206 Z`, hoja = iz ? `M60 16 ${lado(X + 14, 1)} L60 200 Z` : `M150 16 ${lado(X - 14, 1)} L150 200 Z`;
    return `<svg width="${210 * o.k}" height="${210 * o.k}" viewBox="0 0 210 210" style="overflow:visible"><ellipse cx="105" cy="206" rx="104" ry="8" fill="rgba(0,0,0,.22)"/><path d="${hoja}" fill="#fffaf0" stroke="#b9ad92" stroke-width="2"/><path d="${cuerpo}" fill="${p}" stroke="${shade(p, 1.45)}" stroke-width="3"/>${iz ? cab(4, 182, 178) : cab(30, 206, 178)}<path d="${iz ? 'M4 8 L4 206 L22 206 L22 8 Z' : 'M206 8 L206 206 L188 206 L188 8 Z'}" fill="${d}" opacity=".6"/>
      ${o.numero ? `<path d="${num[m]}" stroke="#2a2531" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : ''}</svg>`;
  }
  // Antebrazo suelto con la mano cerrada hacia arriba (el empleado, el editor, un cobrador). viewBox 130×420; la palma en (65, 50).
  // Los dedos van aparte (clase mn-dedos) para ponerlos por encima de lo que agarra.
  function antebrazo(o) {
    o = Object.assign({ w: 130, piel: '#a8775a', manga: '#4a5a6e', dedos: true, largo: 420 }, o); const c = o.piel, d = shade(c, .86);
    return `<svg width="${o.w}" height="${o.w * 420 / 130}" viewBox="0 0 130 420" style="overflow:visible"><path d="M42 78 L90 78 L96 190 L34 190 Z" fill="${c}"/><path d="M26 170 L104 170 L118 ${o.largo} L10 ${o.largo} Z" fill="${o.manga}"/><path d="M84 170 L104 170 L118 ${o.largo} L92 ${o.largo} Z" fill="${shade(o.manga, .78)}"/><rect x="22" y="160" width="86" height="26" rx="8" fill="#f6efdc"/>
      <path d="M26 46 C26 14 104 14 104 46 C106 84 92 100 66 100 C38 100 26 84 26 46 Z" fill="${c}"/>${o.dedos ? `<g class="mn-dedos">${[0, 1, 2, 3].map((i) => `<rect x="${28 + i * 19}" y="${i === 0 || i === 3 ? 22 : 16}" width="18" height="44" rx="9" fill="${i % 2 ? c : shade(c, .94)}" stroke="${d}" stroke-width="1.6"/>`).join('')}<rect x="20" y="56" width="56" height="20" rx="10" fill="${c}" stroke="${d}" stroke-width="1.6" transform="rotate(-8 48 66)"/></g>` : ''}</svg>`;
  }
  /* Libro acostado en perspectiva, de tapa lisa color barro. Se arma centrado en el lomo: (x, y) = centro del lomo, borde lejano.
     Devuelve { el, pop, tapa, abrir(tl,t,d), cerrar(tl,t,d), pasar(tl,t,d) }. pop = contenedor (0,0 = lomo, mitad de la página) para el desplegable.
     o: { x, y, k (escala), abierto, tapa, hoja } ; media página = 330..400 px de ancho y 240 de fondo a escala 1. */
  const PG = { der: '0,0 330,0 400,240 0,240', izq: '0,0 -330,0 -400,240 0,240', alto: '0,0 10,-230 40,-190 0,240', altoI: '0,0 -10,-230 -40,-190 0,240' };
  function libro(parent, o) {
    o = Object.assign({ x: 450, y: 800, k: 1, z: 3, abierto: false, tapa: '#b0583a', hoja: '#fbf3de' }, o);
    const el = h('div', '', parent, `position:absolute;left:${o.x}px;top:${o.y}px;width:0;height:0;z-index:${o.z}`);
    const t = o.tapa, hj = o.hoja, reng = (s) => [40, 76, 112, 148, 184, 214].map((y) => `<path d="M${s * 34} ${y} L${s * (290 + y * .26)} ${y}" stroke="${shade(hj, .86)}" stroke-width="4"/>`).join('');
    const inner = h('div', '', el, `position:absolute;left:0;top:0;transform:scale(${o.k});transform-origin:0 0`);
    inner.innerHTML = `<svg width="1" height="1" style="position:absolute;left:0;top:0;overflow:visible">
      <g class="lb-izq"><path d="M0 -8 L-340 -8 L-416 262 L0 262 Z" fill="${t}"/><path d="M0 240 L-400 240 L-402 256 L0 256 Z" fill="${shade(hj, .8)}"/><polygon points="${PG.izq}" fill="${hj}"/>${reng(-1)}<path d="M0 0 L-46 0 L-56 240 L0 240 Z" fill="${shade(hj, .86)}" opacity=".7"/></g>
      <g class="lb-der"><path d="M0 -8 L340 -8 L416 262 L0 262 Z" fill="${t}"/><path d="M0 240 L400 240 L402 256 L0 256 Z" fill="${shade(hj, .8)}"/><path d="M0 246 L401 246 M0 251 L401 251" stroke="${shade(hj, .66)}" stroke-width="1.5"/><polygon points="${PG.der}" fill="${hj}"/>${reng(1)}<path d="M0 0 L46 0 L56 240 L0 240 Z" fill="${shade(hj, .9)}" opacity=".6"/></g>
      <polygon class="lb-hoja" points="${PG.der}" fill="${shade(hj, 1.3)}" stroke="${shade(hj, .8)}" stroke-width="2" opacity="0"/>
      <g class="lb-cub"><polygon class="lb-tapa" points="${PG.der}" fill="${t}" stroke="${shade(t, .75)}" stroke-width="5" stroke-linejoin="round"/><polygon class="lb-marco" points="22,16 308,16 368,220 22,220" fill="none" stroke="${shade(t, 1.3)}" stroke-width="5"/></g></svg>`;
    const q = (s) => inner.querySelector(s), izq = q('.lb-izq'), tapa = q('.lb-tapa'), marco = q('.lb-marco'), hoja = q('.lb-hoja');
    if (o.abierto) { tapa.style.opacity = 0; marco.style.opacity = 0; } else izq.style.opacity = 0;
    const pop = h('div', '', inner, 'position:absolute;left:0;top:120px;width:0;height:0');
    const W = 185; // corrimiento para que, cerrado, el libro quede centrado en x
    const r = { el, inner, pop, tapa,
      abrir(tl, t0, d = 0.5) {
        tl.set(el, { x: -W * o.k }, 0); tl.to(el, { x: 0, duration: d, ease: 'power2.inOut' }, t0);
        tl.to(marco, { opacity: 0, duration: d * .3 }, t0);
        tl.to(tapa, { attr: { points: PG.alto }, fill: shade(t, .8), duration: d / 2, ease: 'sine.in' }, t0);
        tl.set(izq, { opacity: 1 }, t0 + d * .52);
        tl.to(tapa, { attr: { points: PG.izq }, duration: d / 2, ease: 'sine.out' }, t0 + d / 2);
        tl.to(tapa, { opacity: 0, duration: 0.05 }, t0 + d);
        tl.set(izq, { opacity: 0 }, 0);
      },
      cerrar(tl, t0, d = 0.3) { // la media izquierda vuela y tapa las hojas
        tl.set(tapa, { attr: { points: PG.izq }, opacity: 1, fill: t }, t0); tl.set(izq, { opacity: 0 }, t0 + .02);
        tl.to(tapa, { attr: { points: PG.altoI }, duration: d / 2, ease: 'power2.in' }, t0);
        tl.to(tapa, { attr: { points: PG.der }, duration: d / 2, ease: 'power3.in' }, t0 + d / 2);
        tl.set(marco, { opacity: 1 }, t0 + d);
        tl.to(el, { x: -W * o.k, duration: d, ease: 'power2.inOut' }, t0);
      },
      pasar(tl, t0, d = 0.3) { // una hoja de derecha a izquierda
        tl.set(hoja, { attr: { points: PG.der }, opacity: 1 }, t0);
        tl.to(hoja, { attr: { points: PG.alto }, duration: d / 2, ease: 'sine.in' }, t0);
        tl.to(hoja, { attr: { points: PG.izq }, duration: d / 2, ease: 'sine.out' }, t0 + d / 2);
        tl.set(hoja, { opacity: 0 }, t0 + d + .01);
      } };
    return r;
  }
  // Levanta una pieza desde su base, como un desplegable de papel
  A.brotar = function (tl, el, t, d = 0.38) {
    tl.set(el, { transformOrigin: '50% 100%' }, 0);
    tl.fromTo(el, { scaleY: 0, scaleX: .9 }, { scaleY: 1, scaleX: 1, duration: d, ease: 'back.out(2.2)' }, t);
  };
  // Casa de barro y cañabrava con techo de palma. viewBox w × w*.86. luz:true = ventana y puerta prendidas (clase cb-luz)
  function casaBarro(o) {
    o = Object.assign({ w: 240, cana: '#d09a5e', palma: '#a8843e', luz: false, oscuro: '#4a2f20', seed: 1 }, o); const w = o.w, R = w * .42, H = w * .44, c = o.cana, pa = o.palma, r = rng(o.seed), lz = o.luz ? '#ffd46a' : o.oscuro;
    const varas = Array.from({ length: 11 }, (_, i) => `<path d="M${w * (.09 + i * .082)} ${R} V${R + H * .62}" stroke="${shade(c, .82)}" stroke-width="${w * .012}"/>`).join('');
    const hojas = Array.from({ length: 20 }, (_, i) => `<path d="M${w * (-.05 + i * .058)} ${R + 8} L${w * (.2 + i * .032)} ${R * .12}" stroke="${shade(pa, i % 2 ? .78 : 1.18)}" stroke-width="${w * .012}" opacity=".7"/>`).join('');
    const flecos = Array.from({ length: 24 }, (_, i) => `L${w * (1.08 - i * .05)} ${R + w * (i % 2 ? .015 : .055 + r() * .02)}`).join(' ');
    return `<svg width="${w}" height="${R + H}" viewBox="0 0 ${w} ${R + H}" style="overflow:visible"><rect x="${w * .07}" y="${R - 4}" width="${w * .86}" height="${H + 4}" fill="${c}"/>${varas}<path d="M${w * .07} ${R + H * .6} H${w * .93} V${R + H} H${w * .07} Z" fill="${shade(c, .88)}"/><path d="M${w * .8} ${R} H${w * .93} V${R + H} H${w * .8} Z" fill="${shade(c, .7)}" opacity=".55"/>
      <rect x="${w * .2}" y="${R + H * .26}" width="${w * .18}" height="${H * .74}" fill="${lz}"/><rect x="${w * .56}" y="${R + H * .3}" width="${w * .2}" height="${H * .3}" fill="${lz}"/><path d="M${w * .66} ${R + H * .3} V${R + H * .6} M${w * .56} ${R + H * .45} H${w * .76}" stroke="${shade(c, .6)}" stroke-width="${w * .016}"/><g fill="none" stroke="${shade(c, .6)}" stroke-width="${w * .02}"><rect x="${w * .2}" y="${R + H * .26}" width="${w * .18}" height="${H * .74}"/><rect x="${w * .56}" y="${R + H * .3}" width="${w * .2}" height="${H * .3}"/></g>
      ${o.luz ? `<g class="cb-luz" fill="#ffd46a" opacity=".22"><circle cx="${w * .66}" cy="${R + H * .45}" r="${w * .24}"/><circle cx="${w * .29}" cy="${R + H * .6}" r="${w * .22}"/></g>` : ''}
      <path d="M${w * -.08} ${R + 10} L${w * .2} ${R * .1} Q${w * .5} ${R * -.02} ${w * .8} ${R * .1} L${w * 1.08} ${R + 10} ${flecos} Z" fill="${pa}"/>${hojas}<path d="M${w * .18} ${R * .12} Q${w * .5} ${R * -.04} ${w * .82} ${R * .12}" stroke="${shade(pa, .62)}" stroke-width="${w * .035}" fill="none" stroke-linecap="round"/></svg>`;
  }
  /* Macondo del canal: pueblo de barro y cañabrava junto a un río claro, con su árbol macondo. Diseño propio.
     hora: 'amanecer' | 'dia' | 'noche' | 'lluvia'. Pensado para una capa de 1280×1920 con left:-100.
     Devuelve { cielo, lejos, pueblo, rio, casas:[div], arbol, brillos }: capas sueltas para el parallax. Piso de las casas en y≈950; río desde y≈1060. */
  const MC = {
    amanecer: { c: ['#ee8f63', '#ffc983', '#fff0c8'], sierra: '#9a8aa0', cerro: '#8fa36a', pasto: '#86b54c', pasto2: '#5f9440', agua: '#57bfc6', brillo: '#e9fff6', cana: '#d09a5e', palma: '#a8843e', hoja: '#4f9a3a' },
    dia: { c: ['#3fa9e0', '#93d8ee', '#f2f8d8'], sierra: '#7fa3bf', cerro: '#7fae5a', pasto: '#8cc04a', pasto2: '#5f9c3c', agua: '#46b9c9', brillo: '#e9fff6', cana: '#d6a062', palma: '#b08c42', hoja: '#4f9a3a' },
    noche: { c: ['#0f1838', '#24336a', '#4a5a94'], sierra: '#2a3866', cerro: '#24375a', pasto: '#2f5350', pasto2: '#22403f', agua: '#2f6288', brillo: '#a9c9ee', cana: '#8a6a5a', palma: '#5a4c48', hoja: '#2c5a44' },
    lluvia: { c: ['#566876', '#7f929e', '#a7b6bc'], sierra: '#738692', cerro: '#718a80', pasto: '#6f9078', pasto2: '#587663', agua: '#7a9cab', brillo: '#d6e6ea', cana: '#a08d7c', palma: '#7d766a', hoja: '#4f7a5c' },
  };
  let mcN = 0;
  function pueblo(parent, hora, o = {}) {
    const P = MC[hora], id = 'mc' + (++mcN), cap = (html) => { const d = h('div', '', parent, 'position:absolute;isolation:isolate;left:0;top:0;width:1280px;height:1920px'); d.innerHTML = `<svg width="1280" height="1920" viewBox="0 0 1280 1920" style="overflow:visible">${html}</svg>`; return d; };
    const r = rng(17), noche = hora === 'noche';
    const astro = noche ? `<circle cx="930" cy="250" r="150" fill="#dfe8ff" opacity=".13"/><circle cx="930" cy="250" r="62" fill="#fdf6d8"/><circle cx="910" cy="238" r="10" fill="#e6dfbf"/><circle cx="948" cy="270" r="7" fill="#e6dfbf"/>${Array.from({ length: 46 }, () => `<circle cx="${r() * 1280}" cy="${r() * 760}" r="${1 + r() * 2}" fill="#fff" opacity="${.4 + r() * .6}"/>`).join('')}`
      : hora === 'amanecer' ? `<circle cx="820" cy="800" r="300" fill="#fff3c4" opacity=".4"/><circle cx="820" cy="800" r="90" fill="#fff7d6"/>` : hora === 'dia' ? `<circle cx="1020" cy="230" r="150" fill="#fff6c8" opacity=".35"/><circle cx="1020" cy="230" r="74" fill="#fff6c8"/>` : '';
    const nube = (x, y, k, f) => `<g transform="translate(${x} ${y}) scale(${k})" fill="${f}"><ellipse cx="0" cy="0" rx="150" ry="34"/><ellipse cx="-40" cy="-26" rx="70" ry="42"/><ellipse cx="46" cy="-18" rx="62" ry="34"/></g>`;
    const nubes = noche ? nube(300, 200, .9, 'rgba(150,170,220,.22)') : hora === 'lluvia' ? [[120, 120, 2], [560, 70, 2.4], [1010, 140, 2.1], [330, 260, 1.4], [860, 290, 1.5]].map((n) => nube(n[0], n[1], n[2], n[2] > 2 ? '#4b5b68' : '#5f717e')).join('') : nube(270, 210, 1, 'rgba(255,255,255,.85)') + nube(720, 130, .8, 'rgba(255,255,255,.7)');
    const cielo = cap(`<defs><linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.c[0]}"/><stop offset=".3" stop-color="${P.c[1]}"/><stop offset=".48" stop-color="${P.c[2]}"/></linearGradient></defs><rect x="-200" y="-200" width="1680" height="2320" fill="url(#${id}c)"/>${astro}<g class="mc-nubes">${nubes}</g>`);
    const lejos = cap(`<path d="M-100 860 L120 730 L230 770 L420 640 L520 700 L640 610 L760 700 L860 660 L1040 770 L1180 730 L1400 850 L1400 960 L-100 960 Z" fill="${P.sierra}"/><path d="M420 640 L470 670 L440 682 L418 668 L392 684 L378 670 Z M640 610 L700 655 L668 664 L646 648 L616 668 L592 648 Z" fill="${noche ? '#8d9cc8' : '#fbfdff'}" opacity=".9"/>
      <path d="M-100 880 C100 800 260 850 420 820 C600 790 760 850 940 812 C1120 780 1240 830 1400 810 L1400 980 L-100 980 Z" fill="${P.cerro}"/>`);
    const suelo = cap(`<path d="M-100 900 C150 876 420 896 680 884 C960 872 1180 896 1400 884 L1400 2000 L-100 2000 Z" fill="${P.pasto}"/><path d="M-100 975 C200 955 500 990 800 968 C1050 952 1250 984 1400 970 L1400 2000 L-100 2000 Z" fill="${shade(P.pasto, .92)}"/><path d="M300 930 C420 960 520 1000 560 1080 L760 1080 C700 1000 600 950 470 920 Z" fill="${shade(P.cana, noche ? .7 : 1.25)}" opacity=".75"/>`);
    const planta = (svg, x, y, k, z) => poner(suelo, svg, x, y, k, z);
    const mata = (x, y, k, seed) => planta(banano({ h: 420, seed, hoja: P.hoja, tallo: shade(P.pasto, .86), fruta: noche ? '#4f7a4a' : '#8fbf3f' }), x, y, k, 1);
    mata(1010, 925, .62, 3); mata(690, 905, .45, 5);
    const arbol = planta(macondo({ h: 600, tronco: noche ? '#8d97ac' : '#bcbfb6', hoja: P.hoja, luz: shade(P.hoja, 1.3) }), 190, 962, .5, 2);
    const casas = [[350, 918, .62, 1], [840, 918, .66, 2], [560, 930, .78, 3], [1080, 962, .95, 4], [760, 968, .9, 5]].map(([x, y, k, s]) => planta(casaBarro({ w: 250, cana: s % 2 ? P.cana : shade(P.cana, 1.16), palma: P.palma, luz: o.luz != null ? o.luz : noche, oscuro: noche ? '#2a2230' : '#4a2f20', seed: s }), x, y, k, 2));
    const orilla = 'M-100 1072 C120 1030 330 1094 560 1066 C800 1036 980 1096 1400 1044';
    const rio = cap(`<defs><linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(P.agua, 1.35)}"/><stop offset=".22" stop-color="${P.agua}"/><stop offset="1" stop-color="${shade(P.agua, .62)}"/></linearGradient></defs><path d="${orilla} L1400 2000 L-100 2000 Z" fill="url(#${id}a)"/><path d="${orilla}" stroke="${shade(P.cana, noche ? .8 : 1.45)}" stroke-width="22" fill="none"/><path d="${orilla}" transform="translate(0 15)" stroke="${P.brillo}" stroke-width="6" fill="none" opacity=".75"/>
      <g class="mc-brillo" stroke="${P.brillo}" stroke-width="6" stroke-linecap="round" fill="none" opacity=".6">${Array.from({ length: 26 }, (_, i) => { const y = 1130 + i * 30 + r() * 14, x = r() * 1200, w = 30 + (y - 1100) * .1 + r() * 40; return `<path d="M${x} ${y} q${w / 4} -9 ${w / 2} 0 t${w / 2} 0"/>`; }).join('')}</g>
      <g fill="${noche ? '#4a5878' : '#e9e4d4'}"><ellipse cx="210" cy="1136" rx="46" ry="20"/><ellipse cx="268" cy="1148" rx="30" ry="14" fill="${noche ? '#3d4a68' : '#cfc9b8'}"/><ellipse cx="990" cy="1126" rx="54" ry="22"/><ellipse cx="930" cy="1142" rx="28" ry="13" fill="${noche ? '#3d4a68' : '#cfc9b8'}"/></g>`);
    poner(rio, juncos({ w: 260, h: 300, seed: 8, color: shade(P.hoja, 1.1), oscuro: shade(P.hoja, .7) }), 110, 1940, 1.5, 2);
    poner(rio, juncos({ w: 260, h: 260, seed: 9, color: shade(P.hoja, 1.1), oscuro: shade(P.hoja, .7) }), 1170, 1940, 1.6, 2);
    return { cielo, lejos, suelo, rio, casas, arbol, brillo: rio.querySelector('.mc-brillo'), nubes: cielo.querySelector('.mc-nubes') };
  }
  // Los fundadores, siempre con la misma ropa: José Arcadio (barba, camisa remangada, abarcas) y Úrsula (pañoleta, falda amplia, llaves)
  function joseArcadio(parent, o) {
    const p = persona(parent, Object.assign({ piel: 'trigueña', pelo: { tipo: 'corto', color: 'negro' }, ropa: { tipo: 'liso', color: '#f3ead2', manga: 'corta' }, pantalon: '#a98a5c', calzado: 'sandalia', ojosVivos: true }, o));
    const v = p.opts.vista, b = v === 'perfil' ? 'left:14px;width:23px;clip-path:polygon(0 0,34% 34%,100% 34%,100% 70%,80% 100%,30% 92%)' : 'left:3px;width:34px;clip-path:polygon(0 0,14% 36%,30% 46%,70% 46%,86% 36%,100% 0,96% 66%,66% 100%,34% 100%,4% 66%)';
    const bar = h('div', '', p.rasgos, `${b};top:22px;height:26px;background:#231b17`); p.rasgos.insertBefore(bar, p.rasgos.firstChild);
    if (p.boca) p.bocaTrazo.setAttribute('stroke', '#d99a80');
    return p;
  }
  function ursula(parent, o) {
    const p = persona(parent, Object.assign({ piel: 'media', pelo: { tipo: 'cola', color: '#2b1a12' }, ropa: { tipo: 'liso', color: '#fbf3df', manga: 'larga' }, falda: { color: '#b5473a', largo: 118 }, calzado: 'sandalia', ojosVivos: true }, o));
    partido(p); // pelo oscuro a la vista y, encima, pañuelo azul de pepitas con su nudo
    const fr = p.opts.vista === 'frente', id = 'pn' + (++mcN), pa = fr ? 'M-1 11 C-4 -3 8 -8 20 -8 C32 -8 44 -3 41 11 C34 3 28 0 20 0 C12 0 6 3 -1 11 Z' : 'M-3 25 C-7 2 6 -8 21 -8 C32 -8 38 -3 38 5 C30 -1 21 0 15 6 C9 12 7 20 5 29 Z', nu = fr ? [39, 9, 24] : [-2, 27, 0];
    h('div', '', p.cabeza, 'left:0;top:0;width:40px;height:48px').innerHTML = `<svg width="40" height="48" viewBox="0 0 40 48" style="overflow:visible"><defs><pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#2f7f96"/><circle cx="2" cy="2" r="1.3" fill="#fbf3df"/><circle cx="6" cy="6" r="1.3" fill="#fbf3df"/></pattern></defs><g transform="translate(${nu[0]} ${nu[1]}) rotate(${fr ? -28 : 14})"><path d="M0 0 L-9 13 L-2 12 L0 18 L6 14 Z" fill="#25677a"/><circle r="4.6" fill="#2f7f96" stroke="#25677a" stroke-width="1.4"/></g><path d="${pa}" fill="url(#${id})"/></svg>`;
    const ll = h('div', '', p.pj, `left:${p.opts.vista === 'frente' ? 74 : 70}px;top:122px;width:14px;height:24px`); // llaves a la cintura
    ll.innerHTML = '<svg width="14" height="24" viewBox="0 0 14 24" style="overflow:visible"><circle cx="7" cy="5" r="4.5" fill="none" stroke="#e8c25a" stroke-width="2"/><path d="M5 9 L2 20 l3 1 M8 9 L10 22 l3 -1" stroke="#e8c25a" stroke-width="2.4" fill="none"/></svg>';
    p.llaves = ll; return p;
  }
  // ================= 05-origen-guerrillas: radio, rancho, Bogotá 1948, mapas, velas, balanza y paz =================
  let n05 = 0;
  // Radio de tubos de capilla (años 40): mueble de madera con arco, tela del parlante, calado y dial que se enciende.
  // viewBox 260×300, base en y=300. Clases: rd-dial (opacity = encendido), rd-halo (resplandor), rd-aguja.
  function radio(o) {
    o = Object.assign({ madera: '#7a4a2a', dial: '#d89a48' }, o); const m = o.madera, id = 'rd' + (++n05);
    const arcos = [70, 100, 130, 160, 190].map((x) => `<path d="M${x - 9} 188 V96 Q${x} 74 ${x + 9} 96 V188" fill="none" stroke="${shade(m, .8)}" stroke-width="7"/>`).join('');
    return `<svg width="260" height="300" viewBox="0 0 260 300" style="overflow:visible"><defs><radialGradient id="${id}h"><stop offset="0" stop-color="${o.dial}" stop-opacity=".55"/><stop offset="1" stop-color="${o.dial}" stop-opacity="0"/></radialGradient></defs>
      <ellipse class="rd-halo" cx="130" cy="222" rx="190" ry="120" fill="url(#${id}h)" opacity="0"/>
      <path d="M16 296 L16 120 C16 40 78 8 130 8 C182 8 244 40 244 120 L244 296 Z" fill="${m}"/>
      <path d="M16 296 L16 120 C16 40 78 8 130 8 L130 296 Z" fill="${shade(m, 1.12)}" opacity=".5"/>
      <path d="M44 196 L44 112 C44 62 90 36 130 36 C170 36 216 62 216 112 L216 196 Z" fill="${shade(m, .7)}"/>
      <path d="M54 190 L54 114 C54 70 94 46 130 46 C166 46 206 70 206 114 L206 190 Z" fill="#b39566"/>
      <path d="M54 190 L54 114 C54 70 94 46 130 46 C166 46 206 70 206 114 L206 190 Z" fill="none" stroke="${shade(m, .85)}" stroke-width="4"/>${arcos}
      <rect x="64" y="206" width="132" height="34" rx="8" fill="${shade(m, .6)}"/>
      <rect class="rd-dial" x="70" y="211" width="120" height="24" rx="5" fill="${o.dial}" opacity="0"/>
      <g stroke="#3a2614" stroke-width="1.6" opacity=".7">${[82, 98, 114, 130, 146, 162, 178].map((x) => `<line x1="${x}" y1="214" x2="${x}" y2="220"/>`).join('')}</g>
      <line class="rd-aguja" x1="116" y1="212" x2="116" y2="234" stroke="#7a1f14" stroke-width="2.6"/>
      <circle cx="76" cy="266" r="13" fill="${shade(m, .55)}"/><circle cx="76" cy="266" r="8" fill="#d9c9a2"/><circle cx="184" cy="266" r="13" fill="${shade(m, .55)}"/><circle cx="184" cy="266" r="8" fill="#d9c9a2"/>
      <circle cx="130" cy="266" r="6" fill="${shade(m, .55)}"/>
      <rect x="10" y="290" width="240" height="10" rx="3" fill="${shade(m, .6)}"/></svg>`;
  }
  // Vela de cebo en su platico. viewBox 60×130, base en y=130. Clases: ve-llama (gira en 30 36), ve-halo.
  function vela(o) {
    o = Object.assign({ cera: '#efe6cf', luz: '#f3dca0', h: 70 }, o); const id = 'vl' + (++n05), top = 120 - o.h;
    return `<svg width="60" height="130" viewBox="0 0 60 130" style="overflow:visible"><defs><radialGradient id="${id}"><stop offset="0" stop-color="${o.luz}" stop-opacity=".5"/><stop offset="1" stop-color="${o.luz}" stop-opacity="0"/></radialGradient></defs>
      <circle class="ve-halo" cx="30" cy="${top - 14}" r="70" fill="url(#${id})"/>
      <ellipse cx="30" cy="124" rx="28" ry="6" fill="#8d8a82"/><ellipse cx="30" cy="121" rx="24" ry="5" fill="#b3afa5"/>
      <rect x="19" y="${top}" width="22" height="${o.h}" rx="3" fill="${o.cera}"/><rect x="33" y="${top}" width="8" height="${o.h}" fill="${shade(o.cera, .86)}"/>
      <path d="M19 ${top + 4} q4 14 0 22 q-3 -10 0 -22z" fill="${shade(o.cera, 1.05)}"/>
      <line x1="30" y1="${top}" x2="30" y2="${top - 6}" stroke="#2a2018" stroke-width="2"/>
      <path class="ve-llama" d="M30 ${top - 30} C36 ${top - 20} 37 ${top - 10} 30 ${top - 4} C23 ${top - 10} 24 ${top - 20} 30 ${top - 30} Z" fill="${o.luz}"/>
      <path d="M30 ${top - 18} C33 ${top - 13} 33 ${top - 8} 30 ${top - 6} C27 ${top - 8} 27 ${top - 13} 30 ${top - 18} Z" fill="#fff8e6"/></svg>`;
  }
  // Sombrero de paja colgado de un clavo, visto de frente. viewBox 160×90 (clavo en 80,4).
  function sombreroColgado(o) {
    o = Object.assign({ color: '#d9c48e', cinta: '#2a2420' }, o); const c = o.color;
    return `<svg width="160" height="90" viewBox="0 0 160 90" style="overflow:visible"><circle cx="80" cy="4" r="4" fill="#4a4038"/>
      <path d="M50 52 C50 22 60 8 80 8 C100 8 110 22 110 52 Z" fill="${c}"/><path d="M84 8 C100 10 110 22 110 52 L92 52 C96 30 92 16 84 8Z" fill="${shade(c, .85)}"/>
      <rect x="50" y="42" width="60" height="9" fill="${o.cinta}"/>
      <ellipse cx="80" cy="56" rx="78" ry="20" fill="${c}"/><ellipse cx="80" cy="54" rx="40" ry="8" fill="${shade(c, .75)}"/>
      <path d="M2 56 C30 72 130 72 158 56 C150 68 120 78 80 78 C40 78 10 68 2 56Z" fill="${shade(c, .82)}"/>
      <g stroke="${shade(c, .7)}" stroke-width="1.2" opacity=".5" fill="none"><ellipse cx="80" cy="56" rx="64" ry="15"/><ellipse cx="80" cy="56" rx="52" ry="12"/></g></svg>`;
  }
  // Palma de cera del Quindío (Ceroxylon): tronco altísimo, claro y anillado, copa pequeña de hojas que cuelgan.
  // viewBox 160×h, base en y=h. sil: un solo color (silueta lejana).
  function palmaCera(o) {
    o = Object.assign({ h: 600, tronco: '#cfc8b8', hoja: '#56704f', seed: 2, sil: null }, o);
    const H = o.h, r = rng(o.seed), tr = o.sil || o.tronco, ho = o.sil || o.hoja, hs = [];
    const anillos = o.sil ? '' : Array.from({ length: Math.floor((H - 60) / 16) }, (_, i) => `<line x1="73" y1="${60 + i * 16}" x2="87" y2="${60 + i * 16}" stroke="${shade(tr, .78)}" stroke-width="1.5" opacity=".6"/>`).join('');
    for (let i = 0; i < 12; i++) {
      const a = (-178 + i * 16 + (r() - 0.5) * 10) * Math.PI / 180, L = 62 + r() * 28, cx = 80 + Math.cos(a) * L, cos = Math.abs(Math.cos(a));
      const ex = 80 + Math.cos(a) * L * 1.1, ey = 30 + Math.sin(a) * L * 0.55 + cos * L * 0.75;
      const d = `M80 32 Q${cx} ${30 + Math.sin(a) * L * 0.8 - 8} ${ex} ${ey}`;
      hs.push(`<path d="${d}" stroke="${ho}" stroke-width="15" stroke-dasharray="2 2.6" fill="none" opacity=".9"/><path d="${d}" stroke="${o.sil || shade(ho, .75)}" stroke-width="3" fill="none"/>`);
    }
    return `<svg width="160" height="${H}" viewBox="0 0 160 ${H}" style="overflow:visible">
      <path d="M72 ${H} L75 36 L85 36 L88 ${H} Z" fill="${tr}"/>${anillos}
      <path d="M78 40 C60 70 62 110 66 140 M84 40 C100 74 98 104 94 132" stroke="${o.sil || '#8a7a5a'}" stroke-width="4" fill="none" opacity=".8"/>
      ${hs.join('')}<ellipse cx="80" cy="44" rx="7" ry="16" fill="${o.sil || shade(ho, 1.15)}"/></svg>`;
  }
  // Moriche (Mauritia flexuosa) de los Llanos: tronco recto y copa de hojas en abanico. Silueta, viewBox 200×h.
  function moriche(o) {
    o = Object.assign({ h: 360, color: '#3a3026', seed: 4 }, o); const H = o.h, c = o.color, r = rng(o.seed), hs = [];
    for (let i = 0; i < 9; i++) {
      const a = (-170 + i * 20 + (r() - 0.5) * 8) * Math.PI / 180, L = 70 + r() * 20, ex = 100 + Math.cos(a) * L, ey = 40 + Math.sin(a) * L * 0.7 + Math.abs(Math.cos(a)) * 30;
      const rad = 22 + r() * 8, ang = Math.atan2(ey - 40, ex - 100) * 57.3;
      hs.push(`<path d="M100 40 Q${100 + Math.cos(a) * L * 0.5} ${40 + Math.sin(a) * L * 0.6} ${ex} ${ey}" stroke="${c}" stroke-width="3" fill="none"/>
        <path d="M${ex} ${ey} m0 0 l${rad} -${rad * 0.4} a${rad} ${rad} 0 0 1 -${rad * 0.2} ${rad * 1.3} z" transform="rotate(${ang - 20} ${ex} ${ey})" fill="${c}"/>`);
    }
    return `<svg width="200" height="${H}" viewBox="0 0 200 ${H}" style="overflow:visible"><path d="M95 ${H} L97 40 L103 40 L105 ${H}Z" fill="${c}"/>${hs.join('')}</svg>`;
  }
  // Rancho de bahareque con techo de paja: paredes pañetadas con parches donde se ve la caña y el barro.
  // viewBox w×(0.92w), base en y=0.92w. luz: puerta y ventana con lámpara adentro (de noche).
  function rancho(o) {
    o = Object.assign({ w: 260, pared: '#d8cab0', barro: '#9c7b58', paja: '#8a7350', puerta: '#3e2c1f', luz: false, seed: 3 }, o);
    const w = o.w, H = w * 0.92, techo = w * 0.42, r = rng(o.seed), p = o.pared, pj = o.paja;
    const parches = [[0.1, 0.62, 0.16, 0.12], [0.66, 0.78, 0.2, 0.1], [0.42, 0.55, 0.1, 0.08]].map(([x, y, pw, ph]) => {
      const X = w * x, Y = H * y, W = w * pw, Hh = H * ph;
      return `<path d="M${X} ${Y + Hh * .2} L${X + W * .3} ${Y} L${X + W} ${Y + Hh * .1} L${X + W * .9} ${Y + Hh} L${X + W * .1} ${Y + Hh * .9} Z" fill="${o.barro}"/>
        <g stroke="${shade(o.barro, .7)}" stroke-width="2">${[0.25, 0.5, 0.75].map((f) => `<line x1="${X + W * f}" y1="${Y + 2}" x2="${X + W * f}" y2="${Y + Hh - 2}"/>`).join('')}<line x1="${X + 3}" y1="${Y + Hh * .5}" x2="${X + W - 3}" y2="${Y + Hh * .5}"/></g>`;
    }).join('');
    const luz = o.luz ? '#e9c37a' : o.puerta;
    const paja = Array.from({ length: 30 }, (_, i) => { const x = -w * 0.1 + i * w * 1.2 / 29; return `<line x1="${w / 2 + (x - w / 2) * 0.3}" y1="${H - techo - w * 0.36 + 6}" x2="${x + (r() - .5) * 6}" y2="${H - w * 0.5 + 8 + r() * 6}" stroke="${shade(pj, .8 + r() * .3)}" stroke-width="2.4" opacity=".7"/>`; }).join('');
    const yb = H - w * 0.5; // alero
    return `<svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" style="overflow:visible">
      <rect x="${w * 0.05}" y="${yb - 6}" width="${w * 0.9}" height="${w * 0.5 + 6}" fill="${p}"/>${parches}
      <rect x="${w * 0.05}" y="${H - 14}" width="${w * 0.9}" height="14" fill="${shade(p, .72)}"/>
      <rect x="${w * 0.05}" y="${yb}" width="8" height="${w * 0.5}" fill="#5a4330"/><rect x="${w * 0.95 - 8}" y="${yb}" width="8" height="${w * 0.5}" fill="#5a4330"/>
      ${o.luz ? `<rect x="${w * 0.2 - 30}" y="${H - w * 0.34 - 30}" width="${w * 0.18 + 60}" height="${w * 0.34 + 30}" fill="${luz}" opacity=".18"/>` : ''}
      <rect x="${w * 0.2}" y="${H - w * 0.34}" width="${w * 0.18}" height="${w * 0.34}" fill="${luz}"/>
      <rect x="${w * 0.62}" y="${yb + w * 0.12}" width="${w * 0.16}" height="${w * 0.12}" fill="${luz}"/><g stroke="#4a3626" stroke-width="3"><line x1="${w * 0.7}" y1="${yb + w * 0.12}" x2="${w * 0.7}" y2="${yb + w * 0.24}"/></g>
      <path d="M${-w * 0.1} ${yb + 10} L${w / 2} ${yb - techo} L${w * 1.1} ${yb + 10} Z" fill="${pj}"/>
      <path d="M${-w * 0.1} ${yb + 10} L${w / 2} ${yb - techo} L${w / 2} ${yb + 10} Z" fill="${shade(pj, 1.1)}" opacity=".6"/>${paja}
      <path d="M${-w * 0.1} ${yb + 10} ${Array.from({ length: 16 }, (_, i) => `L${-w * 0.1 + (i + 0.5) * w * 1.2 / 16} ${yb + 18 + (i % 2) * 6} L${-w * 0.1 + (i + 1) * w * 1.2 / 16} ${yb + 10}`).join(' ')} Z" fill="${shade(pj, .7)}"/></svg>`;
  }
  // Cerca de guadua: postes con nudos y dos varas. viewBox w×h, base en y=h.
  function cercaGuadua(o) {
    o = Object.assign({ w: 400, h: 90, n: 5, color: '#b3a058' }, o); const { w, h: H, n, color: c } = o; const ps = [];
    for (let i = 0; i < n; i++) { const x = 6 + i * (w - 12) / (n - 1); ps.push(`<rect x="${x - 6}" y="0" width="12" height="${H}" rx="3" fill="${c}"/><g stroke="${shade(c, .7)}" stroke-width="2"><line x1="${x - 6}" y1="${H * .3}" x2="${x + 6}" y2="${H * .3}"/><line x1="${x - 6}" y1="${H * .65}" x2="${x + 6}" y2="${H * .65}"/></g>`); }
    const vara = (y) => `<rect x="0" y="${y}" width="${w}" height="9" rx="4" fill="${shade(c, 1.08)}"/><g stroke="${shade(c, .72)}" stroke-width="2">${Array.from({ length: Math.floor(w / 70) }, (_, i) => `<line x1="${40 + i * 70}" y1="${y}" x2="${40 + i * 70}" y2="${y + 9}"/>`).join('')}</g>`;
    return `<svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" style="overflow:visible">${vara(H * .22)}${vara(H * .55)}${ps.join('')}</svg>`;
  }
  // Cerca de alambre de púas sobre postes de madera. viewBox w×h, base en y=h. Clase ca-hilos (vibra con el viento).
  function cercaAlambre(o) {
    o = Object.assign({ w: 600, h: 120, n: 5, hilos: 3, poste: '#6e6050', alambre: '#3a3532' }, o); const { w, h: H, n } = o; const ps = [], hs = [];
    for (let i = 0; i < n; i++) { const x = 8 + i * (w - 16) / (n - 1); ps.push(`<path d="M${x - 7} ${H} L${x - 6} 4 L${x + 5} 0 L${x + 7} ${H} Z" fill="${o.poste}"/><path d="M${x + 1} 4 L${x + 7} ${H} L${x + 3} ${H} Z" fill="${shade(o.poste, .75)}"/>`); }
    for (let k = 0; k < o.hilos; k++) {
      const y = H * (0.18 + k * 0.24); let d = `M0 ${y}`, b = '';
      for (let i = 0; i < n - 1; i++) { const x0 = 8 + i * (w - 16) / (n - 1), x1 = 8 + (i + 1) * (w - 16) / (n - 1); d += ` Q${(x0 + x1) / 2} ${y + 7} ${x1} ${y}`; for (let j = 1; j < 5; j++) { const bx = x0 + (x1 - x0) * j / 5, by = y + 7 * (1 - Math.pow(2 * j / 5 - 1, 2)) * 0.5; b += `<path d="M${bx - 4} ${by - 4} L${bx + 4} ${by + 4} M${bx + 4} ${by - 4} L${bx - 4} ${by + 4}" stroke="${o.alambre}" stroke-width="1.6"/>`; } }
      hs.push(`<path d="${d}" stroke="${o.alambre}" stroke-width="2.2" fill="none"/>${b}`);
    }
    return `<svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" style="overflow:visible">${ps.join('')}<g class="ca-hilos">${hs.join('')}</g></svg>`;
  }
  // Lámpara de petróleo (de caperuza) para llevar en la mano. viewBox 40×72; el aro de arriba (20,3) es el punto de la palma.
  // Clases: lp-llama, lp-halo.
  function lampara(o) {
    o = Object.assign({ luz: '#f2d08a', metal: '#5f5d52' }, o); const id = 'lp' + (++n05);
    return `<svg width="40" height="72" viewBox="0 0 40 72" style="overflow:visible"><defs><radialGradient id="${id}"><stop offset="0" stop-color="${o.luz}" stop-opacity=".6"/><stop offset="1" stop-color="${o.luz}" stop-opacity="0"/></radialGradient></defs>
      <circle class="lp-halo" cx="20" cy="34" r="95" fill="url(#${id})"/>
      <path d="M12 12 C12 -2 28 -2 28 12" stroke="${o.metal}" stroke-width="2.6" fill="none"/>
      <path d="M10 14 h20 l-3 6 h-14z" fill="${o.metal}"/>
      <path d="M12 20 C4 30 6 44 13 48 h14 C34 44 36 30 28 20 Z" fill="#f6ecd0" opacity=".55"/>
      <path class="lp-llama" d="M20 26 C24 33 24 39 20 43 C16 39 16 33 20 26 Z" fill="${o.luz}"/>
      <rect x="8" y="48" width="24" height="16" rx="5" fill="${o.metal}"/><rect x="6" y="62" width="28" height="5" rx="2" fill="${shade(o.metal, .7)}"/></svg>`;
  }
  // Jinete llanero lejano, en silueta: caballo criollo y sombrero de ala ancha, sin armas. viewBox 220×190, cascos en y=188.
  function jineteLlanero(o) {
    o = Object.assign({ color: '#2b2420' }, o); const c = o.color;
    return `<svg width="220" height="190" viewBox="0 0 220 190" style="overflow:visible"><g fill="${c}">
      <path d="M48 80 C60 66 120 66 150 70 C160 60 170 44 182 32 L188 24 L193 31 C203 38 214 52 218 62 C219 68 212 72 204 70 C196 66 188 62 178 64 C172 76 166 88 160 100 C158 108 150 112 140 112 L70 112 C56 112 44 104 42 94 Z"/>
      <path d="M140 106 L136 186 L145 186 L150 108 Z M152 104 L158 184 L166 184 L161 102 Z M58 104 L50 186 L59 186 L68 108 Z M72 106 L74 188 L83 188 L83 108 Z"/>
      <path d="M44 84 C30 92 26 120 30 142 C36 132 40 112 50 92 Z"/>
      <path d="M92 72 L90 42 C90 34 106 34 108 42 L110 72 Z"/><circle cx="99" cy="31" r="7.5"/>
      <ellipse cx="99" cy="25" rx="21" ry="4.2"/><path d="M90 25 L93 14 L105 14 L108 25 Z"/>
      <path d="M95 70 L90 100 L97 114 L105 112 L100 98 L106 72 Z"/><path d="M104 44 L128 62 L132 57 L109 40 Z"/></g>
      <line x1="130" y1="60" x2="186" y2="48" stroke="${c}" stroke-width="1.5"/></svg>`;
  }
  // Tranvía de Bogotá (1948), rojo y crema, con trole al cable. viewBox 640×330, rieles en y=322.
  function tranvia(o) {
    o = Object.assign({ rojo: '#9c2f28', crema: '#efe2c2' }, o); const R = o.rojo, C = o.crema;
    const vent = Array.from({ length: 8 }, (_, i) => `<rect x="${44 + i * 68}" y="104" width="54" height="56" rx="4" fill="#3c4348"/><path d="M${48 + i * 68} 108 l18 0 l-18 30z" fill="#9aa4a8" opacity=".35"/>`).join('');
    return `<svg width="640" height="330" viewBox="0 0 640 330" style="overflow:visible">
      <line x1="-400" y1="-58" x2="1100" y2="-62" stroke="#2c2a28" stroke-width="2.5"/>
      <line x1="430" y1="64" x2="520" y2="-60" stroke="#2c2a28" stroke-width="4"/><circle cx="520" cy="-60" r="5" fill="#2c2a28"/>
      <path d="M30 80 C30 66 40 60 60 60 L590 60 C612 60 622 68 622 84 Z" fill="#5b4a3e"/>
      <rect x="20" y="80" width="604" height="92" fill="${C}"/>${vent}
      <rect x="20" y="168" width="604" height="12" fill="${shade(C, .85)}"/>
      <path d="M20 180 H624 V280 C624 290 616 296 604 296 H40 C28 296 20 290 20 280 Z" fill="${R}"/>
      <path d="M20 250 H624 V280 C624 290 616 296 604 296 H40 C28 296 20 290 20 280 Z" fill="${shade(R, .78)}"/>
      <rect x="560" y="196" width="40" height="80" rx="3" fill="${shade(R, .7)}"/><circle cx="612" cy="226" r="9" fill="#f1ead2"/>
      <rect x="40" y="296" width="560" height="10" fill="#2a2624"/>
      ${[110, 180, 460, 530].map((x) => `<circle cx="${x}" cy="306" r="17" fill="#25211f"/><circle cx="${x}" cy="306" r="6" fill="#5a5550"/>`).join('')}
      <rect x="-200" y="320" width="1040" height="5" fill="#5a5753"/></svg>`;
  }
  // Fachada republicana de ladrillo (Bogotá, años 40): cornisas de piedra, ventanas de arco y balcones de hierro.
  // viewBox w×H (H = 150·pisos + 120), base en y=H.
  function fachada(o) {
    o = Object.assign({ w: 420, pisos: 4, color: '#94583d', piedra: '#d5c8ad', vidrio: '#3a3e42', balcon: [2], luz: [] }, o);
    const { w, pisos, color: c, piedra: s } = o, H = 150 * pisos + 120, id = 'fc' + (++n05), nv = Math.max(2, Math.round(w / 140)), vw = 58, gap = (w - nv * vw) / (nv + 1); let out = '';
    for (let p = 0; p < pisos; p++) {
      const y = H - 120 - (p + 1) * 150 + 30;
      for (let i = 0; i < nv; i++) {
        const x = gap + i * (vw + gap), lz = o.luz.indexOf(p * 10 + i) >= 0;
        out += `<path d="M${x - 8} ${y + 104} V${y + 22} Q${x + vw / 2} ${y - 14} ${x + vw + 8} ${y + 22} V${y + 104} Z" fill="${s}"/><path d="M${x} ${y + 100} V${y + 26} Q${x + vw / 2} ${y - 2} ${x + vw} ${y + 26} V${y + 100} Z" fill="${lz ? '#d9c08a' : o.vidrio}"/>
          <line x1="${x + vw / 2}" y1="${y + 8}" x2="${x + vw / 2}" y2="${y + 100}" stroke="${shade(s, .7)}" stroke-width="3"/><line x1="${x}" y1="${y + 50}" x2="${x + vw}" y2="${y + 50}" stroke="${shade(s, .7)}" stroke-width="3"/>`;
        if (o.balcon.indexOf(p) >= 0) out += `<rect x="${x - 16}" y="${y + 100}" width="${vw + 32}" height="8" fill="${s}"/><rect x="${x - 14}" y="${y + 66}" width="${vw + 28}" height="4" fill="#1f1d1c"/>${Array.from({ length: 9 }, (_, k) => `<line x1="${x - 12 + k * (vw + 24) / 8}" y1="${y + 68}" x2="${x - 12 + k * (vw + 24) / 8}" y2="${y + 100}" stroke="#1f1d1c" stroke-width="2.2"/>`).join('')}`;
      }
      out += `<rect x="-6" y="${y + 108}" width="${w + 12}" height="12" fill="${s}"/>`;
    }
    const arc = Array.from({ length: nv }, (_, i) => { const x = gap + i * (vw + gap) - 14; return `<path d="M${x} ${H} V${H - 76} Q${x + (vw + 28) / 2} ${H - 118} ${x + vw + 28} ${H - 76} V${H} Z" fill="#2a2522"/>`; }).join('');
    return `<svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" style="overflow:visible"><defs><pattern id="${id}" width="24" height="12" patternUnits="userSpaceOnUse"><rect width="24" height="12" fill="${c}"/><path d="M0 11.5 H24 M12 0 V6 M0 6 H24 M0 6 V12 M24 6 V12" stroke="${shade(c, .82)}" stroke-width="1.2"/></pattern></defs>
      <rect x="0" y="40" width="${w}" height="${H - 40}" fill="url(#${id})"/>
      <rect x="-14" y="22" width="${w + 28}" height="22" fill="${s}"/><rect x="-8" y="44" width="${w + 16}" height="8" fill="${shade(s, .8)}"/><rect x="0" y="0" width="${w}" height="24" fill="${shade(c, .9)}"/>
      ${out}<rect x="0" y="${H - 120}" width="${w}" height="120" fill="${shade(s, .92)}"/>${arc}<rect x="0" y="${H - 8}" width="${w}" height="8" fill="${shade(s, .7)}"/></svg>`;
  }
  // Paraguas negro abierto. viewBox 120×116; el mango (60,100) es el punto de la palma.
  function paraguas(o) {
    o = Object.assign({ color: '#1f1d1e' }, o); const c = o.color;
    return `<svg width="120" height="116" viewBox="0 0 120 116" style="overflow:visible">
      <line x1="60" y1="36" x2="60" y2="104" stroke="#2a2522" stroke-width="3"/><path d="M60 104 q0 9 -8 9 q-7 0 -7 -7" stroke="#4a3626" stroke-width="4" fill="none"/>
      <path d="M0 40 Q60 -24 120 40 Q105 31 90 40 Q75 31 60 40 Q45 31 30 40 Q15 31 0 40Z" fill="${c}"/>
      <path d="M60 6 Q40 20 30 40 M60 6 Q80 20 90 40" stroke="${shade(c, 1.6)}" stroke-width="1.5" fill="none" opacity=".6"/><line x1="60" y1="0" x2="60" y2="8" stroke="#2a2522" stroke-width="3"/></svg>`;
  }
  // Político sin rostro (Frente Nacional): sombrero de fieltro y traje de paño gris, a contraluz (la cara es sombra).
  // De perfil mirando a la derecha; viewBox 220×560, pies en y=556. Clases: po-brazo (gira en 104 160), po-ante (104 248), po-cab (108 128).
  // Para que mire a la izquierda: en el contenedor que devuelve poner(), svg.style.transform = 'scaleX(-1)'.
  function politico(o) {
    o = Object.assign({ traje: '#6d6c68', sombrero: '#2e2b2a', sombra: '#3b3431' }, o); const t = o.traje, sh = o.sombra;
    return `<svg width="220" height="560" viewBox="0 0 220 560" style="overflow:visible">
      <ellipse cx="104" cy="554" rx="60" ry="8" fill="rgba(0,0,0,.2)"/>
      <path d="M80 330 L76 546 L100 546 L104 368 L110 546 L134 546 L128 330 Z" fill="${shade(t, .86)}"/><path d="M104 368 L110 546 L134 546 L128 330 Z" fill="${shade(t, .78)}"/>
      <path d="M70 548 C70 540 80 538 100 540 L104 552 L70 552 Z M106 552 C108 540 120 538 140 542 C146 544 146 552 140 552 Z" fill="#191716"/>
      <path d="M66 172 C66 150 82 140 100 140 C120 140 134 152 138 172 L144 344 C120 352 86 352 62 344 Z" fill="${t}"/>
      <path d="M124 148 L134 236 L118 220 Z" fill="${shade(t, 1.12)}"/><path d="M122 144 L132 160 L126 166 L118 150 Z" fill="#ece6da"/><path d="M128 158 L134 238 L130 240 L124 162 Z" fill="#2a2b30"/>
      <path d="M98 118 L120 118 L122 146 L100 146 Z" fill="${sh}"/>
      <g class="po-cab"><path d="M84 96 C80 74 94 60 112 62 C124 63 130 72 131 84 L134 92 L142 100 C143 104 139 106 135 106 L136 112 L134 116 L133 122 C128 128 118 130 106 126 C94 122 86 110 84 96 Z" fill="${sh}"/>
        <path d="M84 96 C82 84 86 74 94 68" stroke="#8b8174" stroke-width="2.5" fill="none" opacity=".7"/>
        <path d="M82 72 L86 42 C90 36 100 38 106 40 C112 38 122 36 126 42 L128 72 Z" fill="${o.sombrero}"/><path d="M98 40 Q106 46 114 40" stroke="${shade(o.sombrero, .6)}" stroke-width="3" fill="none"/>
        <rect x="82" y="62" width="46" height="9" fill="${shade(o.sombrero, .55)}"/>
        <path d="M60 76 C80 68 130 68 156 74 C156 80 150 82 140 80 C120 76 90 76 70 82 C62 82 58 80 60 76 Z" fill="${o.sombrero}"/></g>
      <g class="po-brazo"><path d="M92 154 C92 146 116 146 116 154 L114 252 L94 252 Z" fill="${shade(t, .9)}"/>
        <g class="po-ante"><path d="M94 246 L114 246 L112 330 L96 330 Z" fill="${shade(t, .9)}"/><rect x="95" y="326" width="18" height="8" fill="#ece6da"/>
          <path d="M96 334 C94 344 98 354 106 354 C113 354 116 346 114 334 Z" fill="${sh}"/></g></g></svg>`;
  }
  // Silla presidencial de maqueta: madera tallada y espaldar de cuero oscuro con tachuelas. viewBox 120×200, patas en y=200.
  function sillaPresidencial(o) {
    o = Object.assign({ madera: '#6b4026', cuero: '#3f2a22' }, o); const m = o.madera;
    return `<svg width="120" height="200" viewBox="0 0 120 200" style="overflow:visible">
      <path d="M18 22 C18 6 40 0 60 4 C80 0 102 6 102 22 L98 120 L22 120 Z" fill="${m}"/><path d="M28 26 C40 18 80 18 92 26 L88 112 L32 112 Z" fill="${o.cuero}"/>
      <g fill="#b89a5a">${[34, 46, 58, 70, 82].map((y) => `<circle cx="31" cy="${y + 16}" r="2"/><circle cx="89" cy="${y + 16}" r="2"/>`).join('')}</g>
      <path d="M44 4 C50 -8 70 -8 76 4 Z" fill="${shade(m, 1.15)}"/>
      <path d="M10 118 L110 118 L106 136 L14 136 Z" fill="${shade(m, 1.1)}"/><path d="M14 132 L106 132 L104 142 L16 142 Z" fill="${shade(m, .75)}"/>
      <path d="M18 142 L24 200 L32 200 L30 142 Z M90 142 L88 200 L96 200 L102 142 Z" fill="${m}"/></svg>`;
  }
  // ---- Geografía: contornos en (lat, lon) aproximados, para mapas de papel sin banderas ----
  const GEO = {
    colombia: [[12.46, -71.67], [12.3, -71.25], [12.08, -71.12], [11.85, -71.32], [11.0, -72.2], [10.4, -72.9], [9.1, -73.36], [8.65, -72.75], [8.4, -72.4], [7.9, -72.45], [7.3, -72.3], [7.0, -71.9], [7.0, -71.0], [7.05, -70.1], [6.95, -69.4], [6.6, -68.8], [6.19, -67.49], [5.5, -67.8], [4.5, -67.8], [3.8, -67.5], [2.8, -67.6], [2.0, -67.2], [1.22, -66.87], [1.7, -67.6], [1.75, -69.4], [1.1, -69.8], [0.6, -69.6], [-0.2, -69.6], [-1.2, -69.4], [-4.23, -69.95], [-3.8, -70.6], [-2.4, -70.1], [-2.0, -71.5], [-1.1, -73.3], [-0.19, -74.78], [0.25, -75.8], [0.4, -76.4], [0.83, -77.67], [1.2, -78.3], [1.45, -78.85], [1.8, -78.8], [2.6, -78.0], [3.1, -77.4], [3.9, -77.1], [4.3, -77.4], [5.0, -77.4], [5.6, -77.45], [6.2, -77.4], [6.8, -77.68], [7.2, -77.9], [7.5, -77.75], [8.0, -77.4], [8.4, -77.4], [8.68, -77.36], [8.6, -77.15], [8.3, -76.95], [7.95, -76.8], [8.1, -76.73], [8.4, -76.7], [8.85, -76.43], [9.1, -76.1], [9.4, -75.75], [9.5, -75.6], [10.0, -75.65], [10.4, -75.55], [10.85, -75.25], [11.05, -74.85], [10.95, -74.45], [11.24, -74.2], [11.3, -73.9], [11.25, -73.5], [11.54, -72.9], [11.8, -72.5], [12.2, -72.17], [12.35, -71.95]],
    magdalena: [[1.9, -76.6], [2.9, -75.6], [4.2, -74.9], [5.2, -74.74], [6.5, -74.4], [7.07, -73.85], [8.3, -73.6], [9.0, -73.97], [9.24, -74.43], [10.25, -74.92], [11.05, -74.8]],
    cauca: [[2.0, -76.7], [2.44, -76.6], [3.45, -76.5], [5.0, -75.9], [6.5, -75.8], [7.5, -75.3], [8.5, -74.9], [9.3, -74.6]],
    cordilleras: [[[1.2, -77.6], [3.0, -76.8], [5.0, -76.2], [6.5, -76.2], [7.5, -76.0]], [[1.5, -76.8], [3.0, -76.0], [4.5, -75.5], [5.8, -75.4], [7.0, -75.3], [8.2, -75.0]], [[2.0, -76.0], [3.5, -74.8], [4.7, -73.8], [6.0, -73.0], [7.2, -72.6], [8.5, -72.9], [9.8, -73.0]], [[10.6, -74.0], [10.85, -73.6], [11.0, -73.3]]],
    cuba: [[21.87, -84.95], [22.4, -84.4], [22.9, -83.3], [23.14, -82.36], [23.05, -81.6], [23.2, -81.0], [22.8, -80.0], [22.5, -79.47], [22.2, -78.4], [21.55, -77.26], [21.1, -76.13], [20.7, -75.0], [20.25, -74.13], [19.9, -75.2], [19.98, -75.85], [19.84, -77.73], [20.34, -77.12], [20.7, -77.9], [21.4, -78.6], [21.8, -79.98], [22.1, -80.45], [22.1, -81.15], [22.3, -81.7], [22.7, -82.3], [22.6, -83.0], [22.2, -83.6], [21.9, -84.5]],
    jamaica: [[18.5, -78.3], [18.47, -77.0], [18.1, -76.25], [17.85, -76.8], [17.9, -77.7], [18.2, -78.35]],
    hispaniola: [[18.3, -74.4], [18.65, -73.4], [18.55, -72.5], [19.1, -72.8], [19.7, -73.4], [19.95, -72.7], [19.9, -71.6], [19.8, -70.3], [19.3, -69.2], [18.6, -68.35], [18.2, -68.6], [18.4, -69.9], [18.0, -71.0], [17.6, -71.4], [18.2, -72.0], [18.05, -73.4]],
    puertoRico: [[18.5, -67.2], [18.45, -65.6], [18.0, -65.6], [17.95, -67.2]],
    florida: [[31, -85.5], [30.0, -84.0], [29.6, -83.4], [28.6, -82.7], [27.5, -82.6], [26.7, -82.1], [25.9, -81.7], [25.2, -81.1], [25.1, -80.4], [25.4, -80.3], [26.0, -80.1], [27.0, -80.0], [28.5, -80.6], [31, -81.4]],
    bahamas: [[24.3, -77.9, 0.6, 0.25], [26.6, -78.4, 0.6, 0.15], [26.4, -77.1, 0.3, 0.4], [25.2, -76.3, 0.15, 0.5], [21.1, -73.3, 0.4, 0.2], [23.2, -75.1, 0.15, 0.4], [24.3, -75.5, 0.12, 0.35]],
    // Centro y Suramérica en un solo continente (costa Caribe de México a Venezuela, cierra por fuera del mapa)
    tierra: [[18.2, -95.5], [18.6, -94.0], [18.6, -91.8], [19.8, -90.7], [20.8, -90.4], [21.3, -89.6], [21.4, -88.5], [21.6, -87.1], [21.2, -86.8], [19.7, -87.4], [18.5, -87.8], [17.5, -88.2], [16.3, -88.6], [15.7, -88.2], [15.8, -87.5], [15.95, -85.9], [15.9, -84.9], [15.0, -83.15], [14.0, -83.4], [13.0, -83.55], [12.0, -83.75], [10.9, -83.7], [10.0, -83.05], [9.3, -82.2], [9.0, -80.9], [9.35, -79.9], [9.55, -79.6], [9.4, -78.9], [9.0, -78.0], [8.68, -77.36], 'COL_CARIBE', [11.85, -71.32], [11.0, -71.6], [11.2, -70.6], [11.5, -70.2], [12.2, -70.0], [11.7, -69.7], [11.4, -68.6], [10.5, -68.0], [10.6, -66.9], [10.6, -66.06], [10.1, -65.0], [10.45, -64.2], [10.7, -61.9], [10.0, -61.7], [9.0, -60.5], [8.0, -59.0], [8, -30], [-40, -30], [-40, -90], [-12, -82], [-6, -81.1], [-5.1, -81.1], [-4.3, -81.3], [-3.4, -80.3], [-2.5, -80.0], [-2.2, -80.9], [-1.0, -80.9], [0.0, -80.1], [0.9, -79.7], [1.45, -78.85], [1.8, -78.8], [2.6, -78.0], [3.1, -77.4], [3.9, -77.1], [4.3, -77.4], [5.0, -77.4], [5.6, -77.45], [6.2, -77.4], [6.8, -77.68], [7.2, -77.9], [7.5, -78.4], [8.4, -78.3], [8.9, -79.5], [7.5, -80.4], [8.0, -82.0], [8.5, -83.3], [9.6, -85.0], [11.0, -86.0], [13.0, -88.0], [14.0, -92.0], [16.0, -95.0], [16.2, -98], [19, -98]],
    lugares: { bogota: [4.71, -74.07], marquetalia: [3.15, -75.88], simacota: [6.44, -73.34], altoSinu: [8.0, -75.9], habana: [23.14, -82.36] },
  };
  GEO.tierra = GEO.tierra.flatMap((p) => p === 'COL_CARIBE' ? GEO.colombia.slice(GEO.colombia.findIndex((q) => q[0] === 8.6 && q[1] === -77.15)).concat(GEO.colombia.slice(0, 4)) : [p]);
  // Proyección plana: lon/lat → px. k = px por grado; (lon0, lat0) cae en (x0, y0).
  function proy(o) { const f = (lat, lon) => [o.x0 + (lon - o.lon0) * o.k, o.y0 - (lat - o.lat0) * o.k]; f.k = o.k; return f; }
  function geoD(pts, P, cerrar = true) { return pts.map((p, i) => { const [x, y] = P(p[0], p[1]); return (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }).join(' ') + (cerrar ? ' Z' : ''); }
  function geoCurva(pts, P) { const q = pts.map((p) => P(p[0], p[1])); let d = `M${q[0][0].toFixed(1)} ${q[0][1].toFixed(1)}`; for (let i = 1; i < q.length - 1; i++) { const mx = (q[i][0] + q[i + 1][0]) / 2, my = (q[i][1] + q[i + 1][1]) / 2; d += ` Q${q[i][0].toFixed(1)} ${q[i][1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`; } const l = q[q.length - 1]; return d + ` L${l[0].toFixed(1)} ${l[1].toFixed(1)}`; }
  function enPoligono(x, y, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
  // Mapa de Colombia en papel (solo el país, sin banderas): tierra, costa, ríos Magdalena y Cauca y cordilleras en plumilla.
  // o: { P (de proy), w, h (lienzo en px), tierra, tinta, mar }. Devuelve el SVG; la clase mp-tierra es el país.
  function mapaColombia(o) {
    o = Object.assign({ w: 1080, h: 1920, tierra: '#d4bd8e', tinta: '#5b4630', mar: '#7d8f8c' }, o); const P = o.P, id = 'mp' + (++n05);
    const d = geoD(GEO.colombia, P);
    const sierras = GEO.cordilleras.map((c) => { const q = c.map((p) => P(p[0], p[1])); let s = ''; for (let i = 0; i < q.length - 1; i++) { const n = Math.max(1, Math.round(Math.hypot(q[i + 1][0] - q[i][0], q[i + 1][1] - q[i][1]) / 13)); for (let j = 0; j < n; j++) { const x = q[i][0] + (q[i + 1][0] - q[i][0]) * j / n, y = q[i][1] + (q[i + 1][1] - q[i][1]) * j / n; s += `M${(x - 6).toFixed(1)} ${(y + 4).toFixed(1)} L${x.toFixed(1)} ${(y - 5).toFixed(1)} L${(x + 6).toFixed(1)} ${(y + 4).toFixed(1)} `; } } return s; }).join('');
    return `<svg width="${o.w}" height="${o.h}" viewBox="0 0 ${o.w} ${o.h}" style="overflow:visible"><defs><filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="6"/></filter></defs>
      <path d="${d}" fill="none" stroke="${o.mar}" stroke-width="16" opacity=".22" filter="url(#${id})"/>
      <path class="mp-tierra" d="${d}" fill="${o.tierra}" stroke="${o.tinta}" stroke-width="3" stroke-linejoin="round"/>
      <path d="${sierras}" fill="none" stroke="${o.tinta}" stroke-width="2" opacity=".45"/>
      <path d="${geoCurva(GEO.magdalena, P)}" fill="none" stroke="${o.mar}" stroke-width="3" opacity=".8"/><path d="${geoCurva(GEO.cauca, P)}" fill="none" stroke="${o.mar}" stroke-width="2.4" opacity=".7"/></svg>`;
  }
  // Mapa del Caribe en papel (México a Venezuela, Cuba y las Antillas), sin banderas. Clases: mp-cuba, mp-colombia.
  function mapaCaribe(o) {
    o = Object.assign({ w: 1080, h: 1920, tierra: '#d4bd8e', tinta: '#5b4630', resalta: '#c7a970' }, o); const P = o.P;
    const isla = (k, cls) => `<path class="${cls || ''}" d="${geoD(GEO[k], P)}" fill="${o.tierra}" stroke="${o.tinta}" stroke-width="2.5" stroke-linejoin="round"/>`;
    const bah = GEO.bahamas.map(([la, lo, rx, ry]) => { const [x, y] = P(la, lo); return `<ellipse cx="${x}" cy="${y}" rx="${rx * P.k}" ry="${ry * P.k}" fill="${o.tierra}" stroke="${o.tinta}" stroke-width="1.5"/>`; }).join('');
    const ant = [[16.25, -61.55], [15.4, -61.35], [14.65, -61.0], [13.9, -61.0], [13.15, -61.2], [12.1, -61.7], [11.2, -60.7], [10.45, -61.25]].map(([la, lo]) => { const [x, y] = P(la, lo); return `<circle cx="${x}" cy="${y}" r="${0.18 * P.k}" fill="${o.tierra}" stroke="${o.tinta}" stroke-width="1.5"/>`; }).join('');
    return `<svg width="${o.w}" height="${o.h}" viewBox="0 0 ${o.w} ${o.h}" style="overflow:visible">
      <path d="${geoD(GEO.tierra, P)}" fill="${o.tierra}" stroke="${o.tinta}" stroke-width="2.5" stroke-linejoin="round"/>
      <path class="mp-colombia" d="${geoD(GEO.colombia, P)}" fill="${o.resalta}" stroke="${o.tinta}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="${geoD(GEO.florida, P)}" fill="${o.tierra}" stroke="${o.tinta}" stroke-width="2.5"/>${bah}${ant}
      ${isla('cuba', 'mp-cuba')}${isla('jamaica')}${isla('hispaniola')}${isla('puertoRico')}</svg>`;
  }
  // Velita para las víctimas (gris y blanco). viewBox 20×44, base en y=44. Clases vt-llama, vt-halo.
  function velita(o) {
    o = Object.assign({ cera: '#e9e7e1', luz: '#f6f4ee' }, o);
    return `<svg width="20" height="44" viewBox="0 0 20 44" style="overflow:visible"><circle class="vt-halo" cx="10" cy="14" r="16" fill="${o.luz}" opacity=".16"/>
      <rect x="5" y="20" width="10" height="24" rx="2" fill="${o.cera}"/><rect x="11" y="20" width="4" height="24" fill="${shade(o.cera, .85)}"/>
      <path class="vt-llama" d="M10 6 C13 11 13 15 10 18 C7 15 7 11 10 6 Z" fill="${o.luz}"/></svg>`;
  }
  // Balanza antigua de dos platos, en bronce. viewBox 400×420, base en y=416.
  // Clases: bz2-brazo (gira en 200 92) y, adentro, bz2-platoI (en 52 92) y bz2-platoD (en 348 92): contrarrótalos para que cuelguen derechos.
  // o.izq / o.der: SVG (sin <svg>) de lo que va en cada plato, con el fondo del plato en y=0 y centrado en x=0.
  function balanzaAntigua(o) {
    o = Object.assign({ bronce: '#b08a4a', madera: '#5e3b24', izq: '', der: '' }, o); const b = o.bronce;
    const plato = (x, cls, carga) => `<g class="${cls}"><g stroke="${shade(b, .7)}" stroke-width="2.2"><line x1="${x}" y1="96" x2="${x - 46}" y2="236"/><line x1="${x}" y1="96" x2="${x + 46}" y2="236"/><line x1="${x}" y1="96" x2="${x}" y2="232"/></g>
      <circle cx="${x}" cy="96" r="6" fill="${shade(b, .8)}"/><g transform="translate(${x} 234)">${carga}</g>
      <path d="M${x - 58} 236 C${x - 50} 262 ${x + 50} 262 ${x + 58} 236 Z" fill="${b}"/><ellipse cx="${x}" cy="236" rx="58" ry="8" fill="${shade(b, 1.2)}"/><path d="M${x - 58} 236 C${x - 50} 262 ${x + 50} 262 ${x + 58} 236" fill="none" stroke="${shade(b, .7)}" stroke-width="2"/></g>`;
    return `<svg width="400" height="420" viewBox="0 0 400 420" style="overflow:visible">
      <ellipse cx="200" cy="414" rx="150" ry="10" fill="rgba(0,0,0,.25)"/>
      <path d="M96 382 L304 382 L318 410 L82 410 Z" fill="${o.madera}"/><rect x="82" y="406" width="236" height="10" rx="3" fill="${shade(o.madera, .7)}"/>
      <path d="M180 384 C186 360 192 340 192 320 L192 100 L208 100 L208 320 C208 340 214 360 220 384 Z" fill="${b}"/><path d="M200 100 L208 100 L208 320 C208 340 214 360 220 384 L200 384 Z" fill="${shade(b, .8)}"/>
      <g class="bz2-brazo"><path d="M44 88 L356 88 L352 98 L48 98 Z" fill="${shade(b, 1.1)}"/><path d="M190 78 L210 78 L214 104 L186 104 Z" fill="${b}"/><path d="M200 62 L194 78 L206 78 Z" fill="${shade(b, .8)}"/>
        <circle cx="44" cy="93" r="7" fill="${b}"/><circle cx="356" cy="93" r="7" fill="${b}"/>
        ${plato(52, 'bz2-platoI', o.izq)}${plato(348, 'bz2-platoD', o.der)}</g>
      <circle cx="200" cy="93" r="9" fill="${shade(b, .7)}"/></svg>`;
  }
  // Ficha de madera con un ícono en tinta: 'radio' | 'cerca' | 'isla'. Devuelve un <g> centrado en (0,0), radio r.
  function ficha(tipo, r = 40, o = {}) {
    const m = o.madera || '#c9a46a', t = o.tinta || '#3b2a1c', k = r / 40;
    const ic = { radio: `<path d="M-20 18 L-20 -4 C-20 -18 -10 -22 0 -22 C10 -22 20 -18 20 -4 L20 18 Z" fill="none" stroke="${t}" stroke-width="3.5"/><path d="M-12 -2 V-10 M-4 -2 V-14 M4 -2 V-14 M12 -2 V-10" stroke="${t}" stroke-width="3"/><rect x="-12" y="4" width="24" height="7" fill="${t}"/>`,
      cerca: `<path d="M-20 18 V-16 M0 18 V-18 M20 18 V-16" stroke="${t}" stroke-width="4"/><path d="M-24 -8 Q-10 -4 0 -8 Q10 -4 24 -8 M-24 4 Q-10 8 0 4 Q10 8 24 4" stroke="${t}" stroke-width="2.4" fill="none"/><path d="M-12 -9 l3 3 M-12 -3 l3 -3 M10 -9 l3 3 M10 -3 l3 -3" stroke="${t}" stroke-width="1.8"/>`,
      isla: `<path d="M-24 4 C-18 -6 -10 -10 -2 -8 C6 -14 16 -10 22 -2 C16 2 10 0 4 4 C-4 8 -14 8 -24 4 Z" fill="${t}"/><path d="M-26 14 q6 -4 12 0 t12 0 t12 0 t12 0" stroke="${t}" stroke-width="2.4" fill="none"/>` }[tipo] || '';
    return `<g><ellipse cx="0" cy="${r * 0.16}" rx="${r}" ry="${r * 0.98}" fill="${shade(m, .65)}"/><circle cx="0" cy="0" r="${r}" fill="${m}"/><circle cx="0" cy="0" r="${r * 0.84}" fill="none" stroke="${shade(m, .78)}" stroke-width="2.5"/><g transform="scale(${k})">${ic}</g></g>`;
  }
  // Urna electoral de madera (1970) con ranura y candado. viewBox 200×190, base en y=190.
  function urna(o) {
    o = Object.assign({ madera: '#7a5232' }, o); const m = o.madera;
    return `<svg width="200" height="190" viewBox="0 0 200 190" style="overflow:visible"><path d="M20 40 L180 40 L196 24 L36 24 Z" fill="${shade(m, 1.15)}"/><rect x="74" y="28" width="60" height="7" rx="3" fill="#1f1a16"/>
      <rect x="20" y="40" width="160" height="146" fill="${m}"/><path d="M180 40 L196 24 L196 170 L180 186 Z" fill="${shade(m, .72)}"/>
      <g stroke="${shade(m, .78)}" stroke-width="2" opacity=".7"><line x1="20" y1="88" x2="180" y2="88"/><line x1="20" y1="136" x2="180" y2="136"/></g>
      <rect x="88" y="52" width="24" height="20" rx="3" fill="#b89a5a"/><path d="M93 52 V46 C93 38 107 38 107 46 V52" stroke="#8a7240" stroke-width="3" fill="none"/></svg>`;
  }
  // Televisor de patas en blanco y negro (1970), con antena de conejo. viewBox 260×300, patas en y=300. Clase tv-pantalla (gris que titila).
  function televisor(o) {
    o = Object.assign({ mueble: '#5a4434' }, o); const m = o.mueble, id = 'tv' + (++n05);
    return `<svg width="260" height="300" viewBox="0 0 260 300" style="overflow:visible"><defs><radialGradient id="${id}" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#e4e8ea"/><stop offset="1" stop-color="#7d868c"/></radialGradient></defs>
      <path d="M110 34 L70 -40 M150 34 L196 -36" stroke="#2c2a28" stroke-width="3"/><circle cx="70" cy="-40" r="4" fill="#2c2a28"/><circle cx="196" cy="-36" r="4" fill="#2c2a28"/><ellipse cx="130" cy="36" rx="26" ry="9" fill="#2c2a28"/>
      <rect x="10" y="40" width="240" height="190" rx="18" fill="${m}"/><rect x="10" y="40" width="240" height="20" rx="10" fill="${shade(m, 1.15)}"/>
      <rect x="26" y="60" width="160" height="150" rx="26" fill="#2a2c2e"/><rect class="tv-pantalla" x="34" y="68" width="144" height="134" rx="22" fill="url(#${id})"/>
      <g class="tv-lineas" stroke="#ffffff" stroke-width="2" opacity=".14">${Array.from({ length: 14 }, (_, i) => `<line x1="40" y1="${76 + i * 9}" x2="172" y2="${76 + i * 9}"/>`).join('')}</g>
      <circle cx="218" cy="98" r="14" fill="#c9bfa8"/><circle cx="218" cy="98" r="5" fill="#4a3a2c"/><circle cx="218" cy="146" r="10" fill="#c9bfa8"/><g fill="#3a2c22">${[0, 1, 2, 3].map((i) => `<rect x="204" y="${170 + i * 9}" width="28" height="4"/>`).join('')}</g>
      <path d="M40 230 L28 300 L38 300 L54 230 Z M206 230 L222 300 L232 300 L220 230 Z" fill="${shade(m, .7)}"/></svg>`;
  }
  // Calendario de taco (HTML, para poder cambiar la hoja). Devuelve { el, hoja, dia, mes, anio, poner(tl, t, d, m, a) }.
  function calendario(parent, o) {
    o = Object.assign({ x: 0, y: 0, w: 220, z: 5 }, o); const k = o.w / 220;
    const el = h('div', '', parent, `position:absolute;left:${o.x}px;top:${o.y}px;width:220px;height:250px;transform:scale(${k});transform-origin:0 0;z-index:${o.z}`);
    h('div', '', el, 'position:absolute;left:0;top:14px;width:220px;height:236px;background:#cfc8b8;border-radius:6px;box-shadow:0 10px 20px rgba(0,0,0,.35)');
    const hoja = h('div', '', el, 'position:absolute;left:8px;top:22px;width:204px;height:220px;background:#f3efe4;border-radius:4px;text-align:center;font-family:Oswald,sans-serif;color:#2a2622;overflow:hidden');
    const mes = h('div', '', hoja, 'position:absolute;left:0;top:0;width:204px;height:46px;background:#3b4652;color:#eef1f2;font-size:30px;line-height:46px;font-weight:700;letter-spacing:.08em');
    const dia = h('div', '', hoja, 'position:absolute;left:0;top:48px;width:204px;font-size:120px;line-height:130px;font-weight:700');
    const anio = h('div', '', hoja, 'position:absolute;left:0;top:176px;width:204px;font-size:30px;line-height:36px;font-weight:700;letter-spacing:.06em;color:#5a5048');
    [40, 110, 180].forEach((x) => h('div', '', el, `position:absolute;left:${x - 7}px;top:4px;width:14px;height:24px;border-radius:7px;background:#4a4a48`));
    return { el, hoja, dia, mes, anio, poner(tl, t, d, m, a) { tl.set(dia, { textContent: d }, t); tl.set(mes, { textContent: m }, t); tl.set(anio, { textContent: a }, t); } };
  }
  // Mesa sencilla con una hoja, un texto corto (el año) y una pluma. viewBox 420×260, patas en y=260. Clase mf-firma (trazo que se dibuja).
  function mesaFirma(o) {
    o = Object.assign({ texto: '', madera: '#8a5a36', papel: '#f6efdc' }, o); const m = o.madera;
    return `<svg width="420" height="260" viewBox="0 0 420 260" style="overflow:visible">
      <path d="M20 80 L400 80 L416 110 L4 110 Z" fill="${shade(m, 1.12)}"/><rect x="4" y="110" width="412" height="20" fill="${shade(m, .8)}"/>
      <path d="M24 130 L34 260 L46 260 L44 130 Z M376 130 L374 260 L386 260 L396 130 Z" fill="${shade(m, .7)}"/>
      <path d="M130 70 L290 70 L304 100 L116 100 Z" fill="${o.papel}"/><path d="M116 100 L304 100 L304 103 L116 103 Z" fill="${shade(o.papel, .8)}"/>
      <text x="210" y="90" text-anchor="middle" font-family="EB Garamond, serif" font-size="22" font-weight="700" fill="#2a2622" transform="translate(210 85) scale(1 .7) translate(-210 -85)">${o.texto}</text>
      <path class="mf-firma" d="M180 96 C190 90 196 98 204 92 C212 86 214 98 224 94 C232 90 236 96 246 92" fill="none" stroke="#1f2a3a" stroke-width="2"/>
      <g transform="rotate(-18 300 92)"><rect x="252" y="88" width="84" height="8" rx="4" fill="#1d1d22"/><path d="M252 88 L240 92 L252 96 Z" fill="#c9b27a"/><rect x="306" y="86" width="22" height="3" fill="#c9b27a"/></g></svg>`;
  }
  // Mirla (Turdus fuscater): pardo oscuro, pico y patas anaranjados, anillo del ojo naranja. Mira a la derecha; viewBox 100×80, patas en y=80.
  // Clases: mr-cab (gira en 66 30), mr-cola (en 22 46).
  function mirla(o) {
    o = Object.assign({ color: '#3b2f28', pico: '#e0892a' }, o); const c = o.color;
    return `<svg width="100" height="80" viewBox="0 0 100 80" style="overflow:visible">
      <g class="mr-cola"><path d="M26 44 L-6 58 L-2 64 L30 52 Z" fill="${shade(c, .85)}"/></g>
      <path d="M50 62 L46 78 M58 62 L60 78" stroke="${o.pico}" stroke-width="3"/><path d="M42 78 h8 M56 78 h8" stroke="${o.pico}" stroke-width="2.5"/>
      <path d="M22 46 C26 30 48 26 62 32 C72 38 72 56 60 62 C48 68 30 62 22 46 Z" fill="${c}"/><path d="M34 52 C42 44 58 44 66 50" stroke="${shade(c, .75)}" stroke-width="5" fill="none"/>
      <g class="mr-cab"><circle cx="68" cy="28" r="13" fill="${c}"/><path d="M78 24 L94 28 L78 32 Z" fill="${o.pico}"/><circle cx="71" cy="25" r="3.6" fill="${o.pico}"/><circle cx="71.5" cy="25" r="2" fill="#141010"/></g></svg>`;
  }
  // Jorge Eliécer Gaitán, caricatura del canal (nunca calcada de foto): moreno, pelo negro peinado hacia atrás con brillo,
  // bigote fino, vestido oscuro de tres piezas, corbata y pañuelo. o = opciones de persona().
  function gaitan(parent, o) {
    const p = persona(parent, Object.assign({ piel: 'morena', pelo: { tipo: 'corto', color: 'negro' }, bigote: true, ojosVivos: true,
      ropa: { tipo: 'liso', color: '#2b2a2f', manga: 'larga' }, pantalon: '#2b2a2f', calzado: 'zapato' }, o));
    const fr = p.opts.vista === 'frente', tw = fr ? 48 : 36, cx = fr ? 24 : 26;
    const pel = p.cabeza.querySelector('.pj-pelo'); if (pel) { pel.style.height = '12px'; pel.style.top = '2px'; pel.style.borderRadius = '50% 50% 30% 30%/90% 90% 10% 10%'; } // peinado hacia atrás, pegado (no gorra)
    p.ojos.forEach((e) => { e.style.transform = 'scaleY(.72)'; }); // mirada seria, párpado a media altura
    const big = p.rasgos.querySelector('.pj-bigote'); if (big) { big.style.height = '2.6px'; big.style.top = '32.5px'; }
    h('div', '', p.torso, `left:${cx - 9}px;top:0;width:18px;height:44px;background:#3f3b42;clip-path:polygon(0 0,100% 0,50% 100%)`); // chaleco
    h('div', '', p.torso, `left:${cx - 7}px;top:0;width:14px;height:22px;background:#eee8dc;clip-path:polygon(0 0,100% 0,50% 100%)`); // camisa
    h('div', '', p.torso, `left:${cx - 2.5}px;top:3px;width:5px;height:30px;border-radius:0 0 3px 3px;background:#4b5160`); // corbata
    if (fr) h('div', '', p.torso, `left:${tw - 15}px;top:24px;width:9px;height:6px;background:#efe9dd;clip-path:polygon(0 100%,30% 0,60% 60%,100% 0,100% 100%)`); // pañuelo
    [30, 38, 46].forEach((y) => h('div', '', p.torso, `left:${cx - 1.5}px;top:${y}px;width:3px;height:3px;border-radius:50%;background:#8a8590`));
    return p;
  }
  // Velo oscuro arriba, para leer rótulos crema sobre papel o cielo claro. Va en el root (no se mueve con la cámara), debajo de los textos.
  function velo(root, o) {
    o = Object.assign({ desde: 250, hasta: 760, fuerza: 0.78, color: '28,22,16' }, o);
    return h('div', '', root, `position:absolute;left:0;top:0;width:1080px;height:${o.hasta}px;z-index:80;pointer-events:none;background:linear-gradient(rgba(${o.color},${o.fuerza}) 0px,rgba(${o.color},${o.fuerza}) ${o.desde}px,rgba(${o.color},0) ${o.hasta}px)`);
  }
  // ================= 06-izquierda-derecha: la silla, 1828-1849, diputados de 1789, patio de domingo y loro =================
  // Ocre = izquierda, verde petróleo = derecha: misma luminosidad y croma en OKLCH (objeto .62/.10, placa .52/.088). Nunca rojo ni azul.
  const LADOS = { izq: '#a97c35', der: '#199a99', izqPlaca: '#86612a', derPlaca: '#0b7878', centro: '#efe6d0', sin: '#8f9194' };
  // Silla frailera de madera y cuero (hilo del video 06). viewBox 200×320, patas en y=316.
  function silla(o) {
    o = Object.assign({ w: 200, cuero: '#85584a', madera: '#50362c' }, o); const m = o.madera, c = o.cuero, md = shade(m, .7), cl = shade(c, 1.16);
    const tach = (pts) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="#d8c08a"/>`).join('');
    const fila = (x1, y1, x2, y2, n) => Array.from({ length: n }, (_, i) => [x1 + (x2 - x1) * i / (n - 1), y1 + (y2 - y1) * i / (n - 1)]);
    return `<svg class="silla" width="${o.w}" height="${o.w * 1.6}" viewBox="0 0 200 320" style="overflow:visible">${o.sombra === false ? '' : '<ellipse cx="100" cy="312" rx="104" ry="10" fill="rgba(0,0,0,.3)"/>'}
      <path d="M46 190 L50 292 M154 190 L150 292" stroke="${md}" stroke-width="13" stroke-linecap="round"/><path d="M50 262 H150" stroke="${md}" stroke-width="8"/>
      <path d="M32 14 L40 186 M168 14 L160 186" stroke="${m}" stroke-width="15" stroke-linecap="round"/><path d="M28 14 L36 186" stroke="${shade(m, 1.2)}" stroke-width="3"/>
      <circle cx="32" cy="8" r="10" fill="${shade(m, 1.1)}"/><circle cx="168" cy="8" r="10" fill="${shade(m, 1.1)}"/>
      <path d="M36 24 Q100 12 164 24 L160 126 Q100 134 40 126 Z" fill="${c}"/><path d="M124 18 Q146 20 164 24 L160 126 Q142 130 122 130 Z" fill="${shade(c, .84)}"/><path d="M54 42 Q100 34 138 40" stroke="${cl}" stroke-width="5" fill="none" opacity=".6" stroke-linecap="round"/>
      ${tach([...fila(46, 31, 154, 31, 10), ...fila(49, 119, 151, 119, 10), ...fila(45, 48, 48, 104, 5), ...fila(155, 48, 152, 104, 5)])}
      <path d="M32 180 H168 L188 218 H12 Z" fill="${cl}"/><path d="M132 180 H168 L188 218 H140 Z" fill="${c}"/><rect x="8" y="216" width="184" height="18" rx="4" fill="${m}"/><rect x="8" y="216" width="184" height="5" rx="2" fill="${shade(m, 1.2)}"/>${tach(fila(20, 226, 180, 226, 12))}
      <path d="M20 234 L17 312 M180 234 L183 312" stroke="${m}" stroke-width="16" stroke-linecap="round"/><path d="M19 282 H181" stroke="${m}" stroke-width="10"/></svg>`;
  }
  // La misma silla, chiquita y vista desde arriba en picado (para contar de a cien). viewBox 44×38.
  function sillaArriba(c, w = 44) {
    const d = shade(c, .6);
    return `<svg width="${w}" height="${w * 38 / 44}" viewBox="0 0 44 38" style="overflow:visible"><path d="M9 2 V22 M35 2 V22" stroke="${d}" stroke-width="4" stroke-linecap="round"/><path d="M7 27 V35 M37 27 V35 M13 27 V32 M31 27 V32" stroke="${d}" stroke-width="4" stroke-linecap="round"/><rect x="9" y="3" width="26" height="13" rx="3" fill="${c}"/><path d="M10 19 H34 L40 28 H4 Z" fill="${shade(c, 1.22)}"/></svg>`;
  }
  // Persona de 1828-1849: casaca o levita de cuello alto, solapas, corbatín blanco y faldón. o = opciones de persona() + casaca:'#hex'. Siempre con los rasgos genéricos del canal.
  function decimononico(parent, o) {
    const c = o.casaca || '#2a2a30';
    const p = persona(parent, Object.assign({ piel: 'clara', ojosVivos: true, pantalon: '#6f6a62', ropa: { tipo: 'vestido', color: c, manga: 'larga' } }, o));
    if (p.opts.espalda) return p;
    const fr = p.opts.vista === 'frente', tw = fr ? 48 : p.opts.vista === 'tresq' ? 44 : 36, cx = fr ? 24 : tw - 13, d = shade(c, .72), l = shade(c, 1.14);
    const T = (s) => h('div', '', p.torso, s);
    T(`left:${cx - 11}px;top:0;width:22px;height:50px;background:#cfc6b4;clip-path:polygon(0 0,100% 0,50% 100%)`); // chaleco claro
    T(`left:${cx - 15}px;top:0;width:15px;height:54px;background:${l};clip-path:polygon(0 0,40% 0,100% 100%,70% 100%,0 34%)`); // solapas
    T(`left:${cx}px;top:0;width:15px;height:54px;background:${l};clip-path:polygon(100% 0,60% 0,0 100%,30% 100%,100% 34%)`);
    [58, 68].forEach((y) => T(`left:${cx - 1.5}px;top:${y}px;width:4px;height:4px;border-radius:50%;background:#b9ad92`));
    const V = VISTAS[p.opts.vista], fa = h('div', '', null, `left:${V.torso[0] - 3}px;top:116px;width:${tw + 6}px;height:${o.faldon || 66}px;background:${c};clip-path:polygon(6% 0,94% 0,100% 100%,60% 100%,50% 12%,40% 100%,0 100%);box-shadow:inset -5px 0 0 rgba(0,0,0,.1)`);
    p.pj.insertBefore(fa, fr ? p.brazos.I : p.brazos.D); // el faldón va encima del pantalón y debajo de los brazos
    const cu = V.cuello + 7; // cuello alto y corbatín, por encima del cuello y por debajo de la cabeza
    const antes = (s) => p.pj.insertBefore(h('div', '', null, s), p.cabeza);
    antes(`left:${cu - 15}px;top:39px;width:30px;height:16px;border-radius:5px 5px 2px 2px;background:${d}`);
    antes(`left:${cu - 9}px;top:38px;width:18px;height:15px;border-radius:3px;background:#f3eee2`);
    p.lazo = antes(`left:${cu - 11}px;top:48px;width:22px;height:11px;background:#fffaf0;clip-path:polygon(0 0,50% 38%,100% 0,100% 100%,50% 62%,0 100%);transform-origin:50% 50%`);
    if (o.patillas !== false && p.opts.vista === 'frente') [4, 32].forEach((x) => { const q = h('div', '', null, `left:${x}px;top:15px;width:4px;height:17px;border-radius:2px;background:${PELO[p.opts.pelo.color] || p.opts.pelo.color}`); p.cabeza.insertBefore(q, p.rasgos); });
    return p;
  }
  // Busto de diputado de 1789 sentado, de tres cuartos mirando a la derecha (espejo: true = a la izquierda). tipo: 'noble' | 'clero' | 'tercero'. viewBox 100×130, base en y=130.
  function diputado(o) {
    o = Object.assign({ w: 100, tipo: 'tercero', piel: 'clara', pelo: '#5a4330', espejo: false }, o);
    const pl = PIEL[o.piel] || o.piel, cs = { noble: '#8b7f96', clero: '#24232a', tercero: '#3d3c40' }[o.tipo], n = o.tipo === 'noble';
    return `<svg width="${o.w}" height="${o.w * 1.3}" viewBox="0 0 100 130" style="overflow:visible"><g ${o.espejo ? 'transform="translate(100 0) scale(-1 1)"' : ''}>
      <path d="M12 130 C10 92 22 78 44 74 L62 74 C84 80 92 94 90 130 Z" fill="${cs}"/><path d="M70 78 C86 86 92 98 90 130 H74 Z" fill="${shade(cs, .78)}"/>
      ${o.tipo === 'clero' ? '<path d="M46 72 H66 V80 H46 Z" fill="#f3eee2"/>' : '<path d="M44 72 H68 L62 100 L54 92 Z" fill="#f3eee2"/>'}${n ? '<path d="M40 78 C44 98 46 112 46 130 M72 80 C70 98 70 112 70 130" stroke="#d9cfae" stroke-width="5" fill="none" stroke-dasharray="4 3"/>' : ''}
      <g class="dp-cab"><rect x="46" y="58" width="18" height="18" fill="${shade(pl, .88)}"/><ellipse cx="56" cy="40" rx="21" ry="25" fill="${pl}"/>
      ${n ? '<path d="M32 46 C26 18 44 6 60 10 C74 10 78 20 76 28 C62 20 50 24 46 34 C44 44 44 50 42 54 Z" fill="#ece8de"/><ellipse cx="37" cy="46" rx="8" ry="5" fill="#d9d4c8"/><ellipse cx="37" cy="55" rx="8" ry="5" fill="#ece8de"/>' : `<path d="M35 48 C30 22 42 10 58 12 C72 12 78 20 76 28 C62 24 50 26 46 34 L44 52 Z" fill="${o.pelo}"/>`}
      <circle cx="60" cy="40" r="2.8" fill="#1d1712"/><circle cx="71" cy="40" r="2.5" fill="#1d1712"/><path d="M56 34 H64 M68 34 H74" stroke="#4a3a2c" stroke-width="2"/><path d="M60 52 Q66 55 71 52" stroke="#6b2e26" stroke-width="2.4" fill="none" stroke-linecap="round"/></g></g></svg>`;
  }
  // Loro real (Amazona) en una percha, de perfil mirando a la derecha. viewBox 130×220, garras en y=150. lo-cab gira en '66 62' (scaleX con tl.set), lo-parp = párpado.
  function loro(o) {
    o = Object.assign({ w: 130, verde: '#4f9a3e' }, o); const v = o.verde, d = shade(v, .74);
    return `<svg width="${o.w}" height="${o.w * 220 / 130}" viewBox="0 0 130 220" style="overflow:visible"><path d="M46 140 L36 216 L52 212 L66 146 Z" fill="${d}"/><path d="M54 142 L52 214 L66 206 L74 146 Z" fill="${v}"/>
      <path d="M66 46 C96 54 100 104 84 134 C72 152 48 152 40 134 C30 104 36 58 66 46 Z" fill="${v}"/><path d="M44 78 C26 102 30 138 46 164 C58 140 66 106 58 82 Z" fill="${d}"/><path d="M40 110 C36 128 40 146 47 160 C52 146 56 134 58 120 Z" fill="#3b6f8f" opacity=".75"/>
      <path d="M56 148 v10 M66 148 v10 M76 146 v10" stroke="#6a6258" stroke-width="6" stroke-linecap="round"/>
      <g class="lo-cab"><circle cx="66" cy="42" r="29" fill="${v}"/><path d="M62 14 C84 12 96 26 94 42 C84 36 70 34 58 22 Z" fill="#e6cf55"/><path d="M90 34 C112 34 114 56 100 70 C100 58 94 54 86 54 Z" fill="#4a4640"/><path d="M88 56 C96 56 98 62 95 70 C88 70 84 64 84 58 Z" fill="#37342f"/>
      <circle cx="76" cy="38" r="9.5" fill="#f3efe4"/><circle class="lo-pup" cx="78" cy="38" r="4.6" fill="#1d1712"/><path class="lo-parp" d="M66 38 a9.5 9.5 0 0 1 19 0 Z" fill="${d}" opacity="0"/></g></svg>`;
  }
  // Patio de domingo (video 06, escenas 7 y 9): casa con teja, matas, percha. Devuelve { lejos, medio, mesa, frente } (capas 1280×1920 corridas −100 px).
  function patio(parent) {
    const capa = (id, svg) => { const d = h('div', '', parent, 'position:absolute;left:-100px;top:0;width:1280px;height:1920px;isolation:isolate'); d.innerHTML = svg || ''; return d; };
    const id = 'pt6' + (++n05);
    const lejos = capa('l', `<svg width="1280" height="1920" viewBox="0 0 1280 1920"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5f9dbb"/><stop offset="1" stop-color="#cfe3df"/></linearGradient></defs><rect width="1280" height="900" fill="url(#${id})"/>
      <g fill="#fff" opacity=".7"><ellipse cx="240" cy="250" rx="120" ry="26"/><ellipse cx="310" cy="232" rx="70" ry="28"/><ellipse cx="980" cy="180" rx="130" ry="24"/><ellipse cx="930" cy="164" rx="60" ry="24"/></g>
      <path d="M0 560 C160 440 320 480 470 420 C640 350 820 470 960 410 C1100 370 1200 430 1280 400 V900 H0 Z" fill="#6f9a86"/><path d="M0 640 C220 560 420 600 640 540 C860 500 1060 590 1280 530 V900 H0 Z" fill="#567f5e"/></svg>`);
    const medio = capa('m', `<svg width="1280" height="1920" viewBox="0 0 1280 1920"><path d="M0 610 H1280 V1300 H0 Z" fill="#e9e3d3"/><path d="M0 1080 H1280 V1300 H0 Z" fill="#6f8f86"/><path d="M-10 560 H1290 V622 H-10 Z" fill="#94523a"/><g stroke="#73402e" stroke-width="5">${Array.from({ length: 54 }, (_, i) => `<path d="M${i * 24 + 6} 562 V620"/>`).join('')}</g><rect x="0" y="618" width="1280" height="10" fill="#5a3a28"/>
      <path d="M0 1290 H1280 V1920 H0 Z" fill="#b98f73"/><g stroke="#a27a60" stroke-width="3"><path d="M0 1370 H1280 M0 1470 H1280 M0 1600 H1280 M0 1760 H1280 M160 1290 L40 1920 M400 1290 L340 1920 M640 1290 V1920 M880 1290 L940 1920 M1120 1290 L1240 1920"/></g></svg>`);
    const mata = (x, y, k) => poner(medio, `<svg width="160" height="200" viewBox="0 0 160 200" style="overflow:visible"><path d="M44 130 H116 L106 198 H54 Z" fill="#a85f42"/><rect x="38" y="122" width="84" height="16" rx="4" fill="#bb7354"/>${[-62, -38, -16, 8, 30, 54].map((a, i) => `<path d="M80 126 C64 80 66 40 80 ${10 + (i % 3) * 14} C94 40 96 80 80 126 Z" fill="${i % 2 ? '#4c8a4a' : '#3c7340'}" transform="rotate(${a} 80 126)"/>`).join('')}</svg>`, x, y, k, 2);
    mata(90, 1360, 1.5); mata(1190, 1360, 1.5);
    return { lejos, medio, mesa: capa('g'), frente: capa('f') };
  }
  /* Mesa de domingo completa (escenas 7 y 9 del video 06): patio, tía a la izquierda (cojín ocre), tío a la derecha (cojín verde petróleo), olla con vapor y dos
     loros en la percha. Todo en espejo alrededor de x=540. Devuelve { capas, tia, tio, loros:[{el, cab}], olla }. o: { dur, vapor (segundos) } */
  function mesaDomingo(parent, tl, o) {
    const cap = patio(parent), act = h('div', '', parent, 'position:absolute;left:0;top:0;width:1080px;height:1920px;isolation:isolate');
    const espaldar = (x, c) => poner(act, `<svg width="250" height="420" viewBox="0 0 250 420" style="overflow:visible"><path d="M20 10 V420 M230 10 V420" stroke="#50362c" stroke-width="20" stroke-linecap="round"/><path d="M20 40 H230" stroke="#50362c" stroke-width="22"/><rect x="26" y="52" width="198" height="250" rx="34" fill="${c}"/><rect x="40" y="66" width="170" height="222" rx="26" fill="none" stroke="${shade(c, 1.25)}" stroke-width="5"/></svg>`, x, 1290, 1, 1);
    espaldar(225, LADOS.izq); espaldar(855, LADOS.der);
    const K = { y: 1500, alto: 760, z: 3, ojosVivos: true };
    const tia = persona(act, Object.assign({ x: 225, mira: 'D', piel: 'trigueña', pelo: { tipo: 'largo', color: 'castaño' }, ropa: { tipo: 'liso', color: '#b9a3bd', manga: 'corta' }, falda: { color: '#b9a3bd' } }, K));
    const tio = persona(act, Object.assign({ x: 855, mira: 'I', piel: 'trigueña', pelo: { tipo: 'corto', color: 'castaño' }, ropa: { tipo: 'guayabera', color: '#e9e4d6', manga: 'corta' } }, K));
    // percha colgada del alero con dos loros
    poner(act, '<svg width="260" height="230" viewBox="0 0 260 230" style="overflow:visible"><path d="M40 0 V206 M220 0 V206" stroke="#7a6a54" stroke-width="5"/><rect x="14" y="200" width="232" height="14" rx="7" fill="#6b4a36"/></svg>', 540, 838, 1, 2);
    const loros = [490, 592].map((x, i) => { const el = poner(act, loro({ verde: i ? '#5aa548' : '#4f9a3e' }), x, 884, 0.78, 3), cab = el.querySelector('.lo-cab'); tl.set(cab, { svgOrigin: '66 46' }, 0); return { el, cab }; });
    // mesa con mantel claro y comida repartida en espejo
    const plato = (x, s) => `<g transform="translate(${x} 1046) scale(${s} 1)"><ellipse rx="104" ry="25" cy="5" fill="rgba(0,0,0,.18)"/><ellipse rx="100" ry="24" fill="#f7f4ec"/><ellipse rx="78" ry="16" fill="#d9c27e"/><ellipse cx="-24" cy="-4" rx="24" ry="9" fill="#f3e9c8"/><ellipse cx="26" cy="-2" rx="20" ry="8" fill="#e8d060"/><path d="M-4 4 l12 -8 l10 8" stroke="#5c8a3e" stroke-width="5" fill="none"/></g>`;
    poner(act, `<svg width="1160" height="620" viewBox="0 980 1160 620" style="overflow:visible"><path d="M60 996 H1100 L1160 1090 H0 Z" fill="#f1ede2"/><path d="M0 1090 H1160 V1330 Q1120 1346 1080 1330 T1000 1330 T920 1330 T840 1330 T760 1330 T680 1330 T600 1330 T520 1330 T440 1330 T360 1330 T280 1330 T200 1330 T120 1330 T40 1330 L0 1334 Z" fill="#ddd7c8"/><g stroke="#c6bfae" stroke-width="6"><path d="M0 1290 H1160 M0 1272 H1160"/></g><path d="M110 1336 L122 1590 H160 L152 1336 Z M1050 1336 L1038 1590 H1000 L1008 1336 Z" fill="#50362c"/><g transform="translate(40 0)">${plato(262, 1)}${plato(818, -1)}</g></svg>`, 540, 1600, 1, 4);
    const ol = poner(act, olla({ w: 120, color: '#5a5d61' }), 540, 1062, 1.75, 5);
    poner(act, '<svg width="150" height="30" viewBox="0 0 150 30"><ellipse cx="75" cy="15" rx="73" ry="13" fill="#cdb56a"/><circle cx="40" cy="13" r="8" fill="#e8d060"/><ellipse cx="80" cy="18" rx="16" ry="6" fill="#f3e9c8"/><circle cx="112" cy="12" r="7" fill="#e8d060"/><path d="M60 9 l8 5 M96 20 l9 -4" stroke="#4f8a3a" stroke-width="4"/></svg>', 540, 950, 1, 6);
    const r = rng(17), fin = o.vapor || o.dur;
    for (let i = 0; i * 0.35 < fin - 0.6; i++) { const b = h('div', '', act, `position:absolute;left:${500 + r() * 60}px;top:890px;width:46px;height:46px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.6),rgba(255,255,255,0) 70%);opacity:0;z-index:7`);
      tl.fromTo(b, { y: 0, scale: 0.6 }, { y: -190, x: (r() - .5) * 90, scale: 2, duration: 1.5, ease: 'none' }, i * 0.35); tl.to(b, { keyframes: { opacity: [0, 0.75, 0] }, duration: 1.5, ease: 'none' }, i * 0.35); }
    const cuchara = '<svg width="50" height="190" viewBox="0 0 50 190" style="overflow:visible"><path d="M25 60 V186" stroke="#b9bcc0" stroke-width="9" stroke-linecap="round"/><ellipse cx="25" cy="34" rx="20" ry="30" fill="#cfd2d5"/><ellipse cx="25" cy="34" rx="13" ry="22" fill="#a9acb0"/></svg>';
    [[tia, 'D'], [tio, 'I']].forEach(([p, l]) => { const c = enMano(p, l, cuchara, 44, 25, 150); tl.set(c, { rotation: 180 + (l === 'D' ? 24 : -24) }, 0); });
    return { capas: cap, act, tia, tio, loros, olla: ol };
  }
  injectCSS();
  window.UCC = { rng, dur, h, persona, anim: A, camara, particulas, acabado, rotulo, casa, poner, iglesia, ceiba, arbol, palma, poste, frailejon, shade, PIEL, PELO,
    caballo, jinete, curi, garza, babilla, cardon, tuna, bohio, choza, budare, metate, manoMoler, mazorca, maiz, arepa, bandera, humo, marcador,
    caiman, hombreCaiman, BOCA_HC, juncos, matorral, canoa, trupillo, frasco, buchon,
    enMano, gabo, mercedes, etiqueta, gallina, olla, taburete, iman, maleta, pescadito, sabana, sabanaD, banano, hojaParaguas, macondo, begonias, fantasma,
    locomotora, vagon, maquina, balanza, paquete, antebrazo, libro, casaBarro, pueblo, joseArcadio, ursula,
    radio, vela, sombreroColgado, palmaCera, moriche, rancho, cercaGuadua, cercaAlambre, lampara, jineteLlanero, tranvia, fachada, paraguas, politico,
    sillaPresidencial, GEO, proy, geoD, geoCurva, enPoligono, mapaColombia, mapaCaribe, velita, balanzaAntigua, ficha, urna, televisor, calendario, mesaFirma, mirla, gaitan, velo,
    LADOS, silla, sillaArriba, decimononico, diputado, loro, patio, mesaDomingo };
})();
