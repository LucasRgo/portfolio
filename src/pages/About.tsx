import { Link } from 'react-router-dom'
import { StackList } from '@/components/projects/ProjectCard'
import { about } from '@/content/about'
import { projects } from '@/content/projects'
import { projectHref } from '@/content/slugs'
import { useLocale } from '@/i18n/useLocale'
import { usePageTitle } from '@/seo/usePageTitle'
import { Typed } from '@/versions/espaco/Typed'
import { Win } from '@/versions/espaco/Win'

const nameOf = (slug: string) => projects.find((p) => p.slug === slug)!.name

/** O que eu faço, em texto corrido, para quem chega de uma busca e não conhece a viagem. */
export function About() {
  const { l } = useLocale()
  usePageTitle('about')
  return (
    <div className="ca">
      <section className="ca-open" aria-labelledby="about-title">
        <p className="ca-path">
          $ <Typed text={l({ pt: 'cat sobre.md', en: 'cat about.md' })} />
        </p>
        <h1 id="about-title">
          <Typed text={l(about.title)} opening />
        </h1>
        <p className="ca-lead">
          <Typed text={l(about.lead)} after={300} />
        </p>
        <ul className="ca-also">
          <li>
            <Link to="/projects">{l({ pt: 'Ver os projetos', en: 'See the projects' })}</Link>
          </li>
          <li>
            <Link to="/resume">{l({ pt: 'Currículo', en: 'Resume' })}</Link>
          </li>
          <li>
            <Link to="/#contact">{l({ pt: 'Falar comigo', en: 'Get in touch' })}</Link>
          </li>
        </ul>
      </section>

      <div className="ca-body ca-about">
        <section aria-labelledby="about-names">
          <h2 id="about-names">{l(about.names.title)}</h2>
          <p>{l(about.names.body)}</p>
        </section>

        <section aria-labelledby="about-services">
          <h2 id="about-services">{l(about.servicesTitle)}</h2>
          <Win path={l({ pt: '~/sobre/servicos', en: '~/about/services' })}>
            <ul className="ca-facts">
              {about.services.map((s) => (
                <li key={s.title.en}>
                  <h3 className="ca-h">{l(s.title)}</h3>
                  <p>{l(s.body)}</p>
                  <p className="ca-where">
                    {l({ pt: 'projetos:', en: 'projects:' })}{' '}
                    {s.work.map((slug, i) => (
                      <span key={slug}>
                        {i > 0 && ', '}
                        <Link to={projectHref(slug)}>{l(nameOf(slug))}</Link>
                      </span>
                    ))}
                  </p>
                </li>
              ))}
            </ul>
          </Win>
        </section>

        <section aria-labelledby="about-skills">
          <h2 id="about-skills">{l(about.skillsTitle)}</h2>
          <StackList stack={about.skills} className="ca-skills" />
        </section>

        <section aria-labelledby="about-faq">
          <h2 id="about-faq">{l(about.faqTitle)}</h2>
          <Win path={l({ pt: '~/sobre/perguntas', en: '~/about/faq' })}>
            <dl className="ca-facts">
              {about.faq.map(({ q, a }) => (
                <div key={q.en}>
                  <dt>{l(q)}</dt>
                  <dd>{l(a)}</dd>
                </div>
              ))}
            </dl>
          </Win>
        </section>
      </div>
    </div>
  )
}
