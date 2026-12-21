import { NavLink, Navigate, useParams } from 'react-router-dom'
import { Dematerialiser } from './Dematerialiser'
import { Experience } from './Experience'
import { Intelligence } from './Intelligence'
import { Moderniser } from './Moderniser'

const VOLETS = [
  { id: 'dematerialiser', t: 'Dématérialiser', C: Dematerialiser },
  { id: 'moderniser', t: 'Moderniser', C: Moderniser },
  { id: 'experience', t: 'Expérience usager', C: Experience },
  { id: 'intelligence', t: 'IA, IoT et BI', C: Intelligence },
]

export function Transformer() {
  const { volet } = useParams()
  const v = VOLETS.find((x) => x.id === volet)
  if (!v) return <Navigate to="/app/transformer/dematerialiser" replace />
  return (
    <div className="page">
      <h1>Transformer</h1>
      <nav className="onglets liens" aria-label="Volet Transformer">{VOLETS.map((x) => <NavLink key={x.id} to={`/app/transformer/${x.id}`}>{x.t}</NavLink>)}</nav>
      <v.C />
    </div>
  )
}
