/** Os endereços dos projetos, na ordem deles. À parte, para a página principal abrir sem carregar os textos todos. */
export const SLUGS = ['oithaisa', 'qualityai', 'growthflix', 'audit', 'agendai', 'detection', 'paraplace'] as const

/** O mesmo projeto numa página só dele, para quem chega de uma busca ou de um link. */
export const projectHref = (slug: string) => `/projects/${slug}`
/** A página dos projetos é uma só; cada um tem o seu lugar nela. */
export const caseHref = (slug: string) => `/projects#${slug}`
