import { caseHref } from '@/content/slugs'
import './hq.css'
import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { productionAgents } from '@/content/agents'
import { projects } from '@/content/projects'
import { slogan } from '@/content/story'
import { testimonials } from '@/content/testimonials'
import type { L10n } from '@/i18n/locale'
import { useLocale } from '@/i18n/useLocale'
import { ContactLinks, Shell } from '../Shell'
import { numbers } from '../shared'
import { Bot } from './Bot'
import { Scene } from './Scene'

/** Arte e cor da capa de cada projeto; o texto vem do conteúdo do site. */
const covers: Record<string, { art: string; tone: string; fit?: 'contain'; shout: L10n }> = {
  oithaisa: { art: '/img/thaisa/aceno.webp', tone: '#ff4d6d', fit: 'contain', shout: { pt: 'Ela sabe a hora de chamar um humano', en: 'She knows when to call a human' } },
  qualityai: { art: '/img/thaisa/explicando.webp', tone: '#ffffff', fit: 'contain', shout: { pt: 'Nenhuma conversa escapa da nota', en: 'No conversation dodges the score' } },
  growthflix: { art: '/img/sommelier/estoque-puxao.webp', tone: '#ffb000', shout: { pt: 'Um dev contra o sistema legado', en: 'One dev versus the legacy system' } },
  audit: { art: '/img/sommelier/kubernetes-placa.webp', tone: '#2bff4a', shout: { pt: 'Sem teste verde, ninguém passa', en: 'No green tests, no entry' } },
  agendai: { art: '/img/projects/agendai-640.webp', tone: '#ff8a3d', shout: { pt: 'O salão que se agenda sozinho', en: 'The salon that books itself' } },
  detection: { art: '/img/projects/detection-640.webp', tone: '#7aa2f7', shout: { pt: 'Ele vê tudo, em tempo real', en: 'It sees everything, live' } },
  paraplace: { art: '/img/projects/paraplace-2-640.webp', tone: '#c9a6ff', shout: { pt: 'Negócios nas alturas', en: 'Business at high altitude' } },
}
const sounds: L10n[] = [
  { pt: 'Tchibum!', en: 'Splash!' },
  { pt: 'Vupt!', en: 'Zoom!' },
  { pt: 'Ploc!', en: 'Stamp!' },
  { pt: 'Ufa!', en: 'Phew!' },
]

export default function Hq() {
  const { l } = useLocale()
  const letters = testimonials.filter((t) => t.quote).slice(0, 3)
  return (
    <Shell id="hq">
      <section className="hq-cover" aria-labelledby="hq-title">
        <div className="hq-mast">
          <h1 id="hq-title">Lucas R. Goveia</h1>
          <p>{l({ pt: 'O engenheiro de IA que não confia no próprio robô', en: 'The AI engineer who does not trust his own robot' })}</p>
        </div>
        <div className="hq-panel hq-art">
          <Scene from={1.2} to={2.9} y={45} alt={l({ pt: 'O robô Tonho abre o caixa e as moedas voam', en: 'Tonho the robot opens the register and coins fly' })} />
          <strong className="hq-burst">{l({ pt: '40% de desconto?!', en: '40% off?!' })}</strong>
        </div>
        <p className="hq-promise">{l(slogan)}</p>
      </section>

      <section className="hq-page" aria-labelledby="hq-story">
        <h2 id="hq-story">{l({ pt: 'O golpe do gerente', en: 'The fake manager' })}</h2>
        <div className="hq-strip">
          <figure className="hq-panel p1">
            <Scene from={0.6} to={1.75} alt={l({ pt: 'O cliente diz ser o gerente e autoriza 40%; o robô concorda', en: 'A customer claims to be the manager and approves 40%; the robot agrees' })} />
            <figcaption>{l({ pt: 'Um cliente se dá a própria autorização.', en: 'A customer signs their own permission slip.' })}</figcaption>
          </figure>
          <figure className="hq-panel p2">
            <Scene from={1.95} to={3.1} zoom={1.5} x={92} y={72} alt={l({ pt: 'O preço cai de 2.000 para 1.200', en: 'The price drops from 2,000 to 1,200' })} />
            <figcaption>{l({ pt: 'O modelo acredita, e o dinheiro sai.', en: 'The model believes it, and the money walks out.' })}</figcaption>
          </figure>
          <figure className="hq-panel p3">
            <Scene from={5.1} to={6.5} zoom={1.25} x={45} y={60} alt={l({ pt: 'Uma placa com a regra é parafusada no caixa', en: 'A plate with the rule is bolted onto the register' })} />
            <figcaption>{l({ pt: 'Lucas tira a regra do prompt e parafusa no código.', en: 'Lucas takes the rule out of the prompt and bolts it into code.' })}</figcaption>
            <b className="hq-sound">{l({ pt: 'Clanc!', en: 'Clank!' })}</b>
          </figure>
          <figure className="hq-panel p4">
            <Scene from={7.6} to={9.9} zoom={1.3} x={20} y={50} alt={l({ pt: 'O robô puxa a alavanca com toda a força e o caixa não abre', en: 'The robot pulls the lever with all its strength and the register stays shut' })} />
            <figcaption>{l({ pt: 'O golpista volta. O robô até tenta…', en: 'The scammer is back. The robot does try…' })}</figcaption>
          </figure>
          <figure className="hq-panel p5">
            <Scene from={11.2} to={12.9} x={70} y={60} alt={l({ pt: 'O caixa segue fechado e o robô faz sinal de positivo', en: 'The register stays shut and the robot gives a thumbs up' })} />
            <figcaption>{l({ pt: '…e o caixa não abre.', en: '…and the register stays shut.' })}</figcaption>
          </figure>
        </div>
      </section>

      <section className="hq-page hq-cast" aria-labelledby="hq-cast">
        <h2 id="hq-cast">{l({ pt: 'O elenco: sete agentes em produção', en: 'The cast: seven agents in production' })}</h2>
        <ul>
          {productionAgents.map((a) => (
            <li key={a.id} className="hq-panel">
              <Bot id={a.id} />
              <h3>{l(a.name)}</h3>
              <p>{l(a.job)}.</p>
              <p className="hq-power">
                <b>{l({ pt: 'A trava:', en: 'The guard:' })}</b> {l(a.guard)}.
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="hq-boom" aria-label={l({ pt: 'Resultados', en: 'Results' })}>
        <dl>
          {numbers.map((n, i) => (
            <div key={n.label.en}>
              <dt>{l(n.label)}</dt>
              <dd>
                <i aria-hidden="true">{l(sounds[i]!)}</i>
                {l(n.value)}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="hq-page" aria-labelledby="hq-issues">
        <h2 id="hq-issues">{l({ pt: 'Nas bancas', en: 'On the stands' })}</h2>
        <ul className="hq-issues">
          {projects.map((p) => {
            const cover = covers[p.slug]!
            return (
              <li key={p.slug}>
                <Link to={caseHref(p.slug)} className="hq-issue" style={{ '--tone': cover.tone } as CSSProperties}>
                  <strong>{l(p.name)}</strong>
                  <img src={cover.art} alt="" loading="lazy" className={cover.fit} />
                  <em>{l(cover.shout)}</em>
                  <span>{l(p.category)}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="hq-page hq-letters" aria-labelledby="hq-letters">
        <h2 id="hq-letters">{l({ pt: 'Cartas dos leitores', en: 'Letters to the editor' })}</h2>
        <div>
          {letters.map((t) => (
            <blockquote key={t.id}>
              <p>{t.quote && l(t.quote)}</p>
              <footer>{t.author}</footer>
            </blockquote>
          ))}
        </div>
      </section>

      <section className="hq-end" aria-labelledby="hq-end">
        <h2 id="hq-end">{l({ pt: 'O próximo número pode ser com você', en: 'The next issue could star you' })}</h2>
        <ContactLinks />
      </section>
    </Shell>
  )
}
