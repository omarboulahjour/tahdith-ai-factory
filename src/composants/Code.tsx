import type { LigneDiff } from '../donnees/types'

const MOTIF =
  /(\/\/.*$|`[^`]*`|'[^']*'|"[^"]*")|\b(import|export|from|const|return|if|throw|new|async|await|function|public|void)\b|\b(\d+)\b/g

function Colorer({ texte }: { texte: string }) {
  const out: React.ReactNode[] = []
  let fin = 0
  for (const m of texte.matchAll(MOTIF)) {
    if (m.index > fin) out.push(texte.slice(fin, m.index))
    const classe = m[1] ? (m[1].startsWith('//') ? 'c-com' : 'c-txt') : m[2] ? 'c-mot' : 'c-num'
    out.push(<span key={m.index} className={classe}>{m[0]}</span>)
    fin = m.index + m[0].length
  }
  out.push(texte.slice(fin))
  return <>{out}</>
}

export function Editeur({ fichier, lignes, marques, alerte, curseur }: {
  fichier: string
  lignes: string[]
  marques?: Set<number>
  alerte?: number
  curseur?: number
}) {
  return (
    <figure className="code">
      <figcaption>{fichier}</figcaption>
      <pre tabIndex={0}>
        {lignes.map((l, i) => (
          <div key={i} className={`ligne ${marques?.has(i) ? 'neuve' : ''} ${alerte === i ? 'alerte' : ''}`}>
            <span className="no">{i + 1}</span>
            <code>
              <Colorer texte={l} />
              {curseur === i && <span className="curseur" />}
              {l === '' && curseur !== i && ' '}
            </code>
          </div>
        ))}
      </pre>
    </figure>
  )
}

export function Diff({ fichier, lignes, anime }: { fichier: string; lignes: LigneDiff[]; anime?: boolean }) {
  return (
    <figure className={`code diff ${anime ? 'anime' : ''}`}>
      <figcaption>{fichier}</figcaption>
      <pre tabIndex={0}>
        {lignes.map((l, i) => (
          <div key={i} className={`ligne ${l.t === '+' ? 'plus' : l.t === '-' ? 'moins' : ''}`} style={{ '--i': i } as React.CSSProperties}>
            <span className="no" aria-label={l.t === '+' ? 'ajoutée' : l.t === '-' ? 'retirée' : undefined}>{l.t}</span>
            <code><Colorer texte={l.c} />{l.c === '' && ' '}</code>
          </div>
        ))}
      </pre>
    </figure>
  )
}
