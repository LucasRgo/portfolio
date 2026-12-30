import { same, type SideProject } from './types'

export const freelance: SideProject[] = [
  {
    slug: 'neidicred',
    name: { pt: 'Honda Motos (Neidi Cred)', en: 'Honda Motorcycles (Neidi Cred)' },
    summary: {
      pt: 'Landing page com calculadora de lances e captura de leads integrada ao email.',
      en: 'Landing page with a bid calculator and lead capture wired to email.',
    },
    metric: { pt: '+123% em vendas online', en: '+123% online sales' },
    stack: ['JavaScript', 'HTML', 'CSS'],
    href: 'https://neidicred.com.br',
    media: { kind: 'image', src: '/img/projects/neidicred.webp', alt: same('Neidi Cred') },
  },
  {
    slug: 'moviewizard',
    name: same('Movie Wizard'),
    summary: {
      pt: 'Recomendações de filmes a partir das avaliações do usuário, com busca e lista para assistir depois.',
      en: 'Movie recommendations based on user ratings, with search and a watch later list.',
    },
    stack: ['Django', 'React'],
    media: {
      kind: 'youtube',
      id: 'YWIYZWkl66I',
      start: 7,
      poster: '/img/projects/moviewizard.webp',
      alt: same('Movie Wizard'),
    },
  },
  {
    slug: 'flowreader',
    name: same('Flow Reader'),
    summary: {
      pt: 'Leitor de PDF que mostra o texto palavra por palavra em velocidade ajustável, com pausas na pontuação.',
      en: 'PDF reader that shows text word by word at an adjustable pace, pausing on punctuation.',
    },
    stack: ['Django', 'React'],
    media: {
      kind: 'youtube',
      id: 'PSks1SQWFGM',
      poster: '/img/projects/flowreader.webp',
      alt: same('Flow Reader'),
    },
  },
  {
    slug: 'commerce',
    name: same('CS50 Commerce'),
    summary: {
      pt: 'Site de leilões do CS50W: anúncios, lances, comentários e lista de observação.',
      en: 'CS50W auction site: listings, bids, comments and a watchlist.',
    },
    stack: ['Django'],
    media: {
      kind: 'youtube',
      id: '4zg9OpkBTSA',
      poster: '/img/projects/commerce.webp',
      alt: same('CS50 Commerce'),
    },
  },
]
