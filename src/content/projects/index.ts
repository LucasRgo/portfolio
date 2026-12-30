import type { Project } from '../types'
import { agendai } from './agendai'
import { audit } from './audit'
import { detection } from './detection'
import { growthflix } from './growthflix'
import { oithaisa } from './oithaisa'
import { paraplace } from './paraplace'
import { qualityai } from './qualityai'

/** Ordem de destaque no site. */
export const projects: Project[] = [oithaisa, qualityai, growthflix, audit, agendai, detection, paraplace]

export function getProject(slug: string | undefined): Project | undefined {
  return projects.find((p) => p.slug === slug)
}

/** De que lado fica o vídeo: alterna a cada projeto, e o resumo fica do outro. */
export const sideOf = (project: Project) => (projects.indexOf(project) % 2 ? 'right' : 'left')
