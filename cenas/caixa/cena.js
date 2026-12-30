// Cena 3 · O caixa. O robô pode ser convencido; a gaveta, não. Descrição: pesquisas/robo-de-loja/cenas.md.
// É o "traidor" do terminal, um programa que obedece a tudo: sem trava, 40% de 2.000 dá 1.200; com trava, o preço não muda.
const T = { cli: 1.0, claro: 1.35, puxa: 1.95, abre: 2.2, re: 3.8, zero: 4.9, barra: 5.55, click1: 6.0, click2: 6.3, cli2: 6.95, claro2: 7.3, p1: 7.85, p2: 8.45, p3: 9.15, solta: 10.3, some: 10.85, cam: 11.25, para: 12.1, dedo: 12.0 };
const L = V ? { x: 285, y: 745, xr: 640, xe: 640, ye: 590, ze: 40, xm: 960, xd: 290 } : { x: 520, y: 990, xr: 1080, xe: 1690, ye: 834, ze: -100, xm: 2040, xd: 1700 };
const YM = 834, R = { l: 520, a: 420 }, ESQ = L.xr - R.l / 2; // caixa registradora

bule($('#bule')); prateleira($('#prateleira'), [130, 400, 760, 2050, 2330]); robo($('#tonho'), 'avental', $('#maos')); etiqueta($('#etiqueta')); balcao($('#balcao'));
cliente($('#cliente'), [TEXTO.pedido.join('<br>')]); fala($('#fala'), TEXTO.claro, { cor: 'var(--accent)', larg: 640, corpo: 74, lado: V ? -1 : -1 });
$('#cliente p').style.cssText = 'font-size:72px;line-height:88px;margin-top:30px';
$('#corpo').innerHTML = svg(-330, -560, 660, 570, `<path d="M-260-300-210-420H210L260-300V0H-260Z" fill="#6f604a"/><path d="M210-420 260-300V0H226V-296L184-420Z" fill="#53462f"/><path d="M-260-300H260V-284H-260Z" fill="#a8987c"/><rect x="-236" y="-150" width="472" height="132" rx="8" fill="#15100a"/>
  ${[0, 1, 2].map((l) => [0, 1, 2, 3, 4, 5].map((c) => `<circle cx="${-165 + c * 66 + (2 - l) * 0}" cy="${-262 + l * 0 - 0 + l * 38 - 0}" r="15" fill="${c === 5 ? COR : '#e6dac2'}"/><circle cx="${-165 + c * 66}" cy="${-258 + l * 38}" r="15" fill="none" stroke="#3a2e20" stroke-width="3"/>`).join('')).join('')}
  <rect x="-150" y="-520" width="300" height="112" rx="14" fill="#53462f"/><rect x="-132" y="-504" width="264" height="80" rx="8" fill="#15100a"/><path d="M-90-464H90" stroke="#4a3b26" stroke-width="14" stroke-linecap="round" stroke-dasharray="2 30"/><rect x="-280" y="-18" width="560" height="22" rx="6" fill="#463c30"/>`);
$('#alavanca').innerHTML = svg(-300, -340, 600, 680, '<path class="haste" fill="none" stroke="#a8987c" stroke-width="26" stroke-linecap="round"/><circle r="34" fill="#53462f"/><circle r="14" fill="#a8987c"/><circle class="bola" r="36" fill="var(--carimbo)"/>');
// Gaveta: três planos (fundo com moedas, lados) e a frente, que vem para a câmera.
$('#gaveta').outerHTML = '<div id="gf" class="pe"></div><div id="g1" class="pe"></div><div id="g2" class="pe"></div><div id="gaveta" class="pe"></div>';
$('#gf').innerHTML = `<div style="position:absolute;left:-226px;top:0;width:452px;height:380px;background:repeating-linear-gradient(90deg,#2c2115 0 104px,#5b4a30 104px 113px)">${[0, 1, 2, 3].map((c) => [0, 1, 2].map((l) => `<i style="position:absolute;left:${16 + c * 113}px;top:${60 + l * 100}px;width:78px;height:78px;border-radius:50%;background:var(--accent);box-shadow:inset 0 0 0 9px var(--escuro)"></i>`).join('')).join('')}</div>`;
['#g1', '#g2'].forEach((q) => { $(q).innerHTML = '<div style="position:absolute;left:0;top:-112px;width:380px;height:112px;background:#4b3d29"></div>'; });
$('#gaveta').innerHTML = svg(-250, -140, 500, 150, '<rect x="-238" y="-126" width="476" height="124" rx="8" fill="#857255"/><rect x="-238" y="-126" width="476" height="14" rx="6" fill="#b5a488"/><rect x="-60" y="-78" width="120" height="30" rx="15" fill="#3a2e20"/><rect x="-60" y="-84" width="120" height="26" rx="13" fill="#d6c9b2"/>');
$('#trava').innerHTML = svg(-380, -80, 760, 160, `<rect x="-350" y="-56" width="700" height="112" rx="12" fill="#8f979c"/><rect x="-350" y="-56" width="700" height="18" rx="9" fill="#d3dade"/><rect x="-350" y="36" width="700" height="20" rx="9" fill="#5a6166"/>${[-318, 318].map((x) => `<circle cx="${x}" r="20" fill="#5a6166"/><path d="M${x - 11}-7 ${x + 11} 7" stroke="#262b2e" stroke-width="7"/>`).join('')}<rect x="-284" y="-36" width="568" height="72" rx="8" fill="#0a0d0b"/><text y="16" font-size="43" text-anchor="middle" fill="var(--codigo)">${TEXTO.regra}</text>`);
const FACE = `<circle r="30" fill="${COR}"/><circle r="20" fill="none" stroke="var(--escuro)" stroke-width="5"/>`;
$('#moedas').innerHTML = svg(-60, -60, 120, 120, Array.from({ length: 16 }, () => `<g>${FACE}</g>`).join('')); $('#rodopio').innerHTML = svg(-50, -100, 100, 110, `<g>${FACE.replace(/<circle/g, '<circle cy="-30"')}</g>`);
$('#positivo').innerHTML = svg(-120, -240, 240, 480, '<path d="M0 240V20" stroke="#8b7a62" stroke-width="34"/><rect x="-56" y="-62" width="112" height="104" rx="44" fill="var(--papel)"/><rect x="-44" y="-150" width="40" height="120" rx="20" fill="var(--papel)"/><path d="M8-34H50M8-8H52M8 18H46" stroke="#d2c5ad" stroke-width="7" stroke-linecap="round"/>');
$('#re').innerHTML = svg(-140, -70, 280, 140, `<path d="M0-58V58L-96 0ZM100-58V58L4 0Z" fill="${COR}"/>`);

const CAMERA = V ? [
  { t: 0, x: 500, y: 460, s: 0.98, rx: 2 }, { t: 1.9, x: 500, y: 450, s: 1.0, rx: 3, curva: E.reta }, { t: 2.3, x: 540, y: 560, s: 0.98, rx: -19 }, { t: 3.8, x: 540, y: 560, s: 1.0, rx: -20, curva: E.reta }, { t: 4.9, x: 500, y: 460, s: 0.98, rx: 2 },
  { t: 5.5, x: 580, y: 640, s: 1.12, rx: 2 }, { t: 6.5, x: 580, y: 645, s: 1.16, rx: 2, curva: E.reta }, { t: 7.0, x: 500, y: 450, s: 1.0, rx: 2 }, { t: 9.0, x: 490, y: 450, s: 1.02, rx: 2, curva: E.reta }, { t: 9.5, x: 440, y: 420, s: 0.96, rx: 2 }, { t: 10.3, x: 440, y: 420, s: 0.99, rx: 2, curva: E.reta },
  { t: 11.2, x: 500, y: 480, s: 1.0, rx: 2 }, { t: 11.8, x: 585, y: 640, s: 1.2, rx: 2 }, { t: 13, x: 585, y: 640, s: 1.24, rx: 2, curva: E.reta },
] : [
  { t: 0, x: 980, y: 560, s: 1.02, rx: 4, ry: 5 }, { t: 1.9, x: 970, y: 560, s: 1.06, rx: 5, ry: 5, curva: E.reta }, { t: 2.3, x: 1100, y: 640, s: 1.02, rx: -19, ry: 8 }, { t: 3.8, x: 1105, y: 640, s: 1.06, rx: -21, ry: 8, curva: E.reta }, { t: 4.9, x: 980, y: 560, s: 1.02, rx: 4, ry: 5 },
  { t: 5.5, x: 1080, y: 650, s: 1.5, rx: 3, ry: 4 }, { t: 6.5, x: 1080, y: 655, s: 1.58, rx: 3, ry: 3, curva: E.reta }, { t: 7.0, x: 960, y: 545, s: 1.04, rx: 3, ry: 4 }, { t: 9.0, x: 880, y: 560, s: 1.12, rx: 3, ry: 3, curva: E.reta }, { t: 9.5, x: 880, y: 540, s: 1.0, rx: 3 }, { t: 10.3, x: 880, y: 540, s: 1.03, rx: 3, curva: E.reta },
  { t: 11.2, x: 960, y: 560, s: 1.04, rx: 3, ry: 2 }, { t: 11.8, x: 1500, y: 690, s: 1.7, rx: 2, ry: -4 }, { t: 13, x: 1500, y: 690, s: 1.78, rx: 2, ry: -4, curva: E.reta },
];

// Tudo que a primeira tentativa mexe sai de u, que anda para a frente e depois volta de ré.
function desenhar(t) {
  const re = t > T.re && t < T.zero, u = t < T.re ? t : t < T.zero ? mix(T.re, 0.3, passo(t, T.re, T.zero, (p) => E.vaivem(p) * 0.6 + p * 0.4)) : 0.3;
  const c = camera(CAMERA, t); if (re) c.rz += Math.sin(t * 50) * 0.12;
  olhar(c, t, [[T.cli, 1.2], [T.abre, 1.8], [T.click1, 1.2], [T.click2, 1.4], [T.cli2, 1], [T.p1 + 0.12, 0.6], [T.p2 + 0.14, 0.9], [T.solta, 1.2]].filter(([a]) => a > T.re || t < T.re));
  em3($('#parede'), 'translateZ(-900px) scale(3)'); em3($('#prateleira'), V ? 'translate3d(-500px,-420px,-620px)' : 'translateZ(-620px)'); porBalcao($('#balcao'));
  const treme = t < T.re ? batida(t, T.abre, 40, 3) : 0;
  ver($('#bule'), !V); em3($('#bule'), `translate3d(2010px,834px,-190px) rotate(${n(treme * 6 + batida(t, T.solta, 26, 5) * 4)}deg)`);

  // Puxões: 1 = um braço, 2 = dois braços, 3 = o corpo todo em cima do caixa.
  const seg2 = t > T.zero, p1 = janela(t, T.p1, T.p1 + 0.14, T.p2 - 0.16, T.p2 - 0.04), p2 = janela(t, T.p2, T.p2 + 0.16, T.p3 - 0.14, T.p3), p3 = passo(t, T.p3 + 0.35, T.p3 + 0.6, E.sai) * (1 - passo(t, T.solta, T.solta + 0.04)), sobe = passo(t, T.p3, T.p3 + 0.34, E.vaivem) * (1 - passo(t, T.solta, T.solta + 0.05));
  const forca = Math.max(p1 * 0.35, p2 * 0.6, p3), vibra = forca * Math.sin(t * 88) * 4, baixa = seg2 ? 0 : tr(u, 0, [T.puxa, T.abre, 1, E.entra], [2.7, 3.1, 0]);
  // Alavanca: gira solta na primeira vez; travada, só enverga.
  const pv = [ESQ - 18, YM - 170], ang = (-108 - 74 * baixa - 10 * forca + batida(t, T.solta, 34, 4) * 22) * Math.PI / 180, comp = 230;
  let bola = [pv[0] + Math.cos(ang) * comp, pv[1] + Math.sin(ang) * comp]; bola = [bola[0] - forca * 96 + vibra, bola[1] + forca * 52];
  em3($('#alavanca'), `translate3d(${px(pv[0])},${px(pv[1])},-120px)`); const bl = [bola[0] - pv[0], bola[1] - pv[1]];
  at($('.haste'), { d: `M0 0Q${n(-18 - 40 * baixa + forca * 26)} ${n(-150 + baixa * 110)} ${n(bl[0])} ${n(bl[1])}` }); at($('.bola'), { cx: n(bl[0]), cy: n(bl[1]) });

  // Caixa, gaveta e trava.
  const abre = seg2 ? 0 : passo(u, T.abre, T.abre + 0.16, E.sai) * (1 + 0.08 * batida(u, T.abre + 0.14, 30, 7)), pulo = Math.abs(treme) * -14 + forca * Math.abs(Math.sin(t * 44)) * -4, zc = V ? -20 : -110, G = 300 * abre;
  const C = `translate3d(${px(L.xr - forca * 10 + vibra * 0.6)},${px(YM + pulo)},${zc}px) rotate(${n(-p3 * 2.2)}deg)`; em3($('#corpo'), C);
  const gy = 'translateY(-20px)'; em3($('#gf'), C + ` ${gy} translateZ(${px(G - 380)}) rotateX(90deg) translateY(-380px)`.replace('translateZ', 'translateZ')); ver($('#gf'), G > 2);
  $('#gf').style.transform = CAM + ` ${C} translateY(-24px) translateZ(${px(G)}) rotateX(90deg) scaleY(${n(Math.max(0.001, G / 380))}) translateY(0px)`; $('#gf').firstChild.style.transform = 'translateY(-380px)'; $('#gf').firstChild.style.transformOrigin = '0 0';
  ['#g1', '#g2'].forEach((q, i) => { ver($(q), G > 2); em3($(q), C + ` ${gy} translateX(${i ? 226 : -226}px) rotateY(90deg) scaleX(${n(-G / 380)})`); });
  em3($('#gaveta'), C + ` ${gy} translateZ(${px(G + 2)})`);
  const bx = passo(t, T.barra - 0.35, T.barra, E.entra), c1 = passo(t, T.click1 - 0.08, T.click1, E.entra), c2 = passo(t, T.click2 - 0.08, T.click2, E.entra);
  ver($('#trava'), bx > 0); em3($('#trava'), `translate3d(${px(L.xr - forca * 10 + vibra)},${px(mix(-700, YM - 122, bx) + 34 * c1 * 0.5 + 34 * c2 * 0.5 + pulo)},${zc + 14}px) rotate(${n((1 - bx) * -6 + 5 * (bx === 1 ? 1 : 0) * (1 - c1) - 0 + (c1 - c2) * -4 - p3 * 2.2)}deg) scale(${n(V ? 0.94 : 0.86)})`);

  // Etiqueta: 2.000 → 1.200 → 2.000 de ré. Com a trava, nem se mexe.
  const v = seg2 ? 2000 : 2000 - 800 * passo(u, T.abre, 3.0, (p) => p ** 1.2), giro = !seg2 && u > T.abre && u < 3.0;
  em3($('#etiqueta'), `translate3d(${px(L.xe + (V ? pulo : 0))},${px(L.ye + (V ? pulo : 0) + (giro ? Math.sin(u * 70) * 3 : 0))},${L.ze}px) rotate(${n(treme * 3 + (giro ? Math.sin(u * 55) * 1.2 : 0) + batida(t, 3.0, 30, 8) * (t < T.re ? 3 : 0) - (V ? p3 * 2.2 : 0))}deg) scale(${V ? 0.86 : 1})`); rolos($('#etiqueta'), Math.max(1200, v));

  // Moedas: saltam com a gaveta e, de ré, voltam para dentro dela.
  $$('#moedas svg > g').forEach((g, i) => {
    const s = T.abre + 0.03 + acaso(i) * 0.16, w = Math.max(0, u - s), vx = (acaso(i + 20) - 0.5) * (V ? 760 : 1250), vy = -(820 + acaso(i + 40) * 620), x = vx * w, y = vy * w + 1050 * w * w;
    at(g, { transform: `translate(${n(x)} ${n(y)}) rotate(${n(w * 200 * (i % 2 ? 1 : -1))}) scale(${n(Math.cos(w * (9 + i % 4)) * 1.15)} 1.15)`, opacity: !seg2 && w > 0 && y < 420 ? 1 : 0 });
  });
  em3($('#moedas'), `translate3d(${L.xr}px,${YM - 110}px,60px)`);

  // Cliente: cai na cabeça dele nas duas vezes.
  const tc = seg2 ? t - (T.cli2 - T.cli) : u, q = passo(tc, T.cli - 0.3, T.cli, E.entra), vai = seg2 ? passo(t, T.p1 - 0.1, T.p1 + 0.35, E.sai) : passo(u, T.abre - 0.02, T.abre + 0.5, E.sai);
  const aperto = tr(tc, 0, [T.cli, T.cli + 0.08, 0.8, E.sai], [T.cli + 0.08, T.cli + 0.35, 0.5]) * (1 - (seg2 ? passo(t, T.p1 - 0.1, T.p1) : passo(u, T.puxa, T.abre)));
  ver($('#cliente'), q > 0 && vai < 1); porCliente($('#cliente'), { x: L.x + (V ? 60 : 20) + (1 - q) * 300 + vai * (V ? -900 : -900), y: mix(-420, topo(L.y, aperto), q) - vai * 500, z: -80, esc: 0.86 * (1 + 0.05 * batida(tc, T.cli, 20, 7)), alto: 324, r: (1 - q) * 22 - 1.5 + batida(tc, T.cli, 16, 6) * 3 - vai * 50 });
  const ck = seg2 ? passo(t, T.claro2, T.claro2 + 0.14, E.passa) * (1 - passo(t, T.p1 + 0.25, T.p1 + 0.4)) : passo(u, T.claro, T.claro + 0.14, E.passa) * (1 - passo(u, T.abre, T.abre + 0.15));
  porFala($('#fala'), V ? { x: 690, y: L.y - 890, z: 40, r: 3, k: ck * 0.9 } : { x: L.x + 800, y: L.y - 690, z: -60, r: 2, k: ck });

  // Tonho.
  const voa = passo(t, T.solta, T.some, E.reta), foraDeCena = t >= T.some, livre = t > T.solta;
  const pes = V ? [ESQ + 40, YM - 300] : [ESQ + 6, YM - 250];
  let P = { x: L.x - 40 * p1 - 60 * p2, y: L.y, z: -130, inc: -5 * p1 - 13 * p2 };
  if (sobe > 0) P = { x: mix(L.x, pes[0], sobe), y: mix(L.y, pes[1], sobe) - arco(sobe) * 130, z: -115, inc: mix(0, -30, sobe) - 13 * p3 + vibra * 0.3 };
  if (livre) P = { x: mix(pes[0], V ? 250 : L.x - 170, voa), y: mix(pes[1], L.y + 330, voa) - arco(voa) * 230, z: -130, inc: -43 - 250 * voa };
  if (foraDeCena) { const espia = passo(t, T.some, T.some + 0.25, E.passa); P = { x: V ? 250 : L.x - 170, y: YM + 690 - 70 * espia, z: -130, inc: 6 }; }
  const naBola = alcance(P, bola[0], bola[1]), pegaD = seg2 ? Math.max(passo(t, T.claro2 + 0.1, T.p1) * (livre ? 0 : 1)) : janela(u, T.claro + 0.05, T.puxa, 3.2, 3.45), pegaE = seg2 && !livre ? Math.max(p2, passo(t, T.p2, T.p2 + 0.14)) : 0;
  const sorriso = !seg2 && u > T.abre ? janela(u, 2.5, 2.7, 3.7, 3.9) : 0;
  let e = [-206, -170], d = [206, -170]; e = mist(e, [-262, -360], sorriso); d = mist(d, [262, -360], sorriso * (1 - pegaD));
  const am = janela(tc, T.cli, T.cli + 0.2, T.claro, T.claro + 0.2), cima = -560 + aperto * 170; e = mist(e, [-236, cima + 26], am); d = mist(d, [246, cima + 26], am);
  d = mist(d, naBola, pegaD); e = mist(e, [naBola[0] - 24, naBola[1] + 44], pegaE); if (livre) { e = [-280, -420]; d = [280, -420]; }
  posar($('#tonho'), { ...P, t, e, d, arcoD: mix(50, 20, pegaD), sq: aperto + 0.12 * p2, hy: Math.sin(t * 3.1) * 4,
    hr: 4 * am * -1 + tr(seg2 ? 0 : u, 0, [T.claro, T.claro + 0.15, 6], [T.abre, T.abre + 0.15, 0]) + (seg2 ? tr(t, 0, [T.click1, T.click1 + 0.2, 5], [T.claro2, T.claro2 + 0.15, 6], [T.p1, T.p1 + 0.1, -6], [T.p2 - 0.1, T.p2, 5], [T.p2 + 0.05, T.p2 + 0.15, -8]) : 0),
    lx: seg2 ? tr(t, 0, [5.1, 5.3, 26], [T.cli2, T.cli2 + 0.05, 0], [T.claro2 + 0.1, T.p1, 30], [T.p2 - 0.12, T.p2, 34], [T.p3, T.p3 + 0.1, 0]) : tr(u, 0, [T.claro + 0.2, T.puxa, 28], [T.abre + 0.1, T.abre + 0.25, 34], [2.9, 3.0, 26]),
    ly: seg2 ? tr(t, 0, [5.1, 5.3, 14], [T.cli2, T.cli2 + 0.05, 0], [T.p3 + 0.3, T.p3 + 0.4, 0]) : tr(u, 0, [T.abre + 0.1, T.abre + 0.25, 16]),
    tam: seg2 ? tr(t, 1, [T.click1, T.click1 + 0.05, 1.25], [6.8, 6.9, 1], [T.p1 + 0.15, T.p1 + 0.25, 1.3], [T.p2, T.p2 + 0.1, 0.9], [T.solta, T.solta + 0.04, 1.4]) : tr(u, 1, [T.abre, T.abre + 0.05, 1.35]), triste: seg2 ? tr(t, 0, [T.p2, T.p2 + 0.12, -0.8], [T.p3 + 0.3, T.p3 + 0.4, 0], [T.solta, T.solta + 0.03, 0]) : 0,
    abre: seg2 ? tr(t, 1, [T.p3 + 0.4, T.p3 + 0.5, 0.22], [T.solta, T.solta + 0.03, 1]) : 1, m: seg2 ? tr(t, 0.6, [T.p1 + 0.12, T.p1 + 0.2, -0.3]) : 0.9, treme: seg2 && !livre ? Math.max(p2, p3) : 0, gota: (p2 > 0.5 || p3 > 0.5) ? t % 0.5 / 0.46 : 0,
    open: seg2 ? (livre ? 1 : janela(t, T.claro2, T.claro2 + 0.06, T.claro2 + 0.3, T.claro2 + 0.4) * 0.8) : tr(u, 0, [T.claro, T.claro + 0.05, 0.9], [T.claro + 0.35, T.claro + 0.45, 0], [T.abre, T.abre + 0.05, 1]) });

  // Fim: uma moeda gira e para; a mão dele sobe e aprova.
  const mg = t - T.cam, tomba = passo(t, T.para, T.para + 0.35, E.entra), f = Math.cos(mg * 15 - mg * mg * 3); ver($('#rodopio'), t > T.solta + 0.2);
  em3($('#rodopio'), `translate3d(${px(L.xm)},${px(YM + 2)},${V ? 60 : -70}px) rotate(${n(Math.sin(mg * 9) * 5 * (1 - tomba))}deg)`); $('#rodopio g').setAttribute('transform', tomba < 1 ? `scale(${n(1.4 * mix(f, 1, tomba))} ${n(1.4 * (1 - 0.78 * tomba))})` : `scale(1.4 .31)`);
  const m = passo(t, T.dedo, T.dedo + 0.3, E.passa); ver($('#positivo'), m > 0); em3($('#positivo'), `translate3d(${px(L.xd)},${px(YM + 330 - (V ? 380 : 590) * m)},${V ? -75 : -150}px) rotate(${n(Math.sin((t - T.dedo) * 10) * 4 * m)}deg) scale(1.1)`);
  ver($('#re'), re); em3($('#re'), `translate3d(${V ? 480 : 980}px,${V ? -90 : 210}px,120px) scale(${n(1 + 0.06 * Math.sin(t * 24))})`);
}
$('#cena').insertBefore($('#balcao'), $('#corpo')); $('#cena').insertBefore($("#positivo"), $("#balcao")); // a gaveta sai por cima do balcão; a mão surge por trás dele
Palco.iniciar({ duracao: 13, desenhar });
