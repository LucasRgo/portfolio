import type { Project } from '../types'

export const audit: Project = {
  slug: 'audit',
  name: { pt: 'Auditoria e confiabilidade', en: 'Systems audit and reliability' },
  short: { pt: 'Auditoria', en: 'Audit' },
  org: { pt: 'Auditoria técnica', en: 'Technical audit' },
  category: { pt: 'Confiabilidade de sistemas em produção', en: 'Reliability of production systems' },
  summary: {
    pt: 'Diagnóstico da dívida técnica de sistemas em produção e o caminho para sair dela: runbooks de deploy, CI que bloqueia deploy sem testes verdes e um plano de migração do MySQL de produção.',
    en: 'Technical debt assessment of production systems and the way out of it: deploy runbooks, CI that blocks any deploy without green tests, and a migration plan for the production MySQL.',
  },
  role: {
    pt: 'Auditoria, runbooks, pipeline de CI e plano de migração do banco.',
    en: 'Audit, runbooks, CI pipeline and the database migration plan.',
  },
  facts: [
    {
      label: { pt: 'diagnóstico', en: 'findings' },
      value: {
        pt: 'sem testes, segredos versionados no repositório e deploy direto em produção',
        en: 'no tests, secrets committed to the repository and deploys straight to production',
      },
    },
    {
      label: { pt: 'gate de deploy', en: 'deploy gate' },
      value: {
        pt: 'GitHub Actions roda pytest e Vitest antes do deploy no Dokploy; só sobe se estiver verde',
        en: 'GitHub Actions runs pytest and Vitest before the Dokploy deploy; it only ships when green',
      },
    },
    {
      label: { pt: 'migração do MySQL', en: 'MySQL migration' },
      value: {
        pt: 'plano para um sistema com cinco repositórios: replicação com GTID, validação com Percona Toolkit, XtraBackup, arquivamento de binlog e o servidor antigo reaproveitado como destino de backup',
        en: 'plan for a system spread over five repositories: GTID replication, validation with Percona Toolkit, XtraBackup, binlog archiving and the old server repurposed as a backup target',
      },
    },
  ],
  highlights: [
    { pt: 'CI como gate de deploy', en: 'CI as a deploy gate' },
    { pt: 'replicação com GTID', en: 'GTID replication' },
    { pt: 'runbooks de deploy', en: 'deploy runbooks' },
    { pt: 'backup com XtraBackup e binlog', en: 'XtraBackup and binlog backups' },
  ],
  stack: ['GitHub Actions', 'pytest', 'Vitest', 'Dokploy', 'MySQL', 'Percona Toolkit', 'XtraBackup'],
  stats: [
    { value: 5, label: { pt: 'repositórios no plano de migração', en: 'repositories in the migration plan' } },
    { value: 2, label: { pt: 'suítes de teste no gate de deploy', en: 'test suites gating every deploy' } },
    { value: 0, label: { pt: 'deploys sem testes verdes', en: 'deploys without green tests' } },
  ],
  illustration: 'pipeline',
  confidential: true,
}
