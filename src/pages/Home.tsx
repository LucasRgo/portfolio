import { Hero } from '@/components/home/Hero'
import { ProjectCard } from '@/components/projects/ProjectCard'
import { projects } from '@/content/projects'
import { useLocale } from '@/i18n/useLocale'

export function Home() {
  const { t } = useLocale()
  const [featured, ...rest] = projects

  return (
    <>
      <Hero />
      <section id="projects" aria-labelledby="projects-title" className="mx-auto max-w-6xl px-5 pt-12 pb-20 sm:pt-16">
        <p className="font-mono text-sm text-muted">
          <span className="text-accent">$</span> ls projects/
        </p>
        <h2 id="projects-title" className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          {t.sections.projects}
        </h2>
        <p className="mt-3 max-w-2xl text-muted">{t.sections.projectsLead}</p>

        <div className="mt-10 grid gap-6">
          {featured && <ProjectCard project={featured} index={0} variant="featured" />}
          <div className="grid gap-6 md:grid-cols-2">
            {rest.map((project, i) => (
              <ProjectCard key={project.slug} project={project} index={i + 1} />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
