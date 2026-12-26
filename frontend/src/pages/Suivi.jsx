import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import Layout, { PageHead } from '../components/Layout'
import { get, post } from '../services/api'
import { WA, formatDate } from '../data'
import { chiffres } from '../utils/input'
import {
  FaArrowRight, FaCircleCheck, FaClipboardList, FaMagnifyingGlass as FaSearch, FaShieldHalved, FaWhatsapp, FaCircleXmark as FaXmarkCircle,
} from 'react-icons/fa6'

const LIBELLES = {
  NOUVELLE: 'En attente d’examen',
  EN_ATTENTE: 'En attente d’examen',
  CONFIRMEE: 'Confirmée',
  LIVREE_RETIREE: 'Livrée ou retirée',
  TERMINEE: 'Terminée',
  ANNULEE: 'Annulée',
  REFUSEE: 'Refusée',
}

const ETAPES = {
  COMMANDE: ['NOUVELLE', 'CONFIRMEE', 'LIVREE_RETIREE'],
  INSCRIPTION: ['EN_ATTENTE', 'CONFIRMEE', 'TERMINEE'],
}

const formatMontant = (v) => (v == null ? '—' : `${Number(v).toLocaleString('fr-FR')} FCFA`)

export default function Suivi() {
  const { type, reference } = useParams()
  const [params] = useSearchParams()
  const jeton = params.get('jeton') || ''
  const [form, setForm] = useState({ reference: reference || '', telephone: '' })
  const [demande, setDemande] = useState(null)
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(false)

  useEffect(() => {
    if (!type || !reference || !jeton) return
    let actif = true
    setChargement(true)
    setErreur('')
    get(`/public/suivi/${type}/${encodeURIComponent(reference)}?jeton=${encodeURIComponent(jeton)}`)
      .then((d) => { if (actif) setDemande(d) })
      .catch((e) => { if (actif) setErreur(e.message || 'Lien de suivi invalide.') })
      .finally(() => { if (actif) setChargement(false) })
    return () => { actif = false }
  }, [type, reference, jeton])

  const rechercher = async (e) => {
    e.preventDefault()
    setChargement(true)
    setErreur('')
    setDemande(null)
    try {
      setDemande(await post('/public/suivi', {
        reference: form.reference.trim(), telephone: chiffres(form.telephone),
      }))
    } catch (err) {
      setErreur('Aucune demande ne correspond à cette référence et ce numéro de téléphone.')
    } finally { setChargement(false) }
  }

  const etapes = ETAPES[demande?.type] || []
  const rejetee = demande && ['ANNULEE', 'REFUSEE'].includes(demande.statut)
  const messageWA = demande
    ? `Bonjour Madipafarm, je souhaite des précisions sur ma demande ${demande.reference} (${LIBELLES[demande.statut] || demande.statut}).`
    : 'Bonjour Madipafarm, je souhaite suivre ma commande ou mon inscription.'

  return (
    <Layout title="Suivre ma demande">
      <PageHead titre="Suivre votre commande ou inscription">
        Consultez l’avancement de votre demande sans créer de compte, à partir de votre référence ou du lien sécurisé reçu par e-mail.
      </PageHead>
      <section className="wrap split suivi-page">
        <div className="panier-card suivi-form-card">
          <div className="panier-card-head"><span className="panier-titre"><FaSearch /> Rechercher par référence</span></div>
          <form onSubmit={rechercher} className="commande-card suivi-form">
            <label>Référence unique<input name="reference" value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} placeholder="MF-… ou INS-…" required /></label>
            <label>Numéro de téléphone utilisé<input name="telephone" type="tel" inputMode="numeric" maxLength={15} value={form.telephone} onChange={(e) => setForm({ ...form, telephone: chiffres(e.target.value) })} placeholder="77 000 00 00" required /></label>
            <button type="submit" className="btn jaune commande-submit" disabled={chargement}>{chargement ? 'Recherche…' : 'Suivre ma demande'} <FaArrowRight /></button>
            <p className="commande-reassurance"><FaShieldHalved /> Le numéro de téléphone sert à vérifier votre identité. Aucun paiement en ligne.</p>
          </form>
        </div>

        <div className="commande-card suivi-resultat">
          <div className="commande-card-head"><span><FaClipboardList /> État de la demande</span></div>
          {erreur && <p className="reservation-alerte" role="alert"><b>{erreur}</b></p>}
          {chargement ? <p className="suivi-vide">Chargement…</p> : !demande ? (
            <p className="suivi-vide">Saisissez votre référence et votre téléphone, ou ouvrez le lien sécurisé transmis par Madipafarm.</p>
          ) : (
            <div className="suivi-corps">
              <div className="suivi-entete">
                <span className="ref-badge">{demande.reference}</span>
                <span className={`suivi-statut ${rejetee ? 'rejetee' : demande.statut === 'CONFIRMEE' ? 'confirmee' : ''}`}>
                  {rejetee ? <FaXmarkCircle /> : <FaCircleCheck />} {LIBELLES[demande.statut] || demande.statut}
                </span>
              </div>
              <h3>{demande.type === 'COMMANDE' ? 'Commande de produits' : `Inscription — ${demande.formation}`}</h3>
              <p className="suivi-beneficiaire">Demande de <b>{demande.beneficiaire}</b> · enregistrée le {formatDate(String(demande.date || '').slice(0, 10))}</p>
              <ol className="suivi-etapes">
                {etapes.map((etape) => (
                  <li key={etape} className={etapes.indexOf(etape) <= etapes.indexOf(demande.statut) ? 'fait' : ''}>
                    {LIBELLES[etape]}
                  </li>
                ))}
              </ol>
              {demande.type === 'COMMANDE' && (
                <div className="suivi-lignes">
                  {(demande.lignes || []).map((l) => (
                    <div key={l.produit}><span>{l.quantite} × {l.produit}</span><b>{formatMontant(l.sousTotal)}</b></div>
                  ))}
                  <div className="suivi-total"><span>Total estimé</span><b>{formatMontant(demande.totalEstime)}</b></div>
                </div>
              )}
              <p className="suivi-modalites"><FaShieldHalved /> {demande.modalites}</p>
              <div className="confirmation-actions">
                <a className="btn jaune" href={WA(messageWA)} target="_blank" rel="noreferrer"><FaWhatsapp /> Contacter Madipafarm</a>
                <Link className="btn contour" to="/">Retour à l’accueil</Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </Layout>
  )
}
