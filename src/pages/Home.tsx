import { AgentsSection } from '@/components/home/AgentsSection'
import { Certs } from '@/components/home/Certs'
import { ContactSection } from '@/components/home/ContactSection'
import { FreelanceSection } from '@/components/home/FreelanceSection'
import { GuardStory } from '@/components/home/GuardStory'
import { Hero } from '@/components/home/Hero'
import { LabSection } from '@/components/home/LabSection'
import { SectionHeading } from '@/components/home/SectionHeading'
import { SommelierSection } from '@/components/home/SommelierSection'
import { StackSection } from '@/components/home/StackSection'
import { TechMarquee } from '@/components/home/TechMarquee'
import { Testimonials } from '@/components/home/Testimonials'
import { RevealGroup, RevealItem } from '@/components/motion/Reveal'
import { ProjectCard } from '@/components/projects/ProjectCard'
import { projects } from '@/content/projects'
import { useLocale } from '@/i18n/useLocale'

export function Home() {
  const { t } = useLocale()
  const [featured, ...rest] = projects

  return (
    <>
      <Hero />
      <TechMarquee />
      <GuardStory />
      <AgentsSection />

      <section id="projects" aria-labelledby="projects-title" className="mx-auto max-w-6xl px-5 pt-16 pb-20 sm:pt-20">
        <SectionHeading id="projects-title" command="ls projects/" title={t.sections.projects} lead={t.sections.projectsLead} />

        <div className="mt-10 grid gap-6">
          {featured && <ProjectCard project={featured} index={0} variant="featured" />}
          <RevealGroup className="grid gap-6 md:grid-cols-2">
            {rest.map((project, i) => (
              <RevealItem key={project.slug} className="h-full">
                <ProjectCard project={project} index={i + 1} />
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      <SommelierSection />
      <StackSection />
      <FreelanceSection />
      <Testimonials />
      <LabSection />
      <Certs />
      <ContactSection />
    </>
  )
}
