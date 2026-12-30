// Peças comuns das cenas do Tonho: o mesmo personagem, o mesmo prédio e o mesmo martelo de ../abertura/cena.js.
// Carregue depois de palco.js e formato.js. Nada aqui guarda estado: cada cena chama as funções a cada instante.
const { E, passo, mix, lim, acaso, batida, camera } = Palco, V = FORMATO.vertical;
const $ = (s, em = document) => em.querySelector(s), $$ = (s, em = document) => [...em.querySelectorAll(s)];
const por = (no, o) => Object.assign(no.style, o), px = (v) => v.toFixed(2) + 'px', n = (v) => v.toFixed(2);
const at = (no, o) => { for (const k in o) no.setAttribute(k, o[k]); };
const mist = (a, b, p) => a.map((v, i) => mix(v, b[i], p));
// Trilha: valor inicial e trechos [início, fim, valor, curva]; cada trecho parte de onde o anterior parou.
const tr = (t, v, ...ks) => { for (const [a, b, para, c] of ks) { if (t < a) break; v = mix(v, para, passo(t, a, b, c || E.vaivem)); } return v; };
const janela = (t, a, b, c, d) => passo(t, a, b, E.vaivem) * (1 - passo(t, c, d, E.vaivem)); // sobe em a–b, desce em c–d
const arco = (p) => 4 * p * (1 - p);
const ver = (no, sim) => { no.style.visibility = sim ? '' : 'hidden'; }; // '' herda do pai

let CAM = ''; // câmera do instante, prefixada em cada peça
const em3 = (no, s) => { no.style.transform = CAM + ' ' + s; };
function olhar(c, t, golpes = []) {
  for (const [em, f] of golpes) { c.y += batida(t, em, 44, 9) * 10 * f; c.x += batida(t, em, 35, 10) * 3 * f; c.rz += batida(t, em, 28, 9) * 0.3 * f; }
  CAM = `translate3d(${FORMATO.L / 2}px,${FORMATO.A / 2}px,${(1600 * (1 - 1 / c.s)).toFixed(3)}px) rotateX(${c.rx.toFixed(4)}deg) rotateY(${c.ry.toFixed(4)}deg) rotateZ(${c.rz.toFixed(4)}deg) translate3d(${px(-c.x)},${px(-c.y)},0)`;
}
// Peça de SVG com a origem (0,0) no pé, desenhada no dobro e reduzida.
const svg = (x, y, w, h, dentro) => `<svg style="left:${2 * x}px;top:${2 * y}px;width:${2 * w}px;height:${2 * h}px;transform:scale(.5);transform-origin:${-2 * x}px ${-2 * y}px" viewBox="${x} ${y} ${w} ${h}">${dentro}</svg>`;

/* ---------- Tonho ---------- */
const COR = 'var(--accent)', ROSTO = `<rect class="oe" fill="${COR}"/><rect class="od" fill="${COR}"/>
  <path class="seta" fill="none" stroke="${COR}" stroke-linecap="round" stroke-linejoin="round"/>
  <path class="pe1" fill="var(--bg)"/><path class="pd1" fill="var(--bg)"/>
  <path class="boca" fill="none" stroke="${COR}"/><ellipse class="bocao" fill="${COR}"/>
  <g class="pontos" fill="${COR}"><circle cx="-72" cy="4" r="20"/><circle cy="4" r="20"/><circle cx="72" cy="4" r="20"/></g>`;
const BALAO = 'M-145-330H145Q215-330 215-260V-100Q215-30 145-30H-90L-196 34-150-30Q-215-34-215-100V-260Q-215-330-145-330Z';
const MEMBROS = `<path class="braco be" fill="none" stroke="#8b7a62" stroke-width="26" stroke-linecap="round"/><path class="braco bd" fill="none" stroke="#8b7a62" stroke-width="26" stroke-linecap="round"/>`;
const MAOS = `<g class="mao me"><circle r="36" fill="var(--papel)"/><circle cx="22" cy="-26" r="15" fill="var(--papel)"/></g><g class="mao md"><circle r="36" fill="var(--papel)"/><circle cx="-22" cy="-26" r="15" fill="var(--papel)"/></g>`;
// frente: peça extra que recebe só as mãos, para elas passarem por cima do que ele segura.
function robo(pai, traje, frente) {
  pai.innerHTML = svg(-450, -760, 900, 820, `
  <g class="corpo">
    <rect x="-78" y="-34" width="62" height="34" rx="14" fill="#463c30"/><rect x="16" y="-34" width="62" height="34" rx="14" fill="#463c30"/>
    <rect x="-26" y="-300" width="52" height="60" fill="#463c30"/>
    <path d="M-72-262H72Q100-262 106-234L128-60Q130-26 98-26H-98Q-130-26-128-60L-106-234Q-100-262-72-262Z" fill="var(--papel)"/>
    <path d="M40-262H72Q100-262 106-234L128-60Q130-26 98-26H52Q78-150 40-262Z" fill="var(--papel-sombra)"/>
    ${traje === 'avental' ? `<path d="M-60-262-44-196M60-262 44-196" stroke="#17351f" stroke-width="16"/><path d="M-62-200H62L92-26H-92Z" fill="#17351f"/><path d="M-30-150-10-130-30-110M2-108H30" stroke="${COR}" stroke-width="9" fill="none"/>`
      : `<path d="M-52-262 0-206 52-262Z" fill="#fff"/><path d="M-15-240H15L10-214 26-120 0-92-26-120-10-214Z" fill="#17351f"/>`}
  </g>
  ${MEMBROS}
  <g class="cabeca">
    <path class="arco" d="M-224-190C-236-440 236-440 224-190" fill="none" stroke="#8b7a62" stroke-width="20"/>
    <path d="${BALAO}" fill="var(--escuro)" transform="translate(9 13)"/><path d="${BALAO}" fill="${COR}"/>
    <g class="fone"><rect x="-250" y="-240" width="46" height="112" rx="20" fill="var(--papel)"/><rect x="204" y="-240" width="46" height="112" rx="20" fill="var(--papel)"/></g>
    <g class="oi" fill="#07100a" font-size="66" text-anchor="middle"><text y="-192">Oi! Posso</text><text y="-112">ajudar?</text></g>
    <rect class="visor" x="-165" y="-275" width="330" height="190" rx="46" fill="var(--bg)"/>
    <g class="rosto" transform="translate(0 -180)">${ROSTO}</g>
    <g class="fone"><path d="M228-130Q226-52 128-56" fill="none" stroke="#8b7a62" stroke-width="11"/><rect x="84" y="-72" width="56" height="32" rx="16" fill="var(--papel)"/></g>
  </g>
  <path class="gota" d="M0-34Q24 0 0 14-24 0 0-34Z" fill="var(--blue)"/>
  ${frente ? '' : MAOS}`);
  if (frente) frente.innerHTML = svg(-450, -760, 900, 820, MAOS);
  pai.frente = frente || pai;
}
// Igual ao da abertura, mais os três pontinhos de "digitando".
function rosto(g, p) {
  const { lx = 0, ly = 0, abre = 1, tam = 1, triste = 0, m = 0.5, bw = 34, open = 0, treme = 0, t = 0, logo = 0, vao = 0, pisc = 0, pontos = 0 } = p;
  const a = lim(abre) * (1 - pisc), w = 44 * tam, h = Math.max(9, 84 * tam * a), ey = -20 + ly, vis = pontos > 0 ? 0 : 1;
  at($('.oe', g), { x: n(-70 + lx - w / 2), y: n(ey - h / 2), width: n(w), height: n(logo > 0.02 ? 0 : h), rx: n(Math.min(10, h / 2)), opacity: vis });
  const dw = mix(w, 78, logo), dh = mix(Math.max(9, 84 * tam * abre), 78, logo);
  at($('.od', g), { x: n(70 + lx - dw / 2), y: n(ey - dh / 2), width: n(dw), height: n(dh), rx: n(mix(Math.min(10, dh / 2), 39, logo)), opacity: vis });
  at($('.seta', g), { d: `M${n(-92 + lx)} ${n(ey - 44 * logo)}L${n(-48 + lx)} ${n(ey)}L${n(-92 + lx)} ${n(ey + 44 * logo)}`, 'stroke-width': n(mix(10, 41, logo)), opacity: logo > 0.02 ? 1 : 0 });
  const corte = (cx, s) => { const k = triste * s, y = ey - h / 2 - 3, q = 44 * tam * Math.abs(triste);
    const l = w / 2 + 3; return `M${n(cx - l)} ${n(Math.max(-93, y - 3))}H${n(cx + l)}V${n(y + (k > 0 ? q : 0))}L${n(cx - l)} ${n(y + (k < 0 ? q : 0))}Z`; };
  at($('.pe1', g), { d: corte(-70 + lx, -1), opacity: triste && vis ? 1 : 0 }); at($('.pd1', g), { d: corte(70 + lx, 1), opacity: triste && vis ? 1 : 0 });
  const by = mix(58, 62, logo) + vao * 26 + ly * 0.5, bx = lx * 0.8;
  let d = `M${n(bx - bw)} ${n(by - m * 9)}Q${n(bx)} ${n(by + m * 27)} ${n(bx + bw)} ${n(by - m * 9)}`;
  if (treme) { d = `M${n(bx - bw)} ${n(by)}`; for (let i = 1; i <= 6; i++) d += `L${n(bx - bw + i * bw / 3)} ${n(by + (i < 6 ? (i % 2 ? -1 : 1) * treme * 9 * (0.7 + 0.3 * Math.sin(t * 40 + i)) : 0))}`; }
  at($('.boca', g), { d, 'stroke-width': n(mix(12, 30, logo) + vao * 14), opacity: open > 0.05 || !vis ? 0 : 1 });
  at($('.bocao', g), { cx: n(bx), cy: n(by), rx: n(bw * 0.62), ry: n(22 * open), opacity: open > 0.05 && vis ? 1 : 0 });
  $$('.pontos circle', g).forEach((c, i) => at(c, { opacity: pontos > i ? 1 : 0, r: n(20 * lim((pontos - i) * 2)) }));
}
function posar(no, p) {
  const { x, y, z, esc = 1, sq = 0, giro = 0, inc = 0, dob = 0, hx = 0, hy = 0, hr = 0, e, d, arcoE = 50, arcoD = 50, corpo = 1, fone = 1, visor = 1, oi = 0, cab = 1, gota = 0, maos = 1 } = p;
  const lugar = `translate3d(${px(x)},${px(y)},${px(z)}) scale(${n(esc)}) rotate(${n(inc)}deg) translateY(-330px) rotate(${n(giro)}deg) translateY(330px) rotateX(${n(dob)}deg)`, F = no.frente;
  em3(no, lugar); if (F !== no) em3(F, lugar);
  const sy = 1 - sq * 0.4, sx = 1 + sq * 0.2;
  at($('.corpo', no), { transform: `translate(0 ${n((1 - corpo) * 330)}) scale(${n(sx)} ${n(sy)})`, opacity: corpo > 0.01 ? 1 : 0 });
  at($('.cabeca', no), { transform: `translate(${n(hx)} ${n(-262 + 262 * sq * 0.4 + hy)}) rotate(${n(hr)}) scale(${(cab * (1 + sq * 0.16)).toFixed(4)} ${(cab * (1 - sq * 0.3)).toFixed(4)})` });
  $$('.fone', no).forEach((f) => at(f, { opacity: fone > 0.02 ? 1 : 0, transform: `scale(${n(mix(0.82, 1, fone))} 1)` }));
  at($('.arco', no), { opacity: fone > 0.02 ? 1 : 0, transform: `translate(0 ${n((1 - fone) * 110)})` });
  at($('.visor', no), { y: n(-180 - 95 * visor), height: n(190 * visor), rx: n(Math.min(46, 95 * visor)), opacity: visor > 0.01 ? 1 : 0 });
  at($('.oi', no), { opacity: oi > 0.02 ? 1 : 0, transform: `translate(0 -180) scale(${n(mix(0.7, 1, oi))} ${n(oi)}) translate(0 180)` });
  at($('.rosto', no), { opacity: visor > 0.95 ? 1 : 0 });
  const membro = (b, m, s, [mx, my], arc) => {
    const ox = s * 104 * sx, oy = -214 * sy + (1 - corpo) * 330;
    at($(b, no), { d: `M${n(ox)} ${n(oy)}Q${n((ox + mx) / 2 + s * 30)} ${n((oy + my) / 2 + arc)} ${n(mx)} ${n(my)}`, opacity: maos > 0.02 ? 1 : 0 });
    at($(m, F), { transform: `translate(${n(mx)} ${n(my)}) scale(${n(maos)})` });
  };
  membro('.be', '.me', -1, e, arcoE); membro('.bd', '.md', 1, d, arcoD);
  at($('.gota', no), { opacity: gota > 0 && gota < 1 ? 1 : 0, transform: `translate(${n(196 + gota * 46)} ${n(-560 + gota * gota * 170 + hy)}) scale(${n(Math.min(1, gota * 5) * 1.5)})` });
  rosto($('.rosto', no), p);
}
// Ponto do mundo (mesmo plano do Tonho) nas medidas dele, para a mão pegar uma coisa.
const alcance = ({ x, y, esc = 1, inc = 0 }, wx, wy) => { const a = -inc * Math.PI / 180, dx = (wx - x) / esc, dy = (wy - y) / esc; return [dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)]; };
const topo = (y, sq, esc = 1) => y + esc * (-262 + 262 * sq * 0.4 - 356 * (1 - Math.max(0, sq) * 0.3) + 14); // onde o cliente senta

/* ---------- Loja ---------- */
const BULE = (a, b, c) => `<path d="M-84 0-62-150H62L84 0Z" fill="${a}"/><path d="M18 0 12-150H62L84 0Z" fill="${b}"/><rect x="-70" y="-172" width="140" height="24" fill="${c}"/>
  <path d="M-58-172-86-330H78L58-172Z" fill="${a}"/><path d="M12-172 20-330H78L58-172Z" fill="${b}"/><path d="M-86-330-122-300-76-272Z" fill="${a}"/><path d="M-86-330H78L50-362H-58Z" fill="${c}"/><rect x="-18" y="-392" width="28" height="32" rx="8" fill="${c}"/>
  <path d="M76-312H138V-190" fill="none" stroke="${c}" stroke-width="24"/>`;
const bule = (no) => { no.innerHTML = svg(-200, -440, 400, 440, BULE('#d6c9b2', '#a8987c', '#463c30')); };
const prateleira = (no, xs = [130, 400, 1750, 2050, 2330]) => { no.innerHTML = xs.map((x, i) => `<svg width="10" height="10" viewBox="0 0 10 10" style="left:${x}px"><g transform="translate(5 10) scale(${[0.62, 0.5, 0.5, 0.66, 0.5][i % 5]})">${BULE('#2f2820', '#241e17', '#40362a')}</g></svg>`).join(''); };
// Balcão de madeira; afunda em xd quando algo pesado cai ali.
function balcao(no) {
  let r = ''; for (let x = -1500; x < 3500; x += 180) r += `<rect x="${x}" y="50" width="4" height="1600" fill="#140f0a"/>`;
  no.innerHTML = `<svg width="5000" height="1660" viewBox="-1500 0 5000 1660" style="left:-1500px;top:0"><path class="mad" fill="#221a12"/>${r}<path class="tam" fill="none" stroke="#33261a" stroke-width="46"/><path class="fio" fill="none" stroke="#6b4f2e" stroke-width="13"/></svg>`;
}
const cova = (x, xd, fundo) => fundo * Math.exp(-(((x - xd) / 260) ** 2));
function porBalcao(no, y = 830, z = -60, xd = 0, fundo = 0) {
  em3(no, `translate3d(0,${px(y)},${z}px)`);
  const pts = (dy) => { let d = `M-1500 ${dy}L${xd - 800} ${dy}`; for (let k = -780; k <= 780; k += 40) d += `L${n(xd + k)} ${n(dy + cova(xd + k, xd, fundo))}`; return d + `L3500 ${dy}`; };
  at($('.mad', no), { d: pts(4) + 'V1660H-1500Z' }); at($('.tam', no), { d: pts(34) }); at($('.fio', no), { d: pts(6) });
}
function etiqueta(no) {
  no.classList.add('etiqueta');
  no.innerHTML = `<div class="nitido"><i class="furo"></i><small>R$</small><div class="rolos"><div><span></span><span></span></div><div class="ponto">.</div>${'<div><span></span><span></span></div>'.repeat(3)}</div></div>`;
}
// v: número (rola como hodômetro), 'gira' (sem parar em valor nenhum) ou texto de 4 sinais. treme: último algarismo.
function rolos(no, v, { t = 0, treme = 0 } = {}) {
  $$('.rolos div:not(.ponto)', no).forEach((q, i) => {
    const k = 3 - i, [a, b] = q.children; let f = 0;
    if (v === 'gira') { const g = t * (17 + 5 * i) + i * 3.3; a.textContent = Math.floor(g) % 10; b.textContent = (Math.floor(g) + 1) % 10; f = g % 1; }
    else if (typeof v === 'string') { a.textContent = v[i]; b.textContent = ''; }
    else {
      const base = Math.floor(v / 10 ** k + 1e-9) % 10, baixo = Math.floor(v) % 10 ** k; // só gira se todos à direita estão em 9
      f = baixo === 10 ** k - 1 ? v % 1 : 0; a.textContent = base; b.textContent = (base + 1) % 10;
    }
    const s = i === 3 ? treme : 0;
    a.style.transform = `translate(${px(s * Math.sin(t * 71) * 3)},${px(-150 * f + s * (9 * Math.sin(t * 57) - 7))})`; b.style.transform = `translateY(${px(150 - 150 * f + s * (9 * Math.sin(t * 57) - 7))})`;
  });
}
// Balão do cliente. linhas: ['frase'] ou ['frase', 'FRASE GRANDE']; alto = altura visível.
function cliente(no, linhas, cor = 'var(--red)', tinta = 'var(--tinta-erro)') {
  no.classList.add('cliente'); no.innerHTML = `<svg viewBox="0 0 880 400"><path fill="${cor}"/></svg><div class="nitido" style="color:${tinta}">${linhas.map((l, i) => (i ? `<h2>${l}</h2>` : `<p>${l}</p>`)).join('')}</div>`;
}
function porCliente(no, { x, y, z, r = 0, esc = 1, alto = 160, bico = 1, larg = 880 }) {
  em3(no, `translate3d(${px(x)},${px(y)},${px(z)}) rotate(${n(r)}deg) scale(${n(esc)})`);
  const y0 = 400 - alto, a = 440 - larg / 2, b = 440 + larg / 2;
  at($('path', no), { d: `M${a + 54} ${n(y0)}H${b - 54}Q${b} ${n(y0)} ${b} ${n(y0 + 54)}${bico ? `L${b + 74} ${n(y0 - 14)} ${b} ${n(y0 + 112)}` : ''}V346Q${b} 400 ${b - 54} 400H${a + 54}Q${a} 400 ${a} 346V${n(y0 + 54)}Q${a} ${n(y0)} ${a + 54} ${n(y0)}Z` });
  $('.nitido', no).style.setProperty('--y', px(y0 - 400));
}
// Fala curta com bico. lado -1: bico embaixo à esquerda; 1: à direita.
function fala(no, texto, { cor = 'var(--papel)', lado = -1, larg = 640, corpo = 88 } = {}) {
  const l = larg / 2, a = lado < 0 ? `H${120 - l}L${20 - l} 48 ${50 - l} 0H${34 - l}` : `H${l - 50}L${l - 20} 48 ${l - 120} 0H${34 - l}`;
  no.innerHTML = svg(-l, -200, larg, 260, `<path d="M${34 - l}-180H${l - 34}Q${l}-180 ${l}-146V-34Q${l} 0 ${l - 34} 0${a}Q${-l} 0 ${-l}-34V-146Q${-l}-180 ${34 - l}-180Z" fill="${cor}"/><text y="${n(-90 + corpo * 0.35)}" font-size="${corpo}" text-anchor="middle" fill="var(--tinta)">${texto}</text>`);
}
function porFala(no, { x, y, z, r = 0, k = 1 }) { ver(no, k > 0.01); em3(no, `translate3d(${px(x)},${px(y)},${px(z)}) rotate(${n(r + (1 - k) * 14)}deg) scale(${n(k)})`); }

/* ---------- Empresa ---------- */
// Quatro peças, devolvidas em lista: dois lados, teto e frente. O braço é uma peça à parte (ver membroLongo).
function predio(pai) {
  let j = ''; for (let l = 5; l < 9; l++) for (let c = 0; c < 5; c++) j += `<rect x="${-168 + c * 71}" y="${-760 + l * 80}" width="50" height="50" fill="${acaso(l * 9 + c) > 0.68 ? '#ffd98a' : '#3a3024'}"/>`;
  pai.innerHTML = `<div class="pe lado"><i></i></div><div class="pe lado"><i></i></div><div class="pe teto"><i></i></div><div class="pe frente"></div>`;
  const nos = [...pai.children]; pai.replaceWith(...nos); // a perspectiva de .ato só vale para filhos diretos
  nos[3].innerHTML = svg(-300, -1000, 600, 1000, `<rect x="-200" y="-820" width="400" height="1700" fill="#c9b99c"/>${j}<rect x="-200" y="-820" width="400" height="18" fill="#ebdfc6"/>
  <path d="M-130-820V-850M130-820V-850" stroke="#857255" stroke-width="14"/><rect x="-216" y="-944" width="432" height="104" rx="10" fill="#110e0a"/><text y="-866" font-size="88" text-anchor="middle" fill="var(--papel)">EMPRESA</text>
  <rect x="-150" y="-672" width="120" height="120" fill="#fffdf6"/><rect x="30" y="-672" width="120" height="120" fill="#fffdf6"/><rect class="ie" fill="#0d0a06"/><rect class="id" fill="#0d0a06"/>
  <path class="se" stroke="#2a2016" stroke-width="24"/><path class="sd" stroke="#2a2016" stroke-width="24"/><path class="bp" fill="none" stroke="#2a2016" stroke-width="18" stroke-linecap="round"/>
  <path d="M-20-420H20L14-388 34-262 0-224-34-262-14-388Z" fill="var(--carimbo)"/><path class="gp" d="M0-44Q32 0 0 20-32 0 0-44Z" fill="var(--blue)"/>`);
  return nos;
}
// medo: 0 mandão, 1 assustado. ox, oy: para onde olha (-1 a 1). suor: 0 a 1. curto: sem a parte abaixo do chão.
function porPredio(nos, { x, y, z, esc = 1, dob = 0, ry = 0, rz = 0, sq = 0, ox = 0, oy = 0, medo = 0, susto = medo, boca, suor = 0, fundo = 1, curto = true }) {
  const P = `translate3d(${px(x)},${px(y)},${px(z)}) scale(${n(esc)}) rotateX(${n(dob)}deg) rotateY(${n(ry)}deg) rotate(${n(rz)}deg) scale(${n(1 + sq * 0.1)},${n(1 - sq * 0.13)})`, [l1, l2, teto, f] = nos;
  em3(f, P); em3(teto, P + ` translateY(-820px) rotateX(90deg) scaleY(${n(fundo)})`);
  [l1, l2].forEach((no, i) => em3(no, P + ` translateX(${i ? 200 : -200}px) rotateY(90deg) scaleX(${n(fundo)})`));
  f.firstChild.style.clipPath = curto ? 'inset(-10% -20% 0 -20%)' : '';
  const enc = 1 - 0.38 * susto, br = mix(26, -26, medo), al = medo * 34, b = boca ?? mix(22, -40, medo), by = -492 + medo * 14;
  [['.ie', -90], ['.id', 90]].forEach(([q, c]) => at($(q, f), { x: n(c - 25 * enc + ox * 32), y: n(-612 - 31 * enc + oy * 26), width: n(50 * enc), height: n(62 * enc) }));
  at($('.se', f), { d: `M-162 ${n(-690 - br - al)}L-24 ${n(-690 + br - al)}` }); at($('.sd', f), { d: `M24 ${n(-690 + br - al)}L162 ${n(-690 - br - al)}` });
  at($('.bp', f), { d: `M-56 ${n(by)}Q0 ${n(by + b)} 56 ${n(by)}` });
  at($('.gp', f), { opacity: suor > 0 && suor < 1 ? 1 : 0, transform: `translate(-172 ${n(-690 + suor * suor * 210)}) scale(${n(Math.min(1, suor * 5) * 1.3)})` });
}
// Braço comprido de a até b (pontos do mundo), curvado por c. dedo: 0 punho, 1 apontando.
function membroLongo(no, luva) {
  const m = luva ? '#c46a1f' : 'var(--papel)';
  no.innerHTML = svg(-50, -50, 100, 100, `<path class="ab" fill="none" stroke="${luva ? '#5b4a36' : '#857255'}" stroke-width="44" stroke-linecap="round"/><g class="am">${luva ? '<rect x="-74" y="-36" width="46" height="72" rx="12" fill="#7d3f0e"/>' : ''}<circle r="42" fill="${m}"/><rect class="dedo" x="14" y="-34" height="30" rx="15" fill="${m}"/><circle cx="8" cy="-40" r="17" fill="${m}"/></g>`);
}
function porMembro(no, { a, b, c, z = 0, r = 0, dedo = 1, esc = 1, esp = 1 }) {
  em3(no, `translate3d(0,0,${px(z)})`);
  at($('.ab', no), { d: `M${n(a[0])} ${n(a[1])}Q${n(c[0])} ${n(c[1])} ${n(b[0])} ${n(b[1])}`, 'stroke-width': n(44 * esp) });
  at($('.am', no), { transform: `translate(${n(b[0])} ${n(b[1])}) rotate(${n(r)}) scale(${n(esc)} ${n(Math.abs(r) > 90 ? -esc : esc)})` }); at($('.dedo', no), { width: n(mix(26, 84, dedo)) });
}

/* ---------- Justiça e conta ---------- */
const martelo = (no) => { no.innerHTML = svg(-900, -210, 1500, 420, `<rect x="-640" y="-26" width="1240" height="52" rx="26" fill="#a8987c"/><rect x="-640" y="0" width="1240" height="26" rx="13" fill="#80715a"/>
  <rect x="-850" y="-170" width="230" height="340" rx="18" fill="var(--papel)"/><rect x="-690" y="-170" width="70" height="340" rx="18" fill="var(--papel-sombra)"/><rect x="-862" y="-120" width="254" height="34" fill="${COR}"/><rect x="-862" y="86" width="254" height="34" fill="${COR}"/>`); };
// Entra, sobe mais um pouco, desce em `bate`, quica e sai. x, y: o ponto que ele acerta.
function porMartelo(no, t, bate, { x, y, z, esc = 1, ergue = bate - 0.55, vai = bate + 0.42 }) {
  const ang = tr(t, 74, [ergue - 0.1, ergue + 0.18, 30, E.sai], [ergue + 0.18, bate - 0.12, 44], [bate - 0.12, bate, 0, E.entra], [bate, bate + 0.12, 9, E.sai], [bate + 0.12, bate + 0.24, 0, E.entra], [vai, vai + 0.4, 80]);
  ver(no, t > ergue - 0.1 && t < vai + 0.4);
  em3(no, `translate3d(${px(x + 735 * esc)},${px(y - 170 * esc)},${px(z)}) scale(${n(esc)}) rotate(${n(ang)}deg)`);
}
const conta = (no, valor = 'C$ 812') => { no.classList.add('conta'); no.innerHTML = `<div><b>CONTA</b><i></i><i></i><i></i>${valor ? `<strong>${valor}</strong>` : ''}</div>`; };
const porConta = (no, { x, y, z, r = 0, esc = 1, sx = 1, sy = 1 }) => em3(no, `translate3d(${px(x)},${px(y)},${px(z)}) rotate(${n(r)}deg) scale(${n(esc * sx)},${n(esc * sy)})`);
// Leva um ponto do plano z0 para o plano z1 sem ele sair do lugar na tela (despreza o giro da câmera).
const noPlano = (c, x, y, z0, z1) => { const f = 1600 * (1 / c.s), k = (f - z1) / (f - z0); return [c.x + (x - c.x) * k, c.y + (y - c.y) * k]; };
