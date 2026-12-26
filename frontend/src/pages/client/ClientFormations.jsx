import { useCallback, useEffect, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { get, post, mediaUrl } from '../../services/api'
import { useToast } from '../../components/Toast'
import DashModal from '../../components/dash/DashModal'
import Pagination, { usePagination } from '../../components/dash/Pagination'
import { STATUT_INSCRIPTION, libelle, tonStatut, fmtDate, fmtDateHeure } from '../../components/dash/libelles'
import { formatDate } from '../../data'
import { chiffres } from '../../utils/input'
import ImageAgrandie from '../../components/Agrandir'
import { FaArrowLeft, FaCircleCheck } from 'react-icons/fa6'

const enListe = (v) => (Array.isArray(v) ? v : String(v || '').split(/\r?\n|;/).map((s) => s.trim()).filter(Boolean))

const aujourdHui = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export default function ClientFormations() {
  const { user } = useOutletContext() || {}
  const { montrer } = useToast()

  const [inscriptions, setInscriptions] = useState([])
  const [formations, setFormations] = useState([])
  const [chargement, setChargement] = useState(true)
  const [modal, setModal] = useState(false)
  const [formationChoisie, setFormationChoisie] = useState(null)
  const [envoi, setEnvoi] = useState(false)
  const [confirmation, setConfirmation] = useState(null)
  const [form, setForm] = useState({ nom: '', prenom: '', telephone: '', email: '', localite: '', informations: '' })

  const charger = useCallback(async () => {
    setChargement(true)
    try {
      const [compte, liste] = await Promise.all([
        get('/compte/tableau-de-bord').catch(() => null),
        get('/formations').catch(() => []),
      ])
      setInscriptions(compte?.inscriptions || [])
      setFormations(Array.isArray(liste) ? liste : [])
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setChargement(false)
    }
  }, [montrer])

  useEffect(() => { charger() }, [charger])

  useEffect(() => {
    if (!user) return
    setForm((courant) => ({
      ...courant,
      nom: courant.nom || user.nom || '',
      prenom: courant.prenom || user.prenom || '',
      telephone: courant.telephone || user.telephone || '',
      email: courant.email || user.email || '',
    }))
  }, [user])

  const maj = (e) => {
    const { name, value } = e.target
    setForm({ ...form, [name]: name === 'telephone' ? chiffres(value).slice(0, 15) : value })
  }

  const ouvrir = () => {
    setFormationChoisie(null)
    setModal(true)
  }

  const fermer = () => { if (!envoi) { setModal(false); setFormationChoisie(null) } }

  const dateExpiree = (f) => !!f?.dateLimiteInscription && f.dateLimiteInscription < aujourdHui()

  const valider = async (e) => {
    e.preventDefault()
    if (!formationChoisie) return
    if (dateExpiree(formationChoisie)) {
      montrer('La date limite d’inscription est dépassée.', 'erreur')
      return
    }
    setEnvoi(true)
    try {
      const rep = await post('/inscriptions', { ...form, formationId: formationChoisie.id })
      const ref = rep?.reference || ''
      setConfirmation({ reference: ref, lienSuivi: rep?.lienSuivi })
      montrer(ref ? `Inscription enregistrée. Référence : ${ref}` : 'Inscription enregistrée.')
      setForm((courant) => ({ ...courant, localite: '', informations: '' }))
      setModal(false)
      setFormationChoisie(null)
      await charger()
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setEnvoi(false)
    }
  }

  const { elements, ...pagination } = usePagination(inscriptions)

  return (
    <div className="dash-page">
      {confirmation && (
        <div className="compte-confirmation">
          <FaCircleCheck />
          <span>Inscription enregistrée. Votre référence est <b>{confirmation.reference}</b>.</span>
          {confirmation.lienSuivi && <Link className="dash-link" to={confirmation.lienSuivi}>Suivre mon inscription</Link>}
        </div>
      )}
      <section className="dash-panel">
        <div className="dash-panel-header">
          <h2 className="dash-panel-title">Historique de mes formations</h2>
          <button type="button" className="dash-btn" onClick={ouvrir}>
            <i className="bi bi-plus-lg" aria-hidden="true" /> S’inscrire à une formation
          </button>
        </div>
        {chargement ? (
          <p className="dash-empty">Chargement…</p>
        ) : inscriptions.length === 0 ? (
          <div className="compte-vide">
            <p className="dash-empty">Vous n’avez encore aucune inscription à une formation.</p>
            <button type="button" className="dash-btn petit" onClick={ouvrir}>Voir les formations</button>
          </div>
        ) : (
          <>
            <div className="dash-table-wrap">
              <table className="dash-table">
                <thead><tr><th>Référence</th><th>Formation</th><th>Début</th><th>Lieu</th><th>Inscrit le</th><th>Statut</th></tr></thead>
                <tbody>
                  {elements.map((i) => (
                    <tr key={i.id}>
                      <td className="fw">{i.reference}</td>
                      <td>{i.formation?.titre || '—'}</td>
                      <td className="muted">{fmtDate(i.formation?.dateDebut)}</td>
                      <td className="muted">{i.formation?.lieu || '—'}</td>
                      <td className="muted">{fmtDateHeure(i.createdAt)}</td>
                      <td><span className={`dash-badge ${tonStatut(i.statut)}`}>{libelle(STATUT_INSCRIPTION, i.statut)}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination {...pagination} />
          </>
        )}
      </section>

      {modal && (
        <DashModal
          title={formationChoisie ? `Inscription : ${formationChoisie.titre}` : 'Formations disponibles'}
          onClose={fermer}
          large
        >
          {formationChoisie ? (
            <form onSubmit={valider}>
              <div className="compte-formation-resume">
                <b>{formationChoisie.titre}</b>
                <span>
                  {formationChoisie.dateDebut && formationChoisie.dateFin
                    ? `${formatDate(formationChoisie.dateDebut)} → ${formatDate(formationChoisie.dateFin)}`
                    : 'Dates à confirmer'}
                  {formationChoisie.lieu ? ` · ${formationChoisie.lieu}` : ''}
                  {formationChoisie.dateLimiteInscription ? ` · Limite : ${formatDate(formationChoisie.dateLimiteInscription)}` : ''}
                </span>
                <span>{formationChoisie.placesRestantes} place(s) restante(s) · {formationChoisie.prix != null ? `${formationChoisie.prix} FCFA` : 'Gratuit / sur demande'}</span>
                {enListe(formationChoisie.objectifs).length > 0 && (
                  <ul className="compte-formation-objectifs">
                    {enListe(formationChoisie.objectifs).map((o) => <li key={o}>{o}</li>)}
                  </ul>
                )}
              </div>
              <div className="dash-form compte-form">
                <div className="dash-field">
                  <label className="dash-label" htmlFor="formation-nom">Nom *</label>
                  <input id="formation-nom" name="nom" className="dash-control" value={form.nom} onChange={maj} required maxLength={150} />
                </div>
                <div className="dash-field">
                  <label className="dash-label" htmlFor="formation-prenom">Prénom *</label>
                  <input id="formation-prenom" name="prenom" className="dash-control" value={form.prenom} onChange={maj} required maxLength={150} />
                </div>
                <div className="dash-field">
                  <label className="dash-label" htmlFor="formation-tel">Téléphone *</label>
                  <input id="formation-tel" name="telephone" type="tel" inputMode="numeric" className="dash-control" pattern="[0-9]{9,15}" value={form.telephone} onChange={maj} required placeholder="77 000 00 00" />
                </div>
                <div className="dash-field">
                  <label className="dash-label" htmlFor="formation-email">Adresse e-mail (facultatif)</label>
                  <input id="formation-email" name="email" type="email" className="dash-control" value={form.email} onChange={maj} />
                </div>
                <div className="dash-field">
                  <label className="dash-label" htmlFor="formation-localite">Localité *</label>
                  <input id="formation-localite" name="localite" className="dash-control" value={form.localite} onChange={maj} required placeholder="Thiès, quartier…" />
                </div>
                <div className="dash-field">
                  <label className="dash-label" htmlFor="formation-infos">Informations complémentaires (facultatif)</label>
                  <textarea id="formation-infos" name="informations" className="dash-control" rows="2" value={form.informations} onChange={maj} />
                </div>
                <div className="dash-form-actions">
                  <button type="button" className="dash-btn secondaire" onClick={() => setFormationChoisie(null)} disabled={envoi}>
                    <FaArrowLeft /> Retour
                  </button>
                  <button type="submit" className="dash-btn" disabled={envoi || dateExpiree(formationChoisie)}>
                    {envoi ? 'Envoi en cours…' : 'Confirmer l’inscription'}
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <>
              {chargement ? (
                <p className="dash-empty">Chargement…</p>
              ) : formations.length === 0 ? (
                <p className="dash-empty">Aucune formation publiée pour le moment.</p>
              ) : (
                <div className="compte-produits compte-formations-grille">
                  {formations.map((f) => {
                    const expiree = dateExpiree(f)
                    return (
                      <article className="compte-formation-carte" key={f.id}>
                        <div className="compte-produit-photo">
                          {f.imageCouverture
                            ? <ImageAgrandie src={mediaUrl(f.imageCouverture)} alt={f.titre} onError={(e) => { e.currentTarget.style.display = 'none' }} />
                            : <i className="bi bi-mortarboard" aria-hidden="true" />}
                        </div>
                        <div className="compte-produit-corps">
                          <h3>{f.titre}</h3>
                          {f.description && <p className="compte-formation-desc">{f.description}</p>}
                          <span className="compte-formation-meta">
                            {f.dateDebut && f.dateFin
                              ? `${formatDate(f.dateDebut)} → ${formatDate(f.dateFin)}`
                              : 'Dates à confirmer'}
                            {f.lieu ? ` · ${f.lieu}` : ''} · {f.placesRestantes} place(s)
                            {f.dateLimiteInscription ? ` · Limite : ${formatDate(f.dateLimiteInscription)}` : ''}
                          </span>
                          <div className="compte-produit-pied">
                            <b>{f.prix != null ? `${f.prix} FCFA` : 'Sur demande'}</b>
                            {expiree
                              ? <span className="dash-badge tone-red">Inscriptions closes</span>
                              : <span className="dash-badge">{f.placesRestantes} place(s)</span>}
                          </div>
                          {(enListe(f.objectifs).length > 0 || enListe(f.programme).length > 0 || f.conditionsParticipation) && (
                            <details className="compte-formation-details">
                              <summary>Objectifs et programme</summary>
                              {enListe(f.objectifs).length > 0 && (
                                <ul>{enListe(f.objectifs).map((o) => <li key={o}>{o}</li>)}</ul>
                              )}
                              {enListe(f.programme).length > 0 && <p>Programme : {enListe(f.programme).join(' · ')}</p>}
                              {f.conditionsParticipation && <p>Conditions : {f.conditionsParticipation}</p>}
                            </details>
                          )}
                          <button
                            type="button"
                            className="dash-btn petit"
                            disabled={expiree}
                            onClick={() => setFormationChoisie(f)}
                          >
                            <i className="bi bi-person-plus" aria-hidden="true" /> S’inscrire
                          </button>
                        </div>
                      </article>
                    )
                  })}
                </div>
              )}
            </>
          )}
        </DashModal>
      )}
    </div>
  )
}
