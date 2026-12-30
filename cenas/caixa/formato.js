// Formato do quadro. Horizontal: 1920 × 1080, como está em comum/palco.js. ?formato=vertical: 1080 × 1920.
// Carregue depois de palco.js e antes de cena.js. Cada cena compõe os dois quadros; nada aqui recorta.
window.FORMATO = (() => {
  const vertical = new URLSearchParams(location.search).get('formato') === 'vertical';
  const L = vertical ? 1080 : 1920, A = vertical ? 1920 : 1080;
  if (vertical) {
    const palco = document.getElementById('palco'), css = document.createElement('style');
    document.documentElement.classList.add('vertical');
    // palco.js escreve o transform para 1920 × 1080 no próprio elemento; aqui a regra com !important vale mais.
    css.textContent = '.vertical #palco{width:1080px;height:1920px;transform:var(--cabe)!important}';
    document.head.append(css);
    const caber = () => { const s = Math.min(innerWidth / L, innerHeight / A); palco.style.setProperty('--cabe', `translate(${(innerWidth - L * s) / 2}px,${(innerHeight - A * s) / 2}px) scale(${s})`); };
    addEventListener('resize', caber); caber();
  }
  return { vertical, L, A, razao: L / A };
})();
