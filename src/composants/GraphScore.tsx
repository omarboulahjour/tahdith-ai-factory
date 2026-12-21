import { useEffect, useRef, useState } from 'react'
import type { PointScore } from '../magasin/magasin'

/** Courbe du score, un point par contrôle. */
export function GraphScore({ points: tous, hauteur = 230 }: { points: PointScore[]; hauteur?: number }) {
  const points = tous.slice(-20)
  const boite = useRef<HTMLDivElement>(null)
  const [l, setL] = useState(600)
  const [vise, setVise] = useState<number | null>(null)
  useEffect(() => {
    const o = new ResizeObserver(([e]) => setL(e.contentRect.width))
    o.observe(boite.current!)
    return () => o.disconnect()
  }, [])
  const g = 34, d = 44, h = 14, b = 26
  const x = (i: number) => g + (i / Math.max(1, points.length - 1)) * (l - g - d)
  const y = (s: number) => h + (1 - s / 100) * (hauteur - h - b)
  const trace = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.score).toFixed(1)}`).join('')
  const fin = points.length - 1
  const p = vise === null ? null : points[vise]

  return (
    <div className="graph" ref={boite}>
      <svg
        width={l}
        height={hauteur}
        role="img"
        aria-label={`Score de sécurité sur ${points.length} contrôles, de ${points[0].score} à ${points[fin].score} sur 100`}
        onPointerMove={(e) => {
          const px = e.clientX - e.currentTarget.getBoundingClientRect().left
          setVise(Math.max(0, Math.min(fin, Math.round(((px - g) / (l - g - d)) * fin))))
        }}
        onPointerLeave={() => setVise(null)}
      >
        {[0, 50, 100].map((s) => (
          <g key={s}>
            <line x1={g} x2={l - d} y1={y(s)} y2={y(s)} stroke="var(--trait)" />
            <text x={g - 8} y={y(s) + 4} textAnchor="end">{s}</text>
          </g>
        ))}
        <text x={g} y={hauteur - 5}>{points.length} contrôles</text>
        <text x={l - d} y={hauteur - 5} textAnchor="end">maintenant</text>
        <path d={`${trace}L${x(fin)} ${y(0)}L${x(0)} ${y(0)}Z`} fill="var(--cobalt)" opacity=".09" />
        <path d={trace} fill="none" stroke="var(--cobalt)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {p && <line x1={x(vise!)} x2={x(vise!)} y1={h} y2={y(0)} stroke="var(--encre-3)" />}
        {p && <circle cx={x(vise!)} cy={y(p.score)} r="5" fill="var(--cobalt)" stroke="#fff" strokeWidth="2" />}
        <circle cx={x(fin)} cy={y(points[fin].score)} r="6" fill="var(--cobalt)" stroke="#fff" strokeWidth="2" />
        <text className="fort" x={x(fin) + 12} y={y(points[fin].score) + 5}>{points[fin].score}</text>
      </svg>
      {p && (
        <div className="bulle" style={{ left: Math.min(l - 170, Math.max(0, x(vise!) - 80)), top: Math.max(0, y(p.score) - 62) }}>
          <b>{p.score} sur 100</b>
          {p.note}
        </div>
      )}
      <table className="hors-ecran">
        <caption>Score à chaque contrôle</caption>
        <tbody>{points.map((q, i) => <tr key={i}><td>{q.note}</td><td>{q.score}</td></tr>)}</tbody>
      </table>
    </div>
  )
}
