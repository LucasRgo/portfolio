// Motor comum das aberturas. Cada uma chama Palco.iniciar({ duracao, desenhar }) e desenhar(t) monta a
// imagem inteira só a partir de t: sem estado guardado, sem Math.random, sem transition/animation de CSS.
(() => {
  const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const E = { // curvas de 0 a 1
    reta: (p) => p,
    entra: (p) => p * p * p, entra4: (p) => p ** 4,
    sai: (p) => 1 - (1 - p) ** 3, sai5: (p) => 1 - (1 - p) ** 5,
    vaivem: (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2),
    chicote: (p) => (p < 0.5 ? 16 * p ** 5 : 1 - (2 - 2 * p) ** 5 / 2),
    passa: (p) => 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2, // passa um pouco do ponto e volta
  };
  const passo = (t, a, b, curva = E.reta) => curva(lim((t - a) / (b - a)));
  const mix = (a, b, p) => a + (b - a) * p;
  const acaso = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  // Batida: 0 antes de t0; depois oscila e morre. Para tremor de câmera e recuo de peças.
  const batida = (t, t0, freq = 30, freio = 8) => (t < t0 ? 0 : Math.exp(-(t - t0) * freio) * Math.sin((t - t0) * freq));

  // Câmera por marcas: [{ t, x, y, s, rx, ry, rz, curva }]. x,y = ponto do mundo no centro da tela; s = ampliação
  // no plano z = 0. A curva é a do trecho que CHEGA na marca.
  const EIXOS = ['x', 'y', 's', 'rx', 'ry', 'rz'];
  function camera(marcas, t) {
    let i = 0;
    while (i < marcas.length - 1 && t >= marcas[i + 1].t) i++;
    const a = marcas[i], b = marcas[i + 1] || a, p = b === a ? 0 : passo(t, a.t, b.t, b.curva || E.vaivem), c = {};
    for (const e of EIXOS) {
      const u = a[e] ?? (e === 's' ? 1 : 0), v = b[e] ?? (e === 's' ? 1 : 0);
      c[e] = e === 's' ? Math.exp(mix(Math.log(u), Math.log(v), p)) : mix(u, v, p);
    }
    return c;
  }
  const PERSPECTIVA = 1600;
  const verCamera = (no, c) => {
    no.style.transform = `translate3d(960px,540px,${(PERSPECTIVA * (1 - 1 / c.s)).toFixed(3)}px) rotateX(${c.rx.toFixed(4)}deg) rotateY(${c.ry.toFixed(4)}deg) rotateZ(${c.rz.toFixed(4)}deg) translate3d(${(-c.x).toFixed(3)}px,${(-c.y).toFixed(3)}px,0)`;
  };

  function iniciar({ duracao, desenhar }) {
    const busca = new URLSearchParams(location.search), palco = document.getElementById('palco');
    let agora = 0, tocando = false, base = 0;
    const avisa = () => { if (parent !== window) parent.postMessage({ abertura: true, tempo: agora, duracao, tocando }, '*'); };
    const seek = (s) => { agora = lim(+s || 0, 0, duracao); desenhar(agora); };
    const pausar = () => { tocando = false; avisa(); };
    const tocar = () => {
      if (tocando) return;
      if (agora >= duracao) seek(0);
      tocando = true; base = performance.now() - agora * 1000; requestAnimationFrame(quadro);
    };
    function quadro(ms) {
      if (!tocando) return;
      seek(Math.max(0, (ms - base) / 1000));
      if (agora >= duracao) tocando = false;
      avisa();
      if (tocando) requestAnimationFrame(quadro);
    }
    const repetir = () => { tocando = false; seek(0); requestAnimationFrame(tocar); };
    const caber = () => {
      const s = Math.min(innerWidth / 1920, innerHeight / 1080);
      palco.style.transform = `translate(${(innerWidth - 1920 * s) / 2}px,${(innerHeight - 1080 * s) / 2}px) scale(${s})`;
    };
    // Contrato. window.seek pausa, para quem confere ou renderiza não disputar com o relógio.
    window.DURACAO = duracao;
    // Também recria as camadas 3D: o Chromium guarda a nitidez de quando elas nasceram, e a imagem mudaria
    // conforme a ordem dos seeks.
    window.seek = (s) => {
      tocando = false;
      palco.style.display = 'none'; void palco.offsetHeight; palco.style.display = '';
      seek(s);
    };
    addEventListener('resize', caber); caber(); seek(0);
    addEventListener('keydown', (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === ' ') tocando ? pausar() : tocar();
      else if (e.key.toLowerCase() === 'r') repetir();
      else return;
      e.preventDefault();
    });
    addEventListener('message', (e) => { // a galeria manda por aqui (file:// não deixa chamar direto)
      if (e.source !== parent) return;
      if (e.data?.fazer === 'alternar') tocando ? pausar() : tocar();
      if (e.data?.fazer === 'repetir') repetir();
    });
    // window.PRONTO: fontes e imagens carregadas. ?t=4.2 abre parado nesse instante.
    window.PRONTO = Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]).then(() => {
      if (busca.has('t')) window.seek(busca.get('t')); else tocar();
    });
  }
  window.Palco = { iniciar, lim, E, passo, mix, acaso, batida, camera, verCamera };
})();
