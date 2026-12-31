// Pós build: um HTML por endereço e idioma (com o que o buscador lê, de src/seo, e os arquivos que a página pede), a
// abertura escrita no HTML da principal, para ela aparecer antes do JavaScript, e o 404.html de reserva.
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { createServer } from 'vite'

const read = (path) => readFile(path, 'utf8')
const manifest = JSON.parse(await read('dist/.vite/manifest.json'))
const opening = JSON.parse(await read('src/content/opening.json'))
const plain = await read('dist/index.html')
const HOST = /HOST = '(.+)'/.exec(await read('src/content/host.ts'))[1]
// O Vite lê os textos em TypeScript, com os mesmos atalhos do site.
const vite = await createServer({ appType: 'custom', logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] } })
const { seoPages, sitemap } = await vite.ssrLoadModule('/src/seo/build.ts')
await vite.close()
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
var root=document.getElementById('root'),other=document.getElementById('abertura');
if(document.documentElement.lang===other.lang)root.innerHTML=other.innerHTML;
other.remove();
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

const ROOT = '<div id="root"></div>'
const swap = (html, from, to) => {
  if (!html.includes(from)) throw new Error(`não achei no HTML: ${from}`)
  return html.replace(from, () => to)
}

/** A abertura no idioma do endereço, com a do outro ao lado: quem já escolheu o idioma vê o seu. */
const withOpening = (html, locale) => {
  const [mine, other] = locale === 'pt' ? ['pt', 'en'] : ['en', 'pt']
  return swap(html, ROOT, `<div id="root">${hero(mine)}</div>\n    <template id="abertura" lang="${other === 'pt' ? 'pt-BR' : 'en'}">${hero(other)}</template>\n    <script>${TYPE}</script>`)
}

const DEEP = 'src/versions/espaco/Deep.tsx'
const pieces = { home: ['src/versions/viagem/Viagem.tsx'], about: [DEEP, 'src/pages/About.tsx'], resume: [DEEP, 'src/pages/Resume.tsx'] }
const TITLE = /<title>.*<\/title>/.exec(plain)[0]

await Promise.all(
  seoPages.map(async ({ id, locale, file, head, plain: text }) => {
    let html = swap(page(...(pieces[id] ?? [DEEP, 'src/pages/Projects.tsx'])), TITLE, head)
    if (locale === 'pt') html = swap(html, '<html lang="en"', '<html lang="pt-BR"')
    // Sem JavaScript a página seria vazia; assim ela ainda se lê.
    html = swap(html, ROOT, `${ROOT}\n    ${text}`)
    if (id === 'home') html = withOpening(html, locale)
    await mkdir(dirname(`dist/${file}`), { recursive: true })
    await writeFile(`dist/${file}`, html)
  }),
)
await writeFile('dist/404.html', swap(page(DEEP, 'src/pages/NotFound.tsx'), TITLE, `<meta name="robots" content="noindex">\n    ${TITLE}`))
await writeFile('dist/sitemap.xml', sitemap())
await rm('dist/.vite', { recursive: true })
console.log(`${seoPages.length + 1} páginas prontas em dist`)
