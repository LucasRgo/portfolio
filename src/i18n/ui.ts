/**
 * Textos de interface (rotulos, botoes, mensagens do terminal).
 * Conteudo editorial (projetos, experiencia, bio) fica em src/content.
 *
 * O ingles e tipado pelo portugues: se faltar uma chave em `en`, o typecheck falha.
 * Para revisar o ingles, leia o objeto `en` abaixo de ponta a ponta.
 */

const pt = {
  meta: {
    skipToContent: 'Pular para o conteúdo',
  },
  nav: {
    label: 'Navegação principal',
    home: 'início',
    projects: 'projetos',
    stack: 'stack',
    lab: 'lab',
    contact: 'contato',
    resume: 'currículo',
    menu: 'Abrir menu',
    closeMenu: 'Fechar menu',
  },
  language: {
    label: 'Idioma',
  },
  theme: {
    label: 'Tema de cor',
  },
  hero: {
    photoAlt: 'Foto de Lucas R. Goveia ao ar livre, de camisa escura, sorrindo',
    ctaProjects: 'Ver projetos',
    ctaResume: 'Currículo',
    ctaContact: 'Contato',
  },
  terminal: {
    title: 'lucas@fedora: ~',
    regionLabel: 'Terminal interativo',
    inputLabel: 'Digite um comando do terminal',
    placeholder: 'digite help',
    suggestionsLabel: 'Comandos sugeridos',
    skip: 'pular',
    interactive: 'interativo',
    helpHeader: 'comandos disponíveis:',
    help: {
      help: 'lista os comandos',
      whoami: 'quem sou eu',
      ls: 'lista projects/, lab/ e freelance/',
      cat: 'lê um projeto, por exemplo cat oithaisa.md',
      open: 'abre a página do case',
      cd: 'vai para projects, stack, lab ou contact',
      theme: 'lista ou troca o tema de cor',
      lang: 'troca o idioma (pt ou en)',
      contact: 'mostra os contatos',
      resume: 'abre o currículo',
      clear: 'limpa a tela',
    },
    notFound: 'comando não encontrado: {cmd}. digite help',
    noSuchFile: 'arquivo não encontrado: {file}',
    noSuchDir: 'diretório não encontrado: {dir}',
    usage: 'uso: {usage}',
    openCase: 'abrir case',
    opening: 'abrindo {target}...',
    themeCurrent: 'tema atual: {theme}',
    themeSet: 'tema alterado para {theme}',
    themeUnknown: 'tema desconhecido: {theme}',
    langSet: 'idioma alterado para português',
    sudo: 'lucas não está no arquivo sudoers. este incidente será reportado.',
    noCase: 'este projeto ainda não tem página de case',
  },
  project: {
    role: 'meu papel',
    stack: 'stack',
    decisions: 'decisões',
    status: 'status',
    openCase: 'Ler o case',
    openCaseOf: 'Ler o case de {name}',
    confidential: 'detalhes internos omitidos',
    confidentialHint: 'Nomes de clientes, código e números internos foram omitidos por confidencialidade.',
    watchDemo: 'Ver demonstração',
    visit: 'Visitar',
    diagramLabel: 'Diagrama de arquitetura',
    diagramText: 'Descrição textual do diagrama',
    myScope: 'meu escopo',
  },
  sections: {
    projects: 'Projetos em destaque',
    projectsLead: 'Problema, arquitetura, meu papel e resultado. Dados internos das empresas ficam de fora.',
  },
  placeholder: {
    label: 'Conteúdo pendente',
  },
}

export type UIStrings = typeof pt

const en: UIStrings = {
  meta: {
    skipToContent: 'Skip to content',
  },
  nav: {
    label: 'Main navigation',
    home: 'home',
    projects: 'projects',
    stack: 'stack',
    lab: 'lab',
    contact: 'contact',
    resume: 'resume',
    menu: 'Open menu',
    closeMenu: 'Close menu',
  },
  language: {
    label: 'Language',
  },
  theme: {
    label: 'Color theme',
  },
  hero: {
    photoAlt: 'Photo of Lucas R. Goveia outdoors, wearing a dark shirt and smiling',
    ctaProjects: 'See projects',
    ctaResume: 'Resume',
    ctaContact: 'Contact',
  },
  terminal: {
    title: 'lucas@fedora: ~',
    regionLabel: 'Interactive terminal',
    inputLabel: 'Type a terminal command',
    placeholder: 'type help',
    suggestionsLabel: 'Suggested commands',
    skip: 'skip',
    interactive: 'interactive',
    helpHeader: 'available commands:',
    help: {
      help: 'list commands',
      whoami: 'who I am',
      ls: 'list projects/, lab/ and freelance/',
      cat: 'read a project, for example cat oithaisa.md',
      open: 'open the case study page',
      cd: 'jump to projects, stack, lab or contact',
      theme: 'list or switch the color theme',
      lang: 'switch language (pt or en)',
      contact: 'show contact info',
      resume: 'open the resume',
      clear: 'clear the screen',
    },
    notFound: 'command not found: {cmd}. type help',
    noSuchFile: 'no such file: {file}',
    noSuchDir: 'no such directory: {dir}',
    usage: 'usage: {usage}',
    openCase: 'open case study',
    opening: 'opening {target}...',
    themeCurrent: 'current theme: {theme}',
    themeSet: 'theme switched to {theme}',
    themeUnknown: 'unknown theme: {theme}',
    langSet: 'language switched to english',
    sudo: 'lucas is not in the sudoers file. this incident will be reported.',
    noCase: 'this project has no case study page yet',
  },
  project: {
    role: 'my role',
    stack: 'stack',
    decisions: 'decisions',
    status: 'status',
    openCase: 'Read the case study',
    openCaseOf: 'Read the {name} case study',
    confidential: 'internal details omitted',
    confidentialHint: 'Client names, code and internal figures are omitted for confidentiality.',
    watchDemo: 'Watch demo',
    visit: 'Visit',
    diagramLabel: 'Architecture diagram',
    diagramText: 'Text description of the diagram',
    myScope: 'my scope',
  },
  sections: {
    projects: 'Selected work',
    projectsLead: 'Problem, architecture, my role and outcome. Internal company data stays out.',
  },
  placeholder: {
    label: 'Pending content',
  },
}

export const ui = { pt, en } as const

/** Interpola {chaves} em uma string do dicionario. */
export function format(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match)
}
