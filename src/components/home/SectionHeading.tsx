import { ScrambleText } from '@/components/motion/ScrambleText'
import { Reveal } from '@/components/motion/Reveal'

export function SectionHeading({ id, command, title, lead }: { id: string; command: string; title: string; lead?: string }) {
  return (
    <Reveal>
      <p className="font-mono text-sm text-muted">
        <span className="text-accent">$</span> {command}
        <span aria-hidden="true" className="cursor-blink ml-1 inline-block h-[1em] w-[0.5em] translate-y-[0.15em] bg-accent/70" />
      </p>
      <h2 id={id} className="mt-3 text-3xl font-semibold tracking-tight sm:text-5xl">
        <ScrambleText text={title} />
      </h2>
      {lead && <p className="mt-3 max-w-2xl text-muted">{lead}</p>}
    </Reveal>
  )
}
