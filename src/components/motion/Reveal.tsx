import { m, type Variants } from 'framer-motion'
import type { ReactNode } from 'react'

const item: Variants = {
  hidden: { opacity: 0, y: 28, filter: 'blur(6px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.6, ease: [0.2, 0.7, 0.2, 1] } },
}

const group: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
}

/** Entra subindo e desfocando ao aparecer na tela (uma vez). */
export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <m.div
      className={className}
      variants={item}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ delay }}
    >
      {children}
    </m.div>
  )
}

/** Container que escalona os filhos <RevealItem>. */
export function RevealGroup({ children, className = '', as = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'ul' }) {
  const Comp = as === 'ul' ? m.ul : m.div
  return (
    <Comp className={className} variants={group} initial="hidden" whileInView="show" viewport={{ once: true, margin: '0px 0px -10% 0px' }}>
      {children}
    </Comp>
  )
}

export function RevealItem({ children, className = '', as = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'li' }) {
  const Comp = as === 'li' ? m.li : m.div
  return (
    <Comp className={className} variants={item}>
      {children}
    </Comp>
  )
}
