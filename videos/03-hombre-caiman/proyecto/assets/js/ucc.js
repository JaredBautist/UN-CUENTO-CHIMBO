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
    } else if (o.sombrero === 'aguadeño') { // paja blanca, ala ancha, cinta negra
      const base = sc || '#f1ead6', tr = 'background-image:repeating-linear-gradient(90deg,rgba(120,100,60,.13) 0 2px,transparent 2px 5px);';
      h('div', 'pj-ala', cabIn, `left:-22px;width:84px;top:8px;height:13px;background:${base};${tr}`);
      h('div', 'pj-copa', cabIn, `top:-13px;height:25px;border-radius:14px 14px 3px 3px;background:${base};${tr}`);
      h('div', 'pj-cinta', cabIn, 'top:4px;height:6px;background:#1b1714');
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
    // arrodillado (perfil): muslos casi verticales, canillas hacia atrás en el piso; el cuerpo baja
    arrodillar(tl, p, inclinar = 0) {
      tl.set([p.shins.I, p.shins.D], { rotation: 86 }, 0);
      tl.set([p.piernas.I, p.piernas.D], { rotation: -6 }, 0);
      tl.set(p.mov, { y: 76 }, 0);
      tl.set(p.pj.querySelector('.pj-sombra'), { y: -76, x: -30, scaleX: 1.5 }, 0); // la sombra queda bajo las rodillas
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
      ${pata(438, 4, cl)}${trasera(214, cl)}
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
      ${pata(468, 0, c, 'cb-pataD')}${trasera(246, c)}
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
  injectCSS();
  window.UCC = { rng, dur, h, persona, anim: A, camara, particulas, acabado, rotulo, casa, poner, iglesia, ceiba, arbol, palma, poste, frailejon, shade, PIEL, PELO,
    caballo, jinete, curi, garza, babilla, cardon, tuna, bohio, choza, budare, metate, manoMoler, mazorca, maiz, arepa, bandera, humo, marcador,
    caiman, hombreCaiman, BOCA_HC, juncos, matorral, canoa, trupillo, frasco, buchon };
})();
