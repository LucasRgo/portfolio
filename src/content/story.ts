import type { L10n } from './types'

/**
 * A história que costura o site: a trava do agente fica no código. Cada fala ocupa um trecho da cena
 * em public/cenas/caixa; `t` é o segundo da cena em que o trecho termina.
 */
export const SCENE_START = 0.2
export const SCENE_END = 11

export const beats: Array<{ until: number; text: L10n }> = [
  { until: 2.1, text: { pt: 'Um modelo pode ser convencido.', en: 'A model can be talked into things.' } },
  { until: 5.1, text: { pt: 'O cliente mente, o agente obedece e o dinheiro sai.', en: 'The customer lies, the agent obeys and the money walks out.' } },
  { until: 7.2, text: { pt: 'Então a regra sai do prompt e vira código.', en: 'So the rule leaves the prompt and becomes code.' } },
  { until: SCENE_END, text: { pt: 'Agora o agente pode até querer. O caixa não abre.', en: 'Now the agent can want it all it likes. The register stays shut.' } },
]

export const slogan: L10n = { pt: 'Código ficou barato. Entender, não.', en: "Code got cheap. Understanding didn't." }

/** Cenas do canal e o ponto do trabalho real em que o mesmo problema aparece. */
export const channelScenes: Array<{ image: string; alt: L10n; problem: L10n; work: L10n; slug: string }> = [
  {
    image: '/img/sommelier/kubernetes-placa.webp',
    alt: { pt: 'Cena 3D: uma placa manda clientes para três lojas, e a do meio está fora do ar', en: '3D scene: a sign sends customers to three shops, and the middle one is down' },
    problem: { pt: 'O servidor caiu e o tráfego continua indo para lá.', en: 'The server is down and traffic still goes there.' },
    work: { pt: 'Deploy só sobe com teste verde', en: 'Deploys only ship when tests are green' },
    slug: 'audit',
  },
  {
    image: '/img/sommelier/estoque-puxao.webp',
    alt: { pt: 'Cena 3D: dois compradores puxam a última camiseta do estoque', en: '3D scene: two buyers pull on the last shirt in stock' },
    problem: { pt: 'Dois cliques no mesmo instante, uma peça só.', en: 'Two clicks at the same instant, one item left.' },
    work: { pt: 'Regra de unicidade vira constraint no banco', en: 'Uniqueness rules become database constraints' },
    slug: 'growthflix',
  },
  {
    image: '/img/sommelier/senha-predio.webp',
    alt: { pt: 'Cena 3D: um armário aberto mostra agenda, senhas, mensagens e contatos', en: '3D scene: an open cabinet exposes calendar, passwords, messages and contacts' },
    problem: { pt: 'Por fora, tudo certo. Por dentro, dado exposto.', en: 'Fine on the outside. Data exposed on the inside.' },
    work: { pt: 'CPF e Pix nunca passam pelo modelo', en: 'IDs and payment codes never reach the model' },
    slug: 'oithaisa',
  },
]

export const channel = {
  href: 'https://www.youtube.com/@sommelierdecodigo',
  handle: '@sommelierdecodigo',
  host: 'sommelierdecodigo.com.br',
  /** O site do canal recebe projetos e parcerias; aqui é a casa do Lucas. */
  site: {
    pt: 'https://sommelierdecodigo.com.br/?utm_source=portfolio&utm_medium=site',
    en: 'https://sommelierdecodigo.com.br/en/?utm_source=portfolio&utm_medium=site',
  } satisfies L10n,
  together: {
    pt: 'https://sommelierdecodigo.com.br/produto?utm_source=portfolio&utm_medium=site',
    en: 'https://sommelierdecodigo.com.br/en/bug?utm_source=portfolio&utm_medium=site',
  } satisfies L10n,
}
