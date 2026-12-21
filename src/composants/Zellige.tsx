import { memo, useMemo } from 'react'

/*
 * Panneau de zellige à étoiles et croix : chaque étoile est un module du code.
 * Le pavage est exact : les croix occupent la surface laissée par quatre étoiles voisines.
 */

export type EtatTuile = 'sain' | 'faille' | 'attente' | 'repare'

const R = 50
const K = Math.cos(Math.PI / 4) / Math.cos(Math.PI / 8)
const JOINT = 0.955

const arc = (cx: number, cy: number, de: number, a: number, r = R): number[][] => {
  const pts: number[][] = []
  const pas = de < a ? 1 : -1
  for (let i = de; pas > 0 ? i <= a : i >= a; i += pas) {
    const angle = (i * Math.PI) / 8
    const rayon = i % 2 ? r * K : r
    pts.push([cx + rayon * Math.cos(angle), cy + rayon * Math.sin(angle)])
  }
  return pts
}

const chemin = (pts: number[][], cx: number, cy: number, k = JOINT) =>
  pts.map(([x, y]) => `${(cx + (x - cx) * k).toFixed(1)},${(cy + (y - cy) * k).toFixed(1)}`).join(' ')

const etoile = (cx: number, cy: number) => arc(cx, cy, 0, 15)

const croix = (cx: number, cy: number) => [
  ...arc(cx + R, cy - R, 8, 4).slice(0, -1),
  ...arc(cx + R, cy + R, 12, 8).slice(0, -1),
  ...arc(cx - R, cy + R, 16, 12).slice(0, -1),
  ...arc(cx - R, cy - R, 4, 0).slice(0, -1),
]

const hasard = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

const GLACURES = ['#2447c5', '#2a4fcf', '#1f3fb4', '#2447c5', '#3358d6', '#1b39a8']
const COULEURS: Record<Exclude<EtatTuile, 'sain'>, string> = { faille: '#c2321d', attente: '#e2a02a', repare: '#0b8a62' }
const LIBELLES: Record<EtatTuile, string> = { sain: 'sain', faille: 'faille ouverte', attente: 'correctif en cours', repare: 'réparé' }

type Props = {
  colonnes: number
  rangees: number
  etats: Record<number, EtatTuile | undefined>
  noms?: string[]
  selection?: number | null
  balayage?: boolean
  surTuile?: (i: number) => void
  titre: string
  couvrir?: boolean
  className?: string
}

export const Zellige = memo(function Zellige({ colonnes, rangees, etats, noms, selection, balayage, surTuile, titre, couvrir, className }: Props) {
  const fond = useMemo(() => {
    const c: { p: string; o: number }[] = []
    for (let y = 0; y <= rangees; y++)
      for (let x = 0; x <= colonnes; x++) c.push({ p: chemin(croix(x * 2 * R, y * 2 * R), x * 2 * R, y * 2 * R), o: hasard(x * 31 + y * 17) })
    return c
  }, [colonnes, rangees])

  return (
    <svg
      className={`zellige ${balayage ? 'balayage' : ''} ${className ?? ''}`}
      viewBox={`0 0 ${colonnes * 2 * R} ${rangees * 2 * R}`}
      preserveAspectRatio={couvrir ? 'xMidYMid slice' : 'xMidYMid meet'}
      role={surTuile ? 'group' : 'img'}
      aria-label={titre}
    >
      {fond.map((c, i) => (
        <polygon key={i} points={c.p} fill={c.o > 0.82 ? '#cfe5dc' : c.o > 0.4 ? '#e9ecf4' : '#dfe4f1'} />
      ))}
      {Array.from({ length: colonnes * rangees }, (_, i) => {
        const x = i % colonnes
        const y = Math.floor(i / colonnes)
        const cx = R + x * 2 * R
        const cy = R + y * 2 * R
        const etat = etats[i] ?? 'sain'
        const pts = etoile(cx, cy)
        const nom = noms?.[i] ?? `Module ${i + 1}`
        const interactif = surTuile
          ? {
              role: 'button',
              tabIndex: noms ? 0 : -1,
              'aria-label': `${nom}, ${LIBELLES[etat]}`,
              onClick: () => surTuile(i),
              onKeyDown: (e: React.KeyboardEvent) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  surTuile(i)
                }
              },
            }
          : {}
        return (
          <g key={i} className={`tuile ${etat} ${selection === i ? 'choisie' : ''}`} style={{ '--d': `${x * 90 + y * 45}ms` } as React.CSSProperties} {...interactif}>
            {noms && <title>{`${nom} : ${LIBELLES[etat]}`}</title>}
            <polygon className="corps" points={chemin(pts, cx, cy)} fill={etat === 'sain' ? GLACURES[Math.floor(hasard(i + 3) * GLACURES.length)] : COULEURS[etat]} />
            <polyline className="reflet" points={chemin(pts.slice(8, 13), cx, cy, 0.87)} />
            {etat === 'faille' && (
              <path className="felure" d={`M${cx - 33} ${cy - 17}l15 9 5 -9 11 21 9 -5 -2 14 25 9M${cx - 2} ${cy + 4}l-13 17 3 13`} />
            )}
            {etat === 'attente' && <path className="signe" d={`M${cx} ${cy - 13}v14l10 7`} />}
            {etat === 'repare' && <path className="signe" d={`M${cx - 13} ${cy + 1}l9 10 17-20`} />}
          </g>
        )
      })}
    </svg>
  )
})

export const Etoile = ({ taille = 24, couleur = 'currentColor' }: { taille?: number; couleur?: string }) => (
  <svg width={taille} height={taille} viewBox="0 0 100 100" aria-hidden="true">
    <polygon points={chemin(etoile(50, 50), 50, 50, 1)} fill={couleur} />
  </svg>
)
