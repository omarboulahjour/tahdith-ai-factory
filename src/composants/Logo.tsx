import { Etoile } from './Zellige'

export const Logo = ({ clair }: { clair?: boolean }) => (
  <span className={`logo ${clair ? 'clair' : ''}`}>
    <span className="marque"><Etoile taille={34} couleur={clair ? '#fff' : 'var(--cobalt)'} /><svg viewBox="0 0 34 34" aria-hidden="true"><path d="M11 17.5l4.2 4.2 8-9" /></svg></span>
    <span className="nom">Tahdith<small lang="ar" dir="rtl">تحديث</small></span>
  </span>
)
