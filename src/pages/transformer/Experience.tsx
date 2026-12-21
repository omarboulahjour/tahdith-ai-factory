import { FileText, House, MessageCircle, Send } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { DEMARCHES, FAQ, demarche } from '../../donnees/transformer'
import { useMagasin } from '../../magasin/magasin'

type Vue = 'accueil' | 'demandes' | 'assistant'
type Msg = { moi?: boolean; t: string }

export function Experience() {
  const [vue, setVue] = useState<Vue>('accueil')
  const dossiers = useMagasin((s) => s.dossiers)
  return (
    <>
      <p className="chapo">L’usager suit ses démarches sur son téléphone. Une demande envoyée depuis l’onglet Dématérialiser apparaît ici, et avance quand le back-office la traite.</p>
      <div className="usager">
        <div className="telephone">
          <div className="ecran">
            <header>{vue === 'accueil' ? <><small>Mutuelle Atlas</small>Bonjour Karim</> : vue === 'demandes' ? 'Mes demandes' : 'Assistant'}</header>
            {vue === 'accueil' && (
              <div className="contenu">
                <button className="une" onClick={() => setVue('demandes')}><b>{dossiers.filter((d) => !d.rejete && d.etape < demarche(d.demarche).circuit.length).length} demandes en cours</b>Voir leur avancement</button>
                <h3>Nouvelle demande</h3>
                <ul>{DEMARCHES.slice(0, 2).map((d) => <li key={d.id}><FileText size={18} /><span>{d.nom}<small lang="ar" dir="rtl">{d.ar}</small></span></li>)}</ul>
                <button className="aide-tel" onClick={() => setVue('assistant')}><MessageCircle size={18} />Une question ? Demandez à l’assistant</button>
              </div>
            )}
            {vue === 'demandes' && (
              <ul className="contenu suivi">
                {dossiers.map((x) => {
                  const c = demarche(x.demarche).circuit
                  return (
                    <li key={x.ref}><b>{demarche(x.demarche).nom}</b><small>{x.ref}</small>
                      <div className="progres">{c.map((_, i) => <i key={i} className={x.rejete && i === x.etape ? 'non' : i < x.etape ? 'on' : ''} />)}</div>
                      <span>{x.rejete ? 'Demande rejetée' : x.etape >= c.length ? 'Demande terminée' : `En cours chez : ${c[x.etape].acteur.toLowerCase()}`}</span>
                    </li>
                  )
                })}
              </ul>
            )}
            {vue === 'assistant' && <Assistant />}
            <nav aria-label="Application mobile">
              {([['accueil', 'Accueil', House], ['demandes', 'Demandes', FileText], ['assistant', 'Assistant', MessageCircle]] as const).map(([k, t, I]) => <button key={k} className={vue === k ? 'on' : ''} aria-pressed={vue === k} onClick={() => setVue(k)}><I size={20} />{t}</button>)}
            </nav>
          </div>
        </div>
        <div className="apports">
          <h2>Moins de déplacements, moins d’appels</h2>
          <dl>
            <div><dt>Une seule porte d’entrée</dt><dd>Portail web et application mobile partagent les mêmes services et les mêmes données.</dd></div>
            <div><dt>Un suivi transparent</dt><dd>L’usager voit qui traite sa demande et à quelle étape elle se trouve.</dd></div>
            <div><dt>Un assistant qui sait dire non</dt><dd>Il répond aux questions fréquentes et transmet le reste à un agent.</dd></div>
          </dl>
          <button className="btn principal" onClick={() => setVue('assistant')}>Essayer l’assistant</button>
        </div>
      </div>
    </>
  )
}

function Assistant() {
  const [msgs, setMsgs] = useState<Msg[]>([{ t: 'Bonjour, je réponds aux questions fréquentes sur vos démarches.' }])
  const [saisie, setSaisie] = useState('')
  const [ecrit, setEcrit] = useState(false)
  const bas = useRef<HTMLDivElement>(null)
  const m = useRef(0)
  useEffect(() => { bas.current?.scrollTo({ top: 1e6, behavior: 'smooth' }) }, [msgs, ecrit])
  useEffect(() => () => clearTimeout(m.current), [])
  const poser = (q: string) => {
    if (!q.trim() || ecrit) return
    const r = FAQ.find((f) => f.question === q) ?? FAQ.find((f) => f.mots.some((k) => q.toLowerCase().includes(k)))
    setMsgs((x) => [...x, { moi: true, t: q }])
    setSaisie('')
    setEcrit(true)
    m.current = window.setTimeout(() => {
      setMsgs((x) => [...x, { t: r?.reponse ?? 'Je préfère ne pas répondre au hasard. Je transmets votre question à un agent de la mutuelle.' }])
      setEcrit(false)
    }, 1100)
  }
  const restantes = FAQ.filter((f) => !msgs.some((x) => x.t === f.question)).slice(0, 2)
  return (
    <div className="contenu chat">
      <div className="fil" ref={bas} aria-live="polite">
        {msgs.map((x, i) => <p key={i} className={x.moi ? 'moi' : ''}>{x.t}</p>)}
        {ecrit && <p className="points" aria-label="L’assistant écrit"><i /><i /><i /></p>}
        {!ecrit && restantes.map((f) => <button key={f.question} onClick={() => poser(f.question)}>{f.question}</button>)}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); poser(saisie) }}>
        <input aria-label="Votre question" placeholder="Votre question" value={saisie} onChange={(e) => setSaisie(e.target.value)} />
        <button aria-label="Envoyer"><Send size={18} /></button>
      </form>
    </div>
  )
}
