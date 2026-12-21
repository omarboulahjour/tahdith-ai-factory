import { useEffect, useRef, useState } from 'react'

/** Nombre qui glisse vers sa nouvelle valeur. */
export function Compteur({ valeur }: { valeur: number }) {
  const [vu, setVu] = useState(valeur)
  const actuel = useRef(valeur)
  useEffect(() => {
    const depart = actuel.current
    if (depart === valeur) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden) {
      actuel.current = valeur
      setVu(valeur)
      return
    }
    const t0 = performance.now()
    let r = 0
    const pas = (t: number) => {
      const p = Math.min(1, (t - t0) / 900)
      actuel.current = Math.round(depart + (valeur - depart) * (1 - (1 - p) ** 3))
      setVu(actuel.current)
      if (p < 1) r = requestAnimationFrame(pas)
    }
    r = requestAnimationFrame(pas)
    return () => cancelAnimationFrame(r)
  }, [valeur])
  return <>{vu}</>
}

export const niveau = (s: number) => (s >= 85 ? 'bon' : s >= 65 ? 'moyen' : 'bas')
export const mention = (s: number) => (s >= 85 ? 'Protection solide' : s >= 65 ? 'À surveiller' : 'Très exposé')
