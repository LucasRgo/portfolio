/** O que o buscador e as prévias de link leem de cada página. Só o pós build usa isto: nada daqui vai para o navegador. */
import { about } from '@/content/about'
import { certs } from '@/content/certs'
import { contact } from '@/content/contact'
import { profile } from '@/content/profile'
import { projects } from '@/content/projects'
import { SLUGS } from '@/content/slugs'
import { channel } from '@/content/story'
import type { Project } from '@/content/types'
import { PT_BASE } from '@/i18n/base'
import { LOCALES, htmlLang, type L10n, type Locale } from '@/i18n/locale'
import { titles, type PageId } from './titles'

export const SITE = 'https://lucasrgoveia.com.br'
const PERSON = `${SITE}/#lucas`

export interface SeoPage {
  id: PageId
  locale: Locale
  /** Arquivo dentro de `dist`. */
  file: string
  url: string
  head: string
  /** O conteúdo da página para quem não roda JavaScript. */
  plain: string
}

const IDS: PageId[] = ['home', 'about', 'projects', 'resume', ...SLUGS]

/** Com a barra no fim quando a página é o `index.html` de uma pasta: é o endereço que responde sem redirecionar. */
const paths: Record<string, string> = { home: '/', about: '/about', projects: '/projects/', resume: '/resume/' }
const pathOf = (id: PageId) => paths[id] ?? `/projects/${id}`
export const urlOf = (id: PageId, locale: Locale) => `${SITE}${locale === 'pt' ? PT_BASE : ''}${pathOf(id)}`
const fileOf = (id: PageId, locale: Locale) => {
  const path = pathOf(id)
  return `${locale === 'pt' ? 'pt/' : ''}${path.slice(1)}${path.endsWith('/') ? 'index.html' : '.html'}`
}

const descriptions: Partial<Record<PageId, L10n>> = {
  home: {
    pt: 'Engenheiro de IA e desenvolvedor backend em Goiânia. Crio agentes de IA para WhatsApp, voz e telefone, com LLMs, Go, Python e Kubernetes, em produção.',
    en: 'AI engineer and backend developer in Brazil, working remotely. I build AI agents for WhatsApp, voice and phone with LLMs, Go, Python and Kubernetes.',
  },
  about: {
    pt: 'Desenvolvedor de agentes de IA, chatbots para WhatsApp, agentes de voz, RAG e LLMs, com backend em Go e Python. Veja o que eu construo e onde já roda.',
    en: 'AI agent developer and LLM engineer: WhatsApp chatbots, voice agents, RAG and evals, with Go and Python backends. See what I build and where it runs.',
  },
  projects: {
    pt: 'Agentes de IA, LLM juiz, SaaS multitenant, visão computacional e auditoria de sistemas: arquitetura, decisões e resultados de cada projeto.',
    en: 'AI agents, an LLM judge, multitenant SaaS, computer vision and systems audits: the architecture, decisions and results of each project.',
  },
  resume: {
    pt: 'Currículo de Lucas R. Goveia, engenheiro de IA e desenvolvedor backend: agentes de IA, LLMs, Go, Python e Kubernetes. PDF em português e inglês.',
    en: 'Resume of Lucas R. Goveia, AI engineer and backend developer: AI agents, LLMs, Go, Python and Kubernetes. PDF in English and Portuguese.',
  },
}

/** Corta no fim de uma palavra, no tamanho que o buscador mostra. */
export function clip(text: string, max = 158) {
  if (text.length <= max) return text
  return `${text.slice(0, max - 1).replace(/[\s,.:;]+\S*$/, '')}…`
}

const projectOf = (id: PageId) => projects.find((p) => p.slug === id)
export const describe = (id: PageId, locale: Locale) => descriptions[id]?.[locale] ?? clip(projectOf(id)!.summary[locale])

export const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function person(locale: Locale) {
  return {
    '@type': 'Person',
    '@id': PERSON,
    name: profile.name,
    alternateName: ['Lucas R Goveia', 'Lucas Goveia', 'Sommelier de Código', 'Code Sommelier'],
    jobTitle: [profile.role[locale], locale === 'pt' ? 'Desenvolvedor Backend' : 'Backend Developer'],
    description: about.lead[locale],
    url: `${SITE}/`,
    image: `${SITE}/img/lucas-1200.webp`,
    worksFor: { '@type': 'Organization', name: 'Growth Solutions' },
    address: { '@type': 'PostalAddress', addressLocality: 'Goiânia', addressRegion: 'GO', addressCountry: 'BR' },
    knowsLanguage: ['pt-BR', 'en'],
    knowsAbout: [...about.services.map((s) => s.title[locale]), ...about.skills],
    hasCredential: certs.map((c) => ({ '@type': 'EducationalOccupationalCredential', name: `${c.name}: ${c.topic[locale]}`, credentialCategory: 'certificate', recognizedBy: { '@type': 'Organization', name: 'Harvard University' } })),
    sameAs: [contact.linkedin.href, contact.github.href, channel.href],
  }
}

function crumbs(id: PageId, locale: Locale) {
  const trail: PageId[] = ['home', ...(projectOf(id) ? (['projects'] as const) : []), id]
  const names: Partial<Record<PageId, L10n>> = {
    home: { pt: 'Início', en: 'Home' },
    about: { pt: 'Sobre', en: 'About' },
    projects: { pt: 'Projetos', en: 'Projects' },
    resume: { pt: 'Currículo', en: 'Resume' },
  }
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((at, i) => ({ '@type': 'ListItem', position: i + 1, name: (names[at] ?? projectOf(at)!.name)[locale], item: urlOf(at, locale) })),
  }
}

function graph(id: PageId, locale: Locale) {
  const url = urlOf(id, locale)
  const common = { url, name: titles[id][locale], description: describe(id, locale), inLanguage: htmlLang(locale), isPartOf: { '@id': `${SITE}/#site` } }
  const project = projectOf(id)
  const nodes: object[] = [person(locale), { '@type': 'WebSite', '@id': `${SITE}/#site`, url: `${SITE}/`, name: profile.name, inLanguage: LOCALES.map(htmlLang), publisher: { '@id': PERSON } }]
  if (id !== 'home') nodes.push(crumbs(id, locale))
  if (project) {
    nodes.push({ '@type': 'WebPage', ...common, mainEntity: { '@type': 'CreativeWork', name: project.name[locale], headline: project.category[locale], description: project.summary[locale], keywords: project.stack.join(', '), creator: { '@id': PERSON } } })
  } else if (id === 'projects') {
    nodes.push({ '@type': 'CollectionPage', ...common, mainEntity: { '@type': 'ItemList', itemListElement: projects.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name[locale], url: urlOf(p.slug as PageId, locale) })) } })
  } else {
    nodes.push({ '@type': 'ProfilePage', ...common, mainEntity: { '@id': PERSON } })
  }
  if (id === 'about') nodes.push({ '@type': 'FAQPage', mainEntity: about.faq.map(({ q, a }) => ({ '@type': 'Question', name: q[locale], acceptedAnswer: { '@type': 'Answer', text: a[locale] } })) })
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c')
}

function head(id: PageId, locale: Locale) {
  const title = escape(titles[id][locale])
  const text = escape(describe(id, locale))
  const url = urlOf(id, locale)
  const image = `${SITE}/img/og-${locale}.jpg`
  const other = locale === 'pt' ? 'en' : 'pt'
  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${text}">`,
    `<link rel="canonical" href="${url}">`,
    ...LOCALES.map((l) => `<link rel="alternate" hreflang="${htmlLang(l)}" href="${urlOf(id, l)}">`),
    `<link rel="alternate" hreflang="x-default" href="${urlOf(id, 'en')}">`,
    `<meta property="og:type" content="${id === 'home' || id === 'about' ? 'profile' : 'website'}">`,
    `<meta property="og:site_name" content="${profile.name}">`,
    `<meta property="og:locale" content="${locale === 'pt' ? 'pt_BR' : 'en_US'}">`,
    `<meta property="og:locale:alternate" content="${other === 'pt' ? 'pt_BR' : 'en_US'}">`,
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${text}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${image}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${escape(`${profile.name}, ${profile.role[locale]}`)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<script type="application/ld+json">${graph(id, locale)}</script>`,
  ].join('\n    ')
}

const p = (text: string) => `<p>${escape(text)}</p>`
const list = (items: string[]) => `<ul>${items.map((item) => `<li>${item}</li>`).join('')}</ul>`

function plainProject(project: Project, locale: Locale) {
  return [
    p(`${project.org[locale]}, ${project.category[locale]}`),
    p(project.summary[locale]),
    p(project.role[locale]),
    ...(project.facts ?? []).map((f) => p(`${f.label[locale]}: ${f.value[locale]}`)),
    ...(project.diagram ? [p(project.diagram.summary[locale])] : []),
    list(project.stack.map(escape)),
  ].join('')
}

function plainAbout(locale: Locale) {
  return [
    p(about.lead[locale]),
    `<h2>${escape(about.names.title[locale])}</h2>${p(about.names.body[locale])}`,
    `<h2>${escape(about.servicesTitle[locale])}</h2>`,
    ...about.services.map((s) => `<h3>${escape(s.title[locale])}</h3>${p(s.body[locale])}`),
    `<h2>${escape(about.skillsTitle[locale])}</h2>${list(about.skills.map(escape))}`,
    `<h2>${escape(about.faqTitle[locale])}</h2>`,
    ...about.faq.map(({ q, a }) => `<h3>${escape(q[locale])}</h3>${p(a[locale])}`),
  ].join('')
}

function plain(id: PageId, locale: Locale) {
  const project = projectOf(id)
  const link = (to: PageId) => `<a href="${urlOf(to, locale).slice(SITE.length)}">${escape(titles[to][locale])}</a>`
  // A abertura da principal já está no HTML, com o título dela.
  const title = id === 'home' ? '' : `<h1>${escape(project ? project.name[locale] : id === 'about' ? about.title[locale] : titles[id][locale])}</h1>`
  const body = project ? plainProject(project, locale) : id === 'about' ? plainAbout(locale) : p(describe(id, locale))
  const files = id === 'resume' ? list(LOCALES.map((l) => `<a href="/resume/lucas-r-goveia-${l}.pdf">PDF (${l.toUpperCase()})</a>`)) : ''
  return `<noscript>${title}${body}${files}<nav>${list(IDS.filter((other) => other !== id).map(link))}</nav></noscript>`
}

export const seoPages: SeoPage[] = LOCALES.flatMap((locale) =>
  IDS.map((id) => ({ id, locale, file: fileOf(id, locale), url: urlOf(id, locale), head: head(id, locale), plain: plain(id, locale) })),
)

export function sitemap() {
  const alternates = (id: PageId) => [...LOCALES.map((l) => [htmlLang(l), urlOf(id, l)]), ['x-default', urlOf(id, 'en')]].map(([lang, href]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${href}"/>`).join('')
  const urls = seoPages.map((page) => `<url><loc>${page.url}</loc>${alternates(page.id)}</url>`)
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`
}
