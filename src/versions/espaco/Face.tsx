/** A logo oficial (sommelier/brand/assets/logo-contorno-verde.svg), com o olho redondo que pisca. */
export function Face({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" aria-hidden="true" className={`es-face ${className}`}>
      <rect x="10.5" y="10.5" width="79" height="79" rx="23" strokeWidth="9" />
      <path d="M31.5 35L40 43.500L31.5 52" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <circle className="es-eye" cx="63" cy="43.5" r="7.5" fill="currentColor" stroke="none" />
      <path d="M37 64.750h26" strokeWidth="8.5" />
    </svg>
  )
}
