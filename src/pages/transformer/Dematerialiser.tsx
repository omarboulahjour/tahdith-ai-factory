import { Check, LoaderCircle, Sparkles } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { ilYA } from '../../composants/Badges'
import { DEMARCHES, demarche, type Demarche } from '../../donnees/transformer'
import { useMagasin, type DossierUsager } from '../../magasin/magasin'
import { avancer, deposer, rejeter } from '../../magasin/moteur'

const AGENTS = ['Agent analyste', 'Agent architecte', 'Agent développeur', 'Contrôle Protéger']

const deviner = (texte: string) =>
  DEMARCHES.map((d) => ({ d, n: d.mots.filter((m) => texte.toLowerCase().includes(m)).length })).sort((a, b) => b.n - a.n)[0].d

export function Dematerialiser() {
  const [besoin, setBesoin] = useState(DEMARCHES[0].besoin)
  const [d, setD] = useState<Demarche>(DEMARCHES[0])
  const [etape, setEtape] = useState(4)
  const [vue, setVue] = useState<'formulaire' | 'circuit' | 'backoffice'>('formulaire')

  useEffect(() => {
    if (etape >= 4) return
    const m = setTimeout(() => setEtape(etape + 1), 1700)
    return () => clearTimeout(m)
  }, [etape])

  const lancer = () => {
    setD(deviner(besoin))
    setVue('formulaire')
    setEtape(0)
  }
  const sorties = [
    `${d.champs.length} champs et ${d.circuit.length} intervenants repérés`,
    `${d.tables.length} tables, ${d.routes.length} routes d’API`,
    'Formulaire arabe et français, circuit et back-office',
    'Code contrôlé, aucune faille détectée',
  ]

  return (
    <>
      <p className="chapo">Décrivez une démarche papier. Les agents en font un service en ligne complet, que vous pouvez essayer tout de suite.</p>
      <div className="atelier">
        <section className="commande">
          <label htmlFor="besoin">La démarche aujourd’hui</label>
          <div className="puces">
            {DEMARCHES.map((x) => <button key={x.id} className={besoin === x.besoin ? 'on' : ''} onClick={() => setBesoin(x.besoin)}>{x.nom}</button>)}
          </div>
          <textarea id="besoin" rows={6} value={besoin} onChange={(e) => setBesoin(e.target.value)} />
          <button className="btn principal" disabled={etape < 4 || !besoin.trim()} onClick={lancer}><Sparkles size={17} />Générer le service</button>
          <ol className="agents-lances">
            {AGENTS.map((a, i) => (
              <li key={a} className={i < etape ? 'faite' : i === etape ? 'encours' : ''}>
                {i < etape ? <Check size={16} /> : i === etape ? <LoaderCircle size={16} className="tourne" /> : <i />}
                <span><b>{a}</b>{i < etape && sorties[i]}</span>
              </li>
            ))}
          </ol>
          <p className="note">Pour la maquette, votre texte est rapproché de l’une des trois démarches préparées.</p>
        </section>
        <section className="service">
          {etape < 4 ? <div className="chantier"><LoaderCircle size={26} className="tourne" /><p>{AGENTS[etape]} au travail sur « {d.nom} »</p></div> : (
            <>
              <div className="onglets" role="group" aria-label="Vue du service">
                {([['formulaire', 'Formulaire'], ['circuit', 'Circuit de validation'], ['backoffice', 'Back-office']] as const).map(([k, t]) => <button key={k} aria-pressed={vue === k} className={vue === k ? 'on' : ''} onClick={() => setVue(k)}>{t}</button>)}
              </div>
              {vue === 'formulaire' && <Formulaire key={d.id} d={d} voir={() => setVue('backoffice')} />}
              {vue === 'circuit' && <Circuit d={d} />}
              {vue === 'backoffice' && <BackOffice />}
            </>
          )}
        </section>
      </div>
    </>
  )
}

function Formulaire({ d, voir }: { d: Demarche; voir: () => void }) {
  const [ar, setAr] = useState(false)
  const [v, setV] = useState<Record<string, string>>({})
  const [signe, setSigne] = useState(false)
  const [essai, setEssai] = useState(false)
  const [recu, setRecu] = useState<DossierUsager | null>(null)
  const t = (fr: string, a: string) => (ar ? a : fr)

  if (recu)
    return (
      <div className="recu" dir={ar ? 'rtl' : 'ltr'} lang={ar ? 'ar' : 'fr'}>
        <Check size={34} />
        <h2>{t('Demande envoyée', 'تم إرسال الطلب')}</h2>
        <p>{t('Votre référence :', 'مرجع طلبكم:')} <b dir="ltr">{recu.ref}</b></p>
        <div className="boutons">
          <button className="btn principal" onClick={voir}>{t('La traiter dans le back-office', 'معالجة الطلب')}</button>
          <button className="btn" onClick={() => { setRecu(null); setV({}); setSigne(false); setEssai(false) }}>{t('Nouvelle demande', 'طلب جديد')}</button>
        </div>
      </div>
    )

  return (
    <form
      className="formulaire" dir={ar ? 'rtl' : 'ltr'} lang={ar ? 'ar' : 'fr'} noValidate
      onSubmit={(e) => {
        e.preventDefault()
        setEssai(true)
        if (d.champs.some((c) => !v[c.id]?.trim()) || !signe) return
        setRecu(deposer(d.id, v.nom, v.nature))
      }}
    >
      <header>
        <h2>{t(d.nom, d.ar)}</h2>
        <button type="button" className="btn petit" onClick={() => setAr(!ar)} lang={ar ? 'fr' : 'ar'}>{ar ? 'Français' : 'العربية'}</button>
      </header>
      <div className="champs">
        {d.champs.map((c) => {
          const manque = essai && !v[c.id]?.trim()
          const props = { id: `c-${c.id}`, value: v[c.id] ?? '', 'aria-invalid': manque, onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setV({ ...v, [c.id]: e.target.value }) }
          return (
            <div key={c.id}>
              <label htmlFor={props.id}>{t(c.fr, c.ar)}</label>
              {c.type === 'select'
                ? <select {...props}><option value="">{t('Choisir', 'اختر')}</option>{c.options!.map((o) => <option key={o.fr} value={o.fr}>{t(o.fr, o.ar)}</option>)}</select>
                : <input type={c.type} min={c.type === 'number' ? 0 : undefined} {...props} />}
              {manque && <small className="erreur">{t('Ce champ est obligatoire', 'هذا الحقل إلزامي')}</small>}
            </div>
          )
        })}
      </div>
      <Signature titre={t('Signez dans le cadre', 'وقّع داخل الإطار')} effacer={t('Effacer', 'مسح')} signe={signe} setSigne={setSigne} />
      {essai && !signe && <small className="erreur">{t('La signature est obligatoire', 'التوقيع إلزامي')}</small>}
      <div className="boutons">
        <button className="btn principal">{t('Envoyer la demande', 'إرسال الطلب')}</button>
        <button type="button" className="btn" onClick={() => setV({ numero: d.id === 'domaine' ? 'J559120' : '20418837', nom: 'Karim Ouazzani', nature: d.champs.find((c) => c.options)!.options![0].fr, montant: '450', date: '2026-12-14', mail: 'karim@exemple.test', adresse: 'Avenue Hassan II, numéro 12' })}>{t('Remplir un exemple', 'ملء مثال')}</button>
      </div>
    </form>
  )
}

function Signature({ titre, effacer, signe, setSigne }: { titre: string; effacer: string; signe: boolean; setSigne: (s: boolean) => void }) {
  const toile = useRef<HTMLCanvasElement>(null)
  const trace = useRef(false)
  const point = (e: React.PointerEvent) => {
    const c = toile.current!
    const r = c.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * c.width, ((e.clientY - r.top) / r.height) * c.height] as const
  }
  return (
    <div className="signature">
      <div><span>{titre}</span>{signe && <button type="button" className="lien" onClick={() => { const c = toile.current!; c.getContext('2d')!.clearRect(0, 0, c.width, c.height); setSigne(false) }}>{effacer}</button>}</div>
      <canvas
        ref={toile} width={1000} height={220} aria-label={titre}
        onPointerDown={(e) => { trace.current = true; e.currentTarget.setPointerCapture(e.pointerId); const x = toile.current!.getContext('2d')!; x.lineWidth = 5; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#1b39a8'; x.beginPath(); x.moveTo(...point(e)) }}
        onPointerMove={(e) => { if (!trace.current) return; const x = toile.current!.getContext('2d')!; x.lineTo(...point(e)); x.stroke(); if (!signe) setSigne(true) }}
        onPointerUp={() => (trace.current = false)}
      />
    </div>
  )
}

const Circuit = ({ d }: { d: Demarche }) => (
  <div className="circuit">
    <ol>{d.circuit.map((c) => <li key={c.acteur}><b>{c.acteur}</b><span>{c.action}</span></li>)}</ol>
    <div className="deux">
      <div><h3>Tables créées</h3><ul>{d.tables.map((t) => <li key={t}><code>{t}</code></li>)}</ul></div>
      <div><h3>Routes d’API</h3><ul>{d.routes.map((t) => <li key={t}><code>{t}</code></li>)}</ul></div>
    </div>
  </div>
)

function BackOffice() {
  const dossiers = useMagasin((s) => s.dossiers)
  return (
    <ul className="dossiers">
      {dossiers.map((x) => {
        const d = demarche(x.demarche)
        const fini = x.etape >= d.circuit.length
        return (
          <li key={x.ref}>
            <div className="qui-quoi"><b>{x.nom}</b><small>{x.ref}, {d.nom.toLowerCase()} ({x.nature.toLowerCase()}), {ilYA(x.t)}</small></div>
            <div className="progres" role="img" aria-label={`Étape ${Math.min(x.etape + 1, d.circuit.length)} sur ${d.circuit.length}`}>{d.circuit.map((_, i) => <i key={i} className={x.rejete && i === x.etape ? 'non' : i < x.etape ? 'on' : ''} />)}</div>
            {x.rejete ? <span className="statut ouvert">Rejeté</span> : fini ? <span className="statut bon"><Check size={14} />Terminé</span> : (
              <div className="boutons">
                <span className="tour">{d.circuit[x.etape].acteur} : {d.circuit[x.etape].action.toLowerCase()}</span>
                <button className="btn petit principal" onClick={() => avancer(x.ref)}>Valider</button>
                <button className="btn petit" onClick={() => rejeter(x.ref)}>Rejeter</button>
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
