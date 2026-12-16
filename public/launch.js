// Abertura de lançamento do tablet industrial (MIN-783).
// Carregado sob demanda por app.js: fora do grafo inicial da home.
// A rolagem conduz uma câmera em CSS sobre a própria foto do hero (mesmo
// enquadramento calibrado do pacote), entra pelo para-brisa e revela o tablet
// do ponto de vista do motorista. Sem WebGL, sem travar a rolagem.
import {loadI18n} from './home-i18n.js';
import {interrupts, drifted, viewerSrc} from './launch-rules.js?v=20261216-tablet';
const {t, tRaw} = await loadI18n();

const W = 1672, H = 941, CW = 1536, CH = 1024;
const LCD = [[969.5,305.5],[1281.8,325.3],[1242.4,522.9],[944.2,477.7]];
const BEZEL = [[1069.5,500.3],[1122.1,507.9],[1120.6,518.8],[1068,511.1]];
const AREAS = [[0,0,1536,1024],[874,231,495,468],[954,457,350,257],[322,6,759,419]];
const GLASS = 'assets/optimized/launch-glass-1672.3dee20a46b.webp';
const PLAY_ICON = 'M7 4v16l13-8z', PAUSE_ICON = 'M6 4h4v16H6zM14 4h4v16h-4z';
const sat = v => Math.max(0, Math.min(1, v));
const mix = (a, b, k) => a + (b - a) * k;
const ease = (a, b, v) => { const k = sat((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const q = (s, r = document) => r.querySelector(s);
const qa = (s, r = document) => [...r.querySelectorAll(s)];
const fmt = a => a.map(x => x.toFixed(10)).join(',');

// Mapeia um elemento pelos quatro cantos medidos (sentido horário a partir do topo esquerdo).
function pin(el, corners, width, height) {
 const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]] = corners;
 const a = x1-x2, b = x3-x2, c = x0-x1+x2-x3, d = y1-y2, e = y3-y2, f = y0-y1+y2-y3;
 const g = (c*e-b*f)/(a*e-b*d), h = (a*f-c*d)/(a*e-b*d);
 const M = [(x1-x0+g*x1)/width,(y1-y0+g*y1)/width,0,g/width,(x3-x0+h*x3)/height,(y3-y0+h*y3)/height,0,h/height,0,0,1,0,x0,y0,0,1];
 el.style.width = width + 'px'; el.style.height = height + 'px'; el.style.transform = 'matrix3d(' + fmt(M) + ')';
}

function init() {
 const hero = q('.hero.launch');
 if (!hero) return;
 const stage = q('.launch-stage', hero), camera = q('.launch-camera', hero), lens = q('.launch-lens', hero);
 const film = q('.launch-film', hero), shade = q('.hero-shade', hero), flash = q('.launch-flash', hero);
 const driver = q('.launch-driver', hero), photo = q('.launch-photo', hero), install = q('.launch-installation', hero);
 const copy = q('.launch-copy', hero), expand = q('.launch-expand', hero), play = q('.launch-play', hero);
 const step = q('.launch-step', hero), bar = q('.launch-meter b', hero), anchor = q('.launch-anchor', hero);
 const bottom = q('.hero-bottom', hero), cue = q('.scroll-cue', hero), heroPhoto = q('.hero-photo', hero);
 const opening = ['.hero-overline', '.hero-copy', '.hero-signal'].map(s => q(s, hero)).filter(Boolean);
 const cueLabel = cue && qa('span', cue).at(-1)?.firstChild;
 const cues = tRaw('launch.cue') || [];
 const panorama = q('.launch-panorama'), view = panorama && q('.launch-view', panorama);
 const tools = panorama ? qa('.launch-tools button', panorama) : [];
 const viewer = q('.launch-viewer'), frameBox = viewer && q('.launch-frame', viewer);
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const vertical = matchMedia('(aspect-ratio < 6/5) and (height > 420px)');
 const off = new AbortController(), signal = off.signal;
 let paused = document.body.classList.contains('motion-paused');
 const snap = () => reduced.matches || paused;

 const glass = document.createElement('img');
 glass.className = 'launch-glass'; glass.alt = ''; glass.decoding = 'async';
 lens.append(glass);
 pin(q('.launch-screen', install), LCD, 368, 230);
 pin(q('.launch-print', install), BEZEL, 75, 18);
 hero.classList.add('is-live');

 // Imagens da cabine: só depois do carregamento da página ou do primeiro gesto.
 let loaded = false;
 function load() {
  if (loaded) return; loaded = true;
  glass.src = GLASS;
  qa('img[data-src]', install).forEach(img => {
   if (img.dataset.srcset) { img.sizes = '(max-width: 900px) 100vw, 72vw'; img.srcset = img.dataset.srcset; }
   img.src = img.dataset.src;
  });
 }

 let vw = 1, vh = 1, map = {c: 1, ox: 0, oy: 0}, range = 1, w0 = 1, w1 = 1, x0 = 0, x1 = 0, y0 = 0, y1 = 0;
 function measure() {
  const kept = lens.style.transform; lens.style.transform = 'none';
  const s = stage.getBoundingClientRect(), r = heroPhoto.getBoundingClientRect();
  lens.style.transform = kept;
  vw = s.width || 1; vh = s.height || 1;
  const c = Math.max(r.width / W, r.height / H);
  const px = parseFloat(getComputedStyle(heroPhoto).objectPosition) / 100;
  const ox = r.left - s.left + (r.width - W * c) * (Number.isFinite(px) ? px : .5);
  const oy = r.top - s.top + (r.height - H * c) * .5;
  map = {c, ox, oy};
  // Detalhe do para-brisa registrado sobre a mesma foto (l=933, t=188).
  Object.assign(glass.style, {left: ox + 933 * c + 'px', top: oy + 188 * c + 'px', width: W * .169 * c + 'px', height: H * .181 * c + 'px'});
 }
 function sizeCab() {
  const w = vw, h = vh, a = CW / CH;
  const head = innerWidth <= 700 ? 68 : 76, tail = (bottom && bottom.offsetHeight) || 56;
  const tall = vertical.matches, usable = h - head - tail, top = head + usable * .5;
  const gapTop = head + 8, gapBottom = tall ? copy.offsetTop - 14 : 0;
  const endH = tall ? Math.min(Math.max(60, gapBottom - gapTop), w / a * 1.135) : Math.min(usable * 1.05, w * .717 / a);
  w1 = endH * a; w0 = tall ? w1 : Math.min(w, usable * 1.076 * a);
  x0 = (w - w0) / 2; x1 = tall ? (w - w1) / 2 : (w + Math.min(w * .323, w - w1) - w1) / 2;
  y0 = tall ? (gapTop + gapBottom - w1 / a) * .5 : top - w0 / a * .5;
  y1 = tall ? y0 : top - w1 / a * .5;
  expand.style.top = Math.min(y1 + endH * .971, h - tail - 5) + 'px';
  // Vertical: botão no canto esquerdo da cabine, longe do tablet (à direita na foto).
  expand.style.left = tall ? Math.max(18, x1 + w1 * .032) + 'px' : '';
  expand.style.right = tall ? 'auto' : Math.max(w * .053, w - x1 - w1 + w1 * .034) + 'px';
  // Paisagem estreita: o botão de ampliar não pode encostar na chamada.
  // Primeiro o botão vira só o ícone (o texto segue como nome acessível); se ainda encostar, sobe.
  expand.classList.remove('is-icon');
  if (!tall) {
   const right = parseFloat(expand.style.right), c = copy.getBoundingClientRect();
   const clash = () => w - right - expand.offsetWidth < c.right + 8;
   if (clash()) expand.classList.add('is-icon');
   if (clash()) expand.style.top = Math.max(head + 8, y1 + 8) + expand.offsetHeight + 'px';
  }
  // Reprodução e medidor não cobrem a tela do tablet na cena final (projeção do LCD na foto final).
  const k = w1 / CW, xs = LCD.map(p => x1 + p[0] * k), ys = LCD.map(p => y1 + p[1] * k);
  lcd = {l: Math.min(...xs) - 6, r: Math.max(...xs) + 6, t: Math.min(...ys) - 6, b: Math.max(...ys) + 6};
  crowd();
 }
 // Mede reprodução e medidor mesmo quando escondidos (pausa global, movimento reduzido), para a
 // decisão valer quando voltarem; é refeita a cada redimensionamento e a cada troca de estado.
 let lcd = null;
 function crowd() {
  if (!lcd) return;
  hero.classList.remove('is-crowded');
  const st = stage.getBoundingClientRect();
  const covers = el => {
   if (!el) return false;
   const was = el.hidden; el.hidden = false;
   const r = el.getBoundingClientRect(); el.hidden = was;
   return !!r.width && r.left - st.left < lcd.r && r.right - st.left > lcd.l && r.top - st.top < lcd.b && r.bottom - st.top > lcd.t;
  };
  const crowded = covers(play) || covers(q('.launch-meter', hero));
  hero.classList.toggle('is-crowded', crowded);
  // Sem o botão de pausa à vista (colisão, altura até 420 px ou .is-tight), o percurso automático para.
  if (playing && !play.getBoundingClientRect().width) stop();
 }

 // Câmera externa: aproxima até o vidro mantendo a cabine no centro óptico.
 function shoot(t) {
  const {c, ox, oy} = map, a = vw / vh;
  const skinny = ease(.96, .48, a), turn = ease(.395, .64, t), approach = ease(0, .484, t);
  const mag = Math.exp(3.02 * sat(t / .65) * (.64 + .36 * ease(0, .44, t)) - mix(0, .76, skinny) * ease(0, .43, t));
  const fx = Math.max(-ox / c + 40, Math.min((vw - ox) / c - 40, mix(1087, 1066, turn))), fy = 262;
  const rx = (vw / 2 - ox) / c, ry = (vh / 2 - oy) / c;
  const cx = mix(fx, rx, 1 / mag) + Math.sin(approach * Math.PI) * 10, cy = mix(fy, ry, 1 / mag) - 8 * turn;
  const roll = -.011 * Math.sin(t * 6.9), m = mag * (1 + Math.abs(roll) * 1.4);
  lens.style.transform = `translate(${vw / 2}px,${vh / 2}px) rotate(${roll.toFixed(5)}rad) scale(${m.toFixed(5)}) translate(${(-(ox + cx * c)).toFixed(2)}px,${(-(oy + cy * c)).toFixed(2)}px)`;
  const full = ease(.37, .52, t);
  glass.style.opacity = ease(.088, .303, t).toFixed(3);
  glass.style.setProperty('--fx', mix(23, 5.5, full).toFixed(2) + '%');
  glass.style.setProperty('--fy', mix(11.5, 5.5, full).toFixed(2) + '%');
 }
 function paintCab(t) {
  const u = ease(.677, .926, t), s = (w0 + (w1 - w0) * u) / CW;
  driver.style.opacity = ease(.607, .656, t).toFixed(3);
  driver.style.setProperty('--wake', ease(.684, .796, t).toFixed(3));
  photo.style.transform = `translate(${x0 + (x1 - x0) * u}px,${y0 + (y1 - y0) * u}px) scale(${s})`;
  expand.style.opacity = ease(.895, .977, t).toFixed(3);
  expand.inert = t < .958;
 }

 let last = -1, revealed = null, hiddenOpening = null;
 function draw(raw) {
  const t = snap() ? (raw < .5 ? 0 : 1) : raw;
  if (t === last) return;
  last = t;
  if (t < .66) { camera.style.visibility = ''; shoot(Math.min(t, .635)); } else camera.style.visibility = 'hidden';
  paintCab(t);
  const inc = ease(0, .15, t), appear = ease(.833, .952, t);
  const peak = ease(.606, .635, t) * (1 - ease(.635, .665, t));
  // O clarão esconde o corte de ângulo no para-brisa.
  flash.style.opacity = (peak * .88).toFixed(3);
  const blur = peak * 6 + Math.sin(ease(.263, .43, t) * Math.PI) * .85;
  camera.style.filter = blur > .08 ? `blur(${blur.toFixed(1)}px)` : '';
  shade.style.opacity = (1 - .62 * inc).toFixed(3);
  film.style.opacity = (ease(.05, .5, t) * .75).toFixed(3);
  opening.forEach(el => { el.style.opacity = (1 - inc).toFixed(3); el.style.translate = `0 ${(-35 * inc).toFixed(1)}px`; });
  const gone = inc >= 1;
  if (hiddenOpening !== gone) { hiddenOpening = gone; opening.forEach(el => { el.style.visibility = gone ? 'hidden' : ''; }); }
  copy.style.opacity = appear.toFixed(3); copy.style.translate = `0 ${(27 * (1 - appear)).toFixed(1)}px`;
  const reveal = t > .87;
  if (revealed !== reveal) { revealed = reveal; copy.inert = !reveal; copy.setAttribute('aria-hidden', String(!reveal)); driver.setAttribute('aria-hidden', String(!reveal)); }
  step.textContent = t < .30 ? '01' : t < .65 ? '02' : '03';
  bar.style.transform = `scaleX(${(.024 + t * .976).toFixed(4)})`;
  if (cue) {
   const i = t > .904 ? 3 : t > .665 ? 2 : t > .31 ? 1 : 0;
   if (cueLabel && cues[i]) cueLabel.nodeValue = cues[i];
   cue.setAttribute('href', t > .904 ? '#jornada' : '#tablet-industrial');
  }
  if (bottom) bottom.style.opacity = (1 - .55 * peak).toFixed(3);
 }

 let at = 0, raf = 0, previous = 0, playing = false, tock = 0, expected = 0;
 const heroTop = () => hero.getBoundingClientRect().top + scrollY;
 const goal = () => sat(-hero.getBoundingClientRect().top / range);
 function frame(time) {
  raf = 0;
  const dt = Math.min(92, Math.max(5, time - previous)); previous = time;
  if (playing && drifted(expected, scrollY)) stop();
  if (playing) {
   const p = sat((time - tock) / 9300);
   expected = Math.round(heroTop() + p * range);
   scrollTo({top: expected, behavior: 'instant'}); at = p; expected = scrollY;
   if (p >= 1) stop();
  }
  const g = goal();
  if (g > .01) load();
  if (!playing) { const d = g - at; at = (snap() || Math.abs(d) < .001 || dt > 72 || Math.abs(d) > .55) ? g : at + d * (1 - Math.exp(-dt / 78)); }
  draw(at);
  if (playing || Math.abs(g - at) > .0001) request();
 }
 function request() { if (!raf) raf = requestAnimationFrame(frame); }
 function syncPlay() {
  play.hidden = snap();
  play.querySelector('path').setAttribute('d', playing ? PAUSE_ICON : PLAY_ICON);
  const label = t(playing ? 'launch.pause' : 'launch.play');
  play.setAttribute('aria-label', label); play.title = label;
  crowd();
 }
 function stop() { if (!playing) return; playing = false; syncPlay(); }
 function start() {
  if (playing) { stop(); return; }
  if (snap()) return;
  load(); playing = true; expected = scrollY; tock = performance.now() - (at > .94 ? 0 : at * 9300); syncPlay(); request();
 }
 play.addEventListener('click', start, {signal});
 for (const type of ['wheel', 'touchstart', 'touchmove', 'pointerdown', 'keydown'])
  addEventListener(type, e => { if (playing && interrupts(e.type, e.key, play.contains(e.target))) stop(); }, {passive: true, signal});

 // Ajuste pela altura útil, em qualquer proporção: título e ações cabem entre o cabeçalho e a barra
 // inferior. Reduz o título aos poucos; se ainda faltar espaço, recolhe o que é secundário (.is-tight).
 const heroCopy = q('.hero-copy', hero), heroTitle = heroCopy && q('h1', heroCopy), heroCta = heroCopy && q('.button', heroCopy);
 const copyTitle = q('h2', copy), note = q('.launch-note', copy) || copy, CAB_MIN = 120;
 function fit() {
  hero.classList.remove('is-tight', 'is-tighter', 'is-tightest');
  [heroTitle, copyTitle].forEach(el => el && (el.style.fontSize = ''));
  const moved = [...opening, copy].map(el => [el, el.style.translate]);
  moved.forEach(([el]) => { el.style.translate = '0 0'; });
  const s = stage.getBoundingClientRect(), head = innerWidth <= 700 ? 68 : 76;
  const shown = bottom && getComputedStyle(bottom).display !== 'none';
  hero.style.setProperty('--launch-bar', (shown ? bottom.offsetHeight : 0) + 'px');
  const floor = Math.min(shown ? bottom.getBoundingClientRect().top : s.bottom, s.top + innerHeight) - 10;
  const checks = [];
  if (heroTitle && heroCta) checks.push([heroTitle, () => heroCta.getBoundingClientRect().bottom - floor]);
  // Na composição vertical a cabine (com o botão de ampliar) fica acima da chamada: reserva ao menos CAB_MIN px para ela.
  const room = vertical.matches ? CAB_MIN + 8 : 0;
  if (copyTitle) checks.push([copyTitle, () => Math.max(note.getBoundingClientRect().bottom - floor, s.top + head + room - copy.getBoundingClientRect().top)]);
  const shrink = ([title, over]) => {
   let size = parseFloat(getComputedStyle(title).fontSize);
   for (let i = 0; i < 9 && over() > 0 && size > 28; i++) { size = Math.max(28, size * .9); title.style.fontSize = size.toFixed(1) + 'px'; }
  };
  checks.forEach(shrink);
  for (const level of ['is-tight', 'is-tighter', 'is-tightest'])
   if (checks.some(([, over]) => over() > 0)) { hero.classList.add(level); checks.forEach(shrink); }
  moved.forEach(([el, value]) => { el.style.translate = value; });
 }
 function resize() {
  fit(); measure(); sizeCab();
  range = Math.max(1, hero.offsetHeight - stage.offsetHeight);
  // Âncora no fim do percurso: links e endereço #tablet-industrial param na tela acesa.
  anchor.style.top = range + 76 + 'px';
  const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  anchor.style.scrollMarginTop = 76 - padding + 'px';
  last = -1; request();
 }
 function motion() {
  hero.classList.toggle('is-snap', snap()); if (snap()) stop(); syncPlay(); last = -1;
  frameBox?.querySelector('iframe')?.contentWindow?.postMessage({type: 'minefy-motion', still: snap()}, location.origin);
 }
 addEventListener('scroll', request, {passive: true, signal});
 addEventListener('resize', resize, {signal});
 addEventListener('minefy-motion', e => { paused = !!e.detail?.paused; motion(); request(); }, {signal});
 reduced.addEventListener('change', () => { motion(); resize(); }, {signal});
 const observer = new ResizeObserver(resize); observer.observe(stage); observer.observe(copy);
 document.fonts?.ready.then(resize);

 // Diálogos: instalação ampliada e vista 3D sob demanda.
 const open = dialog => { stop(); dialog.showModal(); dialog.scrollTop = 0; };
 let area = 0;
 function focusArea(i) {
  area = i; tools.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
  const scene = view.firstElementChild; if (!scene) return;
  const [x, y, w, h] = AREAS[i], width = view.clientWidth, height = view.clientHeight, scale = Math.min(width / w, height / h);
  const origin = (m, n, b) => m * scale <= n ? (n - m * scale) / 2 : Math.max(n - m * scale, Math.min(0, n / 2 - b * scale));
  scene.style.transform = `translate(${origin(CW, width, x + w / 2)}px,${origin(CH, height, y + h / 2)}px) scale(${scale})`;
 }
 if (panorama) {
  expand.addEventListener('click', () => {
   load();
   const scene = install.cloneNode(true);
   view.replaceChildren(scene); open(panorama); focusArea(0);
  }, {signal});
  tools.forEach((b, i) => b.addEventListener('click', () => focusArea(i), {signal}));
  new ResizeObserver(() => { if (panorama.open) focusArea(area); }).observe(view);
  panorama.addEventListener('close', () => view.replaceChildren(), {signal});
 }
 if (viewer) {
  const placeholder = frameBox.innerHTML;
  q('[data-launch-3d]', hero)?.addEventListener('click', () => {
   open(viewer);
   requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => {
    if (!viewer.open || frameBox.querySelector('iframe')) return;
    const frame = document.createElement('iframe');
    frame.src = viewerSrc(frameBox.dataset.src, snap()); frame.title = frameBox.dataset.title || '';
    frame.setAttribute('allow', 'fullscreen');
    frame.addEventListener('load', () => {
     frameBox.querySelector('p')?.remove();
     frame.contentWindow?.postMessage({type: 'minefy-motion', still: snap()}, location.origin);
    }, {once: true});
    frameBox.append(frame);
   }, 100)));
  }, {signal});
  // Libera o renderizador secundário ao fechar.
  viewer.addEventListener('close', () => { frameBox.innerHTML = placeholder; request(); }, {signal});
  addEventListener('message', e => {
   if (e.origin === location.origin && e.source === frameBox.querySelector('iframe')?.contentWindow && e.data?.type === 'minefy-tablet-3d' && e.data.action === 'close' && viewer.open) viewer.close();
  }, {signal});
 }
 for (const dialog of [panorama, viewer].filter(Boolean)) {
  qa('[data-launch-close]', dialog).forEach(b => b.addEventListener('click', () => dialog.close(), {signal}));
  dialog.addEventListener('click', e => {
   if (e.target !== dialog) return;
   const b = dialog.getBoundingClientRect();
   if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) dialog.close();
  }, {signal});
 }

 motion(); resize();
 if (location.hash === '#tablet-industrial') { load(); scrollTo({top: heroTop() + range, behavior: 'instant'}); at = 1; }
 if (document.readyState === 'complete') setTimeout(load, 1200);
 else addEventListener('load', () => setTimeout(load, 1200), {once: true, signal});
 addEventListener('pagehide', e => { if (!e.persisted) { off.abort(); observer.disconnect(); } });
 hero.dataset.launch = 'ready';
}
init();
