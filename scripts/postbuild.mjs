// Pós build: um HTML por endereço (o GitHub Pages responde 200 e a página já pede os arquivos certos), a
// abertura escrita no HTML da principal, para ela aparecer antes do JavaScript, e o 404.html de reserva.
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'

const read = (path) => readFile(path, 'utf8')
const manifest = JSON.parse(await read('dist/.vite/manifest.json'))
const opening = JSON.parse(await read('src/content/opening.json'))
const plain = await read('dist/index.html')
const HOST = /HOST = '(.+)'/.exec(await read('src/content/host.ts'))[1]
const slugs = [...(await read('src/content/slugs.ts')).matchAll(/'([a-z0-9]+)'/g)].map((m) => m[1])
const entry = Object.keys(manifest).find((key) => manifest[key].isEntry)

/** A peça no manifesto. Quando outra também usa algo de dentro dela, o Vite a guarda como `_Nome-hash.js`. */
function find(source) {
  const name = source.split('/').at(-1).replace(/\.tsx$/, '')
  const key = manifest[source] ? source : Object.keys(manifest).find((k) => k.startsWith('_') && manifest[k].name === name)
  if (!key) throw new Error(`${source} não está no build`)
  return key
}

/** Tudo o que uma peça importa de saída, ela incluída. */
function needs(key, seen = new Set()) {
  if (seen.has(key)) return seen
  if (!manifest[key]) throw new Error(`${key} não está no build`)
  seen.add(key)
  for (const next of manifest[key].imports ?? []) needs(next, seen)
  return seen
}

const font = (await readdir('dist/assets')).find((name) => /^jetbrains-mono-latin-wght-normal.*woff2$/.test(name))
if (!font) throw new Error('fonte principal não encontrada')

function page(...keys) {
  const already = needs(entry)
  const chunks = [...new Set(keys.flatMap((key) => [...needs(find(key))]))].filter((key) => !already.has(key))
  const css = [...new Set(chunks.flatMap((key) => manifest[key].css ?? []))]
  const head = [
    `<link rel="preload" href="/assets/${font}" as="font" type="font/woff2" crossorigin>`,
    ...css.map((file) => `<link rel="stylesheet" crossorigin href="/${file}">`),
    ...chunks.map((key) => `<link rel="modulepreload" crossorigin href="/${manifest[key].file}">`),
  ]
  return plain.replace('</head>', `  ${head.join('\n    ')}\n  </head>`)
}

/** O mesmo desenho da primeira tela de Viagem.tsx. `data-after` é a espera de cada pedaço, como em Typed. */
function hero(lang) {
  const typed = (text, after) => `<span data-after="${after}">${text}</span>`
  const words = (text, on) => text.split(' ').map((word, i) => `<span class="es-piece">${on ? typed(word, i * 190) : `<span class="opacity-0">${word}</span>`}</span>`).join(' ')
  return `<div class="v v-viagem v-space"><main><div style="--lead:90svh"><section class="es-part es-hero"><div><h1><span>${words(opening.halves[0][lang], true)} </span><span class="es-answer">${words(opening.halves[1][lang], false)} </span></h1><p>${typed(opening.lead[lang], 250)}</p><p class="es-prompt"><span>lucas@${HOST}:~$</span> ${typed(opening.prompt[lang], 700)}</p></div></section></div></main></div>`
}

/** Escreve a abertura no ritmo de Typed.tsx; a página assume de onde ela estiver. */
const TYPE = `(function(){
var root=document.getElementById('root'),pt=document.getElementById('abertura');
if(document.documentElement.lang==='pt-BR')root.innerHTML=pt.innerHTML;
pt.remove();
var nav=performance.getEntriesByType('navigation')[0];
if(location.hash||(nav&&nav.type==='reload'&&Number(sessionStorage.getItem('viagem-y')))){root.textContent='';return}
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var t0=window.typedSince=performance.now();
if(!window.Highlight||!CSS.highlights)return;
// O texto já está inteiro no lugar; o que falta escrever fica transparente, sem mexer em nada da página.
var veil=new Highlight();CSS.highlights.set('por-escrever',veil);
var bits=[].map.call(root.querySelectorAll('[data-after]'),function(el){
var node=el.firstChild,range=new Range();range.selectNodeContents(node);veil.add(range);
return{node:node,range:range,size:node.length,at:Number(el.dataset.after),pace:Math.min(24,650/node.length)}});
(function tick(){var more=false,now=performance.now()-t0;
bits.forEach(function(b){var n=Math.max(0,Math.min(b.size,Math.floor((now-b.at)/b.pace)));
b.range.setStart(b.node,n);if(n<b.size)more=true});
if(more&&bits[0].node.isConnected)requestAnimationFrame(tick);else CSS.highlights.delete('por-escrever')})()
})()`

const home = page('src/versions/viagem/Viagem.tsx').replace(
  '<div id="root"></div>',
  `<div id="root">${hero('en')}</div>\n    <template id="abertura">${hero('pt')}</template>\n    <script>${TYPE}</script>`,
)
if (!home.includes('typedSince')) throw new Error('a abertura não entrou no HTML')

const DEEP = 'src/versions/espaco/Deep.tsx'
await mkdir('dist/projects', { recursive: true })
await Promise.all([
  writeFile('dist/index.html', home),
  writeFile('dist/projects/index.html', page(DEEP, 'src/pages/Projects.tsx')),
  writeFile('dist/404.html', page(DEEP, 'src/pages/NotFound.tsx')),
  // `resume/` já é a pasta dos PDFs, por isso a página mora dentro dela.
  writeFile('dist/resume/index.html', page(DEEP, 'src/pages/Resume.tsx')),
  // Os endereços antigos de cada projeto levam para o lugar dele na página.
  ...slugs.map((slug) => writeFile(`dist/projects/${slug}.html`, page(DEEP, 'src/pages/Projects.tsx'))),
])
await rm('dist/.vite', { recursive: true })
console.log(`${slugs.length + 4} páginas prontas em dist`)
