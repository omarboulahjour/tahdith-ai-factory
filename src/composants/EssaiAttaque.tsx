import { useState } from 'react'

const TABLE = [
  ['BE482913', 'Samira', 'Idrissi', '**** 4417'],
  ['J559120', 'Karim', 'Ouazzani', '**** 0932'],
  ['AB120448', 'Leïla', 'Benjelloun', '**** 7756'],
  ['K330871', 'Omar', 'Chraibi', '**** 2108'],
]

/** Reproduit l’effet d’une saisie, avant et après le correctif, sur une petite table fictive. */
export function EssaiAttaque({ strict }: { strict: boolean }) {
  const [saisie, setSaisie] = useState("' OR '1'='1")
  const exacte = TABLE.filter((l) => l[0] === saisie.trim())
  const injecte = /'\s*or\s*('?)(\w+)\1\s*=\s*\1\2/i.test(saisie)
  const avant = injecte ? TABLE : exacte
  const casse = !injecte && saisie.includes("'")

  return (
    <section className="essai">
      <h3>Essayer l’attaque</h3>
      <p>Tapez une valeur dans le champ CIN et comparez ce que renvoie le portail, sur quatre adhérents fictifs.</p>
      <div className="saisie">
        <label htmlFor="cin">Numéro de CIN</label>
        <input id="cin" value={saisie} onChange={(e) => setSaisie(e.target.value)} spellCheck={false} autoComplete="off" />
        <button type="button" className="lien" onClick={() => setSaisie("' OR '1'='1")}>Attaque</button>
        <button type="button" className="lien" onClick={() => setSaisie('J559120')}>CIN normal</button>
      </div>
      <div className="deux">
        <Resultat titre="Avant le correctif" lignes={avant} message={casse ? 'Erreur SQL : la saisie casse la requête' : undefined} banque alerte={injecte || casse} />
        <Resultat titre="Après le correctif" lignes={exacte} banque={!strict} message={strict && !exacte.length ? 'Erreur 400 : CIN invalide ou inconnu' : undefined} />
      </div>
    </section>
  )
}

function Resultat({ titre, lignes, message, alerte, banque }: { titre: string; lignes: string[][]; message?: string; alerte?: boolean; banque: boolean }) {
  return (
    <div className={`resultat ${alerte ? 'fuite' : ''}`}>
      <h4>{titre}</h4>
      <p className="bilan">{message ?? (lignes.length === 0 ? 'Aucune ligne renvoyée' : lignes.length === 1 ? '1 adhérent renvoyé' : `${lignes.length} adhérents exposés sur ${TABLE.length}`)}</p>
      {lignes.length > 0 && !message && (
        <table>
          <tbody>
            {lignes.map((l) => (
              <tr key={l[0]}><td>{l[0]}</td><td>{l[1]} {l[2]}</td>{banque && <td>{l[3]}</td>}</tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
