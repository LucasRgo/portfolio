/** Família do Tonho: a mesma cabeça da cena do caixa, com o acessório do ofício de cada agente. */
const PROPS: Record<string, { eyes: string; extra: string }> = {
  // sirene
  a24: { eyes: 'M74 92h20v34H74zM126 92h20v34h-20z', extra: '<path d="M86 34a24 24 0 0 1 48 0z" fill="#ff4d6d"/><path d="M78 34h64v12H78z"/><path d="M110 2v-12M72 12l-9-8M148 12l9-8" stroke-width="7"/>' },
  // sino da recepção
  growth: { eyes: 'M74 104q10-14 20 0M126 104q10-14 20 0', extra: '<path d="M82 40a28 24 0 0 1 56 0z" fill="#fff"/><path d="M74 40h72v10H74z"/><circle cx="110" cy="12" r="6"/>' },
  // espelho de médico
  amigomedico: { eyes: 'M74 96h20v26H74zM126 96h20v26h-20z', extra: '<path d="M34 62q76-34 152 0" fill="none" stroke-width="9"/><circle cx="110" cy="42" r="22" fill="#fff"/><circle cx="110" cy="42" r="6"/>' },
  // óculos
  pulso: { eyes: 'M80 104h12v12H80zM132 104h12v12h-12z', extra: '<g fill="none" stroke="#fff" stroke-width="6"><circle cx="86" cy="108" r="24"/><circle cx="134" cy="108" r="24"/></g>' },
  // ingresso na testa
  neoticket: { eyes: 'M74 92l20 16-20 16M146 92l-20 16 20 16', extra: '<g transform="rotate(-9 110 36)"><path d="M62 18h96v12a8 8 0 0 0 0 16v12H62V46a8 8 0 0 0 0-16z" fill="#fff"/><path d="M130 22v32" stroke-dasharray="5 6" stroke-width="4"/></g>' },
  // escudo
  associado: { eyes: 'M74 92h20v34H74zM122 108h28', extra: '<path d="M172 92l34 10v26q0 26-34 40-34-14-34-40v-26z" fill="#fff"/><path d="M157 130l12 13 22-26" fill="none" stroke-width="9"/>' },
}

export function Bot({ id }: { id: string }) {
  const { eyes, extra } = PROPS[id] ?? PROPS.a24!
  const line = /[qlL]/.test(eyes) || eyes.includes('h28')
  return (
    <svg viewBox="-6 -22 230 222" aria-hidden="true" className="hq-bot">
      <g stroke="#0a0f0b" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round">
        <path d="M34 96C34 26 186 26 186 96" fill="none" strokeWidth="10" />
        <path d="M58 52h104q30 0 30 30v56q0 30-30 30H84l-34 24 6-28q-28-4-28-28V82q0-30 30-30z" fill="#2bff4a" />
        <rect x="8" y="86" width="26" height="46" rx="12" fill="#fff" />
        <rect x="186" y="86" width="26" height="46" rx="12" fill="#fff" />
        <rect x="50" y="72" width="120" height="76" rx="20" fill="#0a0f0b" />
      </g>
      <path className="hq-eyes" d={eyes} fill={line ? 'none' : '#2bff4a'} stroke="#2bff4a" strokeWidth={line ? 8 : 2} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M100 136h20" stroke="#2bff4a" strokeWidth="6" strokeLinecap="round" />
      <g stroke="#0a0f0b" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" fill="#0a0f0b" dangerouslySetInnerHTML={{ __html: extra }} />
    </svg>
  )
}
