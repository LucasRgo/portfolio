/** O português tem endereço próprio (`/pt/...`), porque o buscador só enxerga um idioma por endereço. */
export const PT_BASE = '/pt'

/** O começo do endereço que não faz parte da rota: `/pt` nas páginas em português, vazio nas outras. */
export const baseOf = (pathname: string) => (pathname === PT_BASE || pathname.startsWith(`${PT_BASE}/`) ? PT_BASE : '')
