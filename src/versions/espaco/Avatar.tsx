import type { Testimonial } from '@/content/types'

/** Foto de perfil do cliente; sem foto, as iniciais. */
export function Avatar({ of: t }: { of: Testimonial }) {
  const names = t.author.split(' ')
  const initials = `${names[0]![0]}${names.length > 1 ? names.at(-1)![0] : ''}`
  return (
    <span className="es-avatar" aria-hidden="true">
      {t.avatar ? <img src={t.avatar} width={176} height={176} alt="" decoding="async" /> : initials}
    </span>
  )
}
