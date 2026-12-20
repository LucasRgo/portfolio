import type { L10n } from './types'

const whatsappNumber = '5563992060528'

export const contact = {
  email: 'lucas.lrg.0005@gmail.com',
  linkedin: { href: 'https://www.linkedin.com/in/lucasrgoveiadev/', handle: 'lucasrgoveiadev' },
  github: { href: 'https://github.com/LucasRgo', handle: 'LucasRgo' },
  instagram: { href: 'https://www.instagram.com/lucass_cj/', handle: '@lucass_cj' },
  whatsapp: {
    number: whatsappNumber,
    message: {
      pt: 'Olá Lucas, vim pelo seu portfólio. Podemos conversar?',
      en: 'Hi Lucas, I found you through your portfolio. Can we talk?',
    } satisfies L10n,
  },
}

export function whatsappUrl(message: string): string {
  return `https://wa.me/${contact.whatsapp.number}?text=${encodeURIComponent(message)}`
}
