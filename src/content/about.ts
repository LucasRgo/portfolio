import type { L10n } from './types'

interface Service {
  title: L10n
  body: L10n
  /** Projetos que comprovam. */
  work: string[]
}

/**
 * A página "Sobre": o que eu faço, com as palavras de quem procura. Só entra aqui o que tem projeto,
 * currículo ou certificado que comprove.
 */
export const about = {
  title: { pt: 'Lucas R. Goveia, engenheiro de IA.', en: 'Lucas R. Goveia, AI engineer.' } satisfies L10n,
  lead: {
    pt: 'Sou Lucas Goveia, engenheiro de IA e desenvolvedor backend em Goiânia, com trabalho remoto. Crio agentes de IA que atendem por WhatsApp, voz e telefone, e o sistema em volta deles: backend em Go e Python, dados e infraestrutura.',
    en: 'I am Lucas Goveia, an AI engineer and backend developer in Goiânia, Brazil, working remotely. I build AI agents that answer on WhatsApp, voice and phone, and the system around them: Go and Python backends, data and infrastructure.',
  } satisfies L10n,
  names: {
    title: { pt: 'O cargo muda de nome, o trabalho é este', en: 'The job title changes, the work is this' } satisfies L10n,
    body: {
      pt: 'Cada empresa chama de um jeito: engenheiro de inteligência artificial, desenvolvedor de IA, especialista em agentes de IA, engenheiro de LLM, engenheiro de IA generativa ou engenheiro de software com foco em IA. Na prática, é ligar um modelo de linguagem ao sistema da empresa, com ferramentas, regras em código e testes, e manter isso no ar.',
      en: 'Every company names it differently: artificial intelligence engineer, AI developer, AI agent developer, LLM engineer, generative AI engineer, applied AI engineer or software engineer focused on AI. In practice, it means connecting a language model to the company systems, with tools, rules in code and tests, and keeping it running.',
    } satisfies L10n,
  },
  servicesTitle: { pt: 'O que eu construo', en: 'What I build' } satisfies L10n,
  services: [
    {
      title: { pt: 'Agentes de IA e chatbots para WhatsApp', en: 'AI agents and chatbots for WhatsApp' },
      body: {
        pt: 'Atendimento, agendamento, cobrança, vendas (SDR) e recrutamento. O agente consulta e grava no sistema da empresa e passa para uma pessoa quando é a hora.',
        en: 'Customer service, scheduling, debt collection, sales (SDR) and hiring. The agent reads from and writes to the company systems, and hands over to a person when it is time.',
      },
      work: ['oithaisa', 'agendai'],
    },
    {
      title: { pt: 'Agentes de voz e telefone', en: 'Voice and phone agents' },
      body: {
        pt: 'IA que atende ligação em tempo real, com Asterisk, WebRTC e Pipecat. Se a IA falha, a ligação cai na fila humana.',
        en: 'Conversational AI that picks up the phone in real time, with Asterisk, WebRTC and Pipecat. If the AI fails, the call goes to the human queue.',
      },
      work: ['oithaisa'],
    },
    {
      title: { pt: 'LLMs, RAG e evals', en: 'LLMs, RAG and evals' },
      body: {
        pt: 'Integração com a API da OpenAI, tool calling, busca em base de conhecimento com pgvector, saída estruturada, guardrails em código e testes contra prompt injection.',
        en: 'OpenAI API integration, tool calling, knowledge base search with pgvector, structured output, guardrails in code and tests against prompt injection.',
      },
      work: ['qualityai', 'oithaisa'],
    },
    {
      title: { pt: 'Backend em Go e Python', en: 'Go and Python backends' },
      body: {
        pt: 'APIs REST, filas, tempo real e PostgreSQL, com Go, Django, FastAPI, Celery e Redis.',
        en: 'REST APIs, queues, realtime and PostgreSQL, with Go, Django, FastAPI, Celery and Redis.',
      },
      work: ['growthflix', 'qualityai'],
    },
    {
      title: { pt: 'SaaS e produtos full stack', en: 'SaaS and full stack products' },
      body: {
        pt: 'Do domínio ao deploy: multitenant, pagamento com Stripe, painel e site em React e TypeScript.',
        en: 'From domain to deploy: multitenancy, Stripe payments, dashboards and sites in React and TypeScript.',
      },
      work: ['agendai', 'growthflix', 'paraplace'],
    },
    {
      title: { pt: 'Kubernetes, CI/CD e confiabilidade', en: 'Kubernetes, CI/CD and reliability' },
      body: {
        pt: 'K3s, Docker, GitHub Actions, Grafana e deploy blue-green. Também audito sistemas que já estão em produção.',
        en: 'K3s, Docker, GitHub Actions, Grafana and blue-green deploys. I also audit systems that are already in production.',
      },
      work: ['audit', 'oithaisa'],
    },
  ] satisfies Service[],
  skillsTitle: { pt: 'Tecnologias', en: 'Technologies' } satisfies L10n,
  /** As do currículo. */
  skills: [
    'LLM', 'RAG', 'AI agents', 'LangChain', 'LangGraph', 'MCP', 'tool calling', 'embeddings', 'pgvector', 'evals', 'prompt engineering', 'guardrails', 'OpenAI API', 'Claude Code',
    'Go', 'Python', 'FastAPI', 'Django', 'Node.js', 'TypeScript', 'React', 'REST APIs', 'PostgreSQL', 'Redis', 'n8n',
    'Kubernetes', 'K3s', 'Docker', 'Ansible', 'Grafana', 'AWS', 'GCP', 'CI/CD', 'Playwright', 'pytest',
  ],
  faqTitle: { pt: 'Perguntas frequentes', en: 'Common questions' } satisfies L10n,
  faq: [
    {
      q: { pt: 'Qual a diferença entre um chatbot e um agente de IA?', en: 'What is the difference between a chatbot and an AI agent?' },
      a: {
        pt: 'O chatbot responde. O agente também age: consulta o cadastro, marca o horário, envia o boleto ou abre o chamado. Por isso precisa de regras no código, que o modelo não consegue contornar.',
        en: 'A chatbot replies. An agent also acts: it looks up a record, books a slot, sends an invoice or opens a ticket. That is why it needs rules in code, which the model cannot talk its way around.',
      },
    },
    {
      q: { pt: 'Você trabalha remoto e em inglês?', en: 'Do you work remotely and in English?' },
      a: {
        pt: 'Sim. Moro em Goiânia, no horário de Brasília, trabalho remoto e falo inglês fluente com clientes.',
        en: 'Yes. I live in Goiânia, Brazil, on Brasília time (UTC-3), work remotely and speak fluent English with clients.',
      },
    },
    {
      q: { pt: 'Quais resultados você já entregou?', en: 'What results have you delivered?' },
      a: {
        pt: 'Mais de 10 agentes de IA em produção, mais de 210 mil avaliações feitas por LLM, com 73% menos custo em cada uma, e uma plataforma com 13,8 mil usuários que construí sozinho.',
        en: 'More than 10 AI agents in production, over 210,000 LLM evaluations at 73% lower cost each, and a platform with 13.8k users that I built solo.',
      },
    },
    {
      q: { pt: 'Como falo com você?', en: 'How do I reach you?' },
      a: {
        pt: 'Pelo WhatsApp, por e-mail ou pelo LinkedIn. Os três estão no fim da página principal. Para um projeto ou uma parceria com o canal, o caminho é o site do Sommelier de Código.',
        en: 'On WhatsApp, by email or on LinkedIn. All three are at the end of the home page. For a project or a partnership with the channel, go to the Code Sommelier site.',
      },
    },
  ] satisfies Array<{ q: L10n; a: L10n }>,
}
