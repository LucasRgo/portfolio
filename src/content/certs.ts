import type { Cert } from './types'

export const certs: Cert[] = [
  {
    id: 'cs50x',
    name: 'CS50x',
    issuer: 'Harvard',
    topic: { pt: 'Ciência da computação', en: 'Computer science' },
    image: '/img/certs/cs50x.webp',
  },
  {
    id: 'cs50p',
    name: 'CS50P',
    issuer: 'Harvard',
    topic: { pt: 'Programação com Python', en: 'Programming with Python' },
    image: '/img/certs/cs50p.webp',
  },
  {
    id: 'cs50w',
    name: 'CS50W',
    issuer: 'Harvard',
    topic: { pt: 'Web com Python e JavaScript', en: 'Web with Python and JavaScript' },
    image: '/img/certs/cs50w.webp',
  },
]
