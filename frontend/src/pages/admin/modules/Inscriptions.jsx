import { useCallback, useEffect, useState } from 'react'
import { get, post, put, patch, del } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import DashModal, { Confirmation } from '../../../components/dash/DashModal'
import LienWhatsapp from '../../../components/dash/LienWhatsapp'
import { Champ, Zone, Select } from '../../../components/dash/DashForm'
import { useFormulaire } from '../../../components/dash/useFormulaire'
import { STATUT_INSCRIPTION, libelle, fmtDateHeure, fmtDate, fmtMontant, valeurOuTiret } from '../../../components/dash/libelles'
import Pagination, { usePagination } from '../../../components/dash/Pagination'
import { messageInscription } from '../../../utils/whatsapp'

const VIDE = { formationId: '', nom: '', prenom: '', telephone: '', email: '', localite: '', informations: '' }

export default function Inscriptions() {
  const { montrer } = useToast()
  const { form, set, remplir, vider } = useFormulaire(VIDE)
  const [liste, setListe] = useState([])
  const [formations, setFormations] = useState([])
  const [chargement, setChargement] = useState(true)
  const [filtre, setFiltre] = useState('')
  const [modal, setModal] = useState(null)
  const [editionId, setEditionId] = useState(null)
  const [cible, setCible] = useState(null)
  const [lien, setLien] = useState('')
  const [aSupprimer, setASupprimer] = useState(null)
  const [envoi, setEnvoi] = useState(false)

  const charger = useCallback(async () => {
    setChargement(true)
    try {
      const [ins, forms] = await Promise.all([
        get('/inscriptions'),
        get('/formations', { params: { admin: true } }),
      ])
      setListe(ins)
      setFormations(forms)
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setChargement(false)
    }
  }, [montrer])

  useEffect(() => { charger() }, [charger])

  const ouvrirDetail = (i) => {
    setCible(i)
    setLien('')
    get(`/inscriptions/${i.id}/lien-suivi`)
      .then((r) => setLien(r?.lien || ''))
      .catch(() => setLien(''))
  }

  const optionsFormations = formations.map((f) => ({ value: f.id, label: f.titre }))

  const ouvrirCreation = () => { setEditionId(null); vider(); setModal('form') }
  const ouvrirEdition = (i) => {
    setEditionId(i.id)
    remplir({
      formationId: i.formation?.id ? String(i.formation.id) : '',
      nom: i.nom || '', prenom: i.prenom || '', telephone: i.telephone || '', email: i.email || '',
      localite: i.localite || '', informations: i.informations || '',
    })
    setModal('form')
  }

  const enregistrer = async (e) => {
    e.preventDefault()
    if (!form.formationId) { montrer('La formation est obligatoire.', 'erreur'); return }
    if (!form.nom.trim() || !form.prenom.trim()) { montrer('Le nom et le prénom sont obligatoires.', 'erreur'); return }
    if (form.telephone.length < 9) { montrer('Le numéro de téléphone est invalide.', 'erreur'); return }
    setEnvoi(true)
    const payload = {
      formationId: Number(form.formationId),
      nom: form.nom.trim(),
      prenom: form.prenom.trim(),
      telephone: form.telephone,
      email: form.email.trim() || null,
      localite: form.localite.trim() || null,
      informations: form.informations.trim() || null,
    }
    try {
      if (editionId) { await put(`/inscriptions/${editionId}`, payload); montrer('Inscription modifiée.') }
      else { await post('/inscriptions/manuelle', { ...payload, mode: 'MANUELLE' }); montrer('Inscription ajoutée.') }
      setModal(null)
      await charger()
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setEnvoi(false)
    }
  }

  const changerStatut = async (i, statut) => {
    try {
      const maj = await patch(`/inscriptions/${i.id}/statut`, null, { params: { statut } })
      montrer('Statut mis à jour.')
      if (cible?.id === i.id) setCible(maj)
      await charger()
    } catch (err) {
      montrer(err.message, 'erreur')
    }
  }

  const supprimer = async () => {
    if (!aSupprimer) return
    setEnvoi(true)
    try {
      await del(`/inscriptions/${aSupprimer.id}`)
      montrer('Inscription supprimée.')
      setASupprimer(null)
      if (cible?.id === aSupprimer.id) setCible(null)
      await charger()
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setEnvoi(false)
    }
  }

  const filtres = liste.filter((i) => !filtre || i.statut === filtre)
  const { elements, ...pagination } = usePagination(filtres)

  const coordonnees = cible ? [
    'Participant', cible.nomComplet || [cible.prenom, cible.nom].filter(Boolean).join(' '),
    'Téléphone', cible.telephone,
    'E-mail', valeurOuTiret(cible.email),
    'Localité', valeurOuTiret(cible.localite),
    'Formation', valeurOuTiret(cible.formation?.titre),
    'Début', cible.formation?.dateDebut ? fmtDate(cible.formation.dateDebut) : '—',
    'Lieu', cible.formation?.lieu || valeurOuTiret(cible.formation?.modeFormation === 'EN_LIGNE' ? 'En ligne' : null),
    'Prix', cible.formation?.prix != null ? fmtMontant(cible.formation.prix) : 'Sur demande',
    'Inscrit le', fmtDateHeure(cible.createdAt),
    'Informations', valeurOuTiret(cible.informations),
  ] : []

  return (
    <div className="dash-page">
      <section className="dash-panel">
        <div className="dash-panel-header">
          <h2 className="dash-panel-title">Inscriptions</h2>
          <button type="button" className="dash-btn" onClick={ouvrirCreation}>
            <i className="bi bi-plus-lg" aria-hidden="true" />Nouvelle inscription
          </button>
        </div>
        <div className="dash-toolbar">
          <select className="dash-select" value={filtre} onChange={(e) => setFiltre(e.target.value)} aria-label="Filtrer par statut">
            <option value="">Tous les statuts</option>
            {STATUT_INSCRIPTION.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
        {chargement ? <p className="dash-empty">Chargement…</p> : filtres.length === 0 ? <p className="dash-empty">Aucune inscription.</p> : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead><tr><th>Référence</th><th>Participant</th><th>Formation</th><th>Téléphone</th><th>Date</th><th>Statut</th><th className="text-end">Actions</th></tr></thead>
              <tbody>
                {elements.map((i) => (
                  <tr key={i.id}>
                    <td className="fw">{i.reference}</td>
                    <td>{i.nomComplet || [i.prenom, i.nom].filter(Boolean).join(' ')}<div className="muted">{valeurOuTiret(i.email)}</div></td>
                    <td>{valeurOuTiret(i.formation?.titre)}</td>
                    <td>{i.telephone}</td>
                    <td className="muted">{fmtDateHeure(i.createdAt)}</td>
                    <td>
                      <select
                        className="dash-select"
                        style={{ minWidth: 140, minHeight: 34, padding: '4px 8px', fontSize: '.78rem' }}
                        value={i.statut}
                        aria-label={`Statut de ${i.reference}`}
                        onChange={(e) => changerStatut(i, e.target.value)}
                      >
                        {STATUT_INSCRIPTION.map((s) => <option key={s.value} value={s.value}>{libelle(STATUT_INSCRIPTION, s.value)}</option>)}
                      </select>
                    </td>
                    <td>
                      <div className="dash-actions">
                        <LienWhatsapp telephone={i.telephone} message={messageInscription(i)} libelle="" petit titre={`WhatsApp ${i.reference}`} />
                        <button type="button" className="dash-btn-icone" title="Détails" aria-label={`Détails de ${i.reference}`} onClick={() => ouvrirDetail(i)}><i className="bi bi-eye" aria-hidden="true" /></button>
                        <button type="button" className="dash-btn-icone" title="Modifier" aria-label={`Modifier ${i.reference}`} onClick={() => ouvrirEdition(i)}><i className="bi bi-pencil-square" aria-hidden="true" /></button>
                        <button type="button" className="dash-btn-icone danger" title="Supprimer" aria-label={`Supprimer ${i.reference}`} onClick={() => setASupprimer(i)}><i className="bi bi-trash" aria-hidden="true" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination {...pagination} />
      </section>

      {modal === 'form' && (
        <DashModal title={editionId ? 'Modifier l’inscription' : 'Nouvelle inscription'} onClose={() => !envoi && setModal(null)} large>
          <form className="dash-form" onSubmit={enregistrer}>
            <div className="dash-form-grid">
              <Select label="Formation" name="formationId" value={form.formationId} onChange={set('formationId')} options={optionsFormations} requis span placeholder="Choisir une formation…" />
              <Champ label="Nom" name="nom" value={form.nom} onChange={set('nom')} requis maxLength={150} />
              <Champ label="Prénom" name="prenom" value={form.prenom} onChange={set('prenom')} requis maxLength={150} />
              <Champ label="Téléphone" name="telephone" value={form.telephone} onChange={set('telephone', 'tel')} type="tel" requis icone="bi-telephone" maxLength={15} placeholder="Ex : 771234567" />
              <Champ label="E-mail" name="email" value={form.email} onChange={set('email', 'email')} type="email" icone="bi-envelope" />
              <Champ label="Localité" name="localite" value={form.localite} onChange={set('localite')} maxLength={120} />
              <Zone label="Informations complémentaires" name="informations" value={form.informations} onChange={set('informations')} rows={2} />
            </div>
            <div className="dash-form-actions">
              <button type="button" className="dash-btn secondaire" onClick={() => setModal(null)} disabled={envoi}>Annuler</button>
              <button type="submit" className="dash-btn" disabled={envoi}>{envoi ? 'Enregistrement…' : (editionId ? 'Enregistrer' : 'Ajouter l’inscription')}</button>
            </div>
          </form>
        </DashModal>
      )}

      {cible && (
        <DashModal title={`Inscription ${cible.reference}`} onClose={() => setCible(null)} large>
          <div className="dash-detail">
            {Array.from({ length: Math.ceil(coordonnees.length / 2) }, (_, index) => {
              const label = coordonnees[index * 2]
              const valeur = coordonnees[index * 2 + 1]
              return (
                <div className="dash-detail-item" key={label}>
                  <span className="dash-detail-label">{label}</span>
                  <span className="dash-detail-valeur">{valeur}</span>
                </div>
              )
            })}
            <div className="dash-detail-item">
              <span className="dash-detail-label">Statut</span>
              <span className="dash-detail-valeur">
                <select
                  className="dash-select"
                  style={{ minWidth: 170, minHeight: 36, padding: '4px 8px', fontSize: '.8rem' }}
                  value={cible.statut}
                  aria-label="Statut de l’inscription"
                  onChange={(e) => changerStatut(cible, e.target.value)}
                >
                  {STATUT_INSCRIPTION.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </span>
            </div>
          </div>

          <div className="dash-form-actions">
            {cible.statut !== 'CONFIRMEE' && (
              <button type="button" className="dash-btn" onClick={() => changerStatut(cible, 'CONFIRMEE')}>
                <i className="bi bi-check-lg" aria-hidden="true" /> Confirmer
              </button>
            )}
            {cible.statut !== 'REFUSEE' && (
              <button type="button" className="dash-btn secondaire" onClick={() => changerStatut(cible, 'REFUSEE')}>
                <i className="bi bi-x-lg" aria-hidden="true" /> Refuser
              </button>
            )}
            <LienWhatsapp telephone={cible.telephone} message={messageInscription(cible)} />
            {lien && <a className="dash-btn secondaire" href={lien} target="_blank" rel="noreferrer"><i className="bi bi-box-arrow-up-right" aria-hidden="true" /> Lien de suivi</a>}
            <button type="button" className="dash-btn secondaire" onClick={() => setCible(null)}>Fermer</button>
          </div>
        </DashModal>
      )}

      {aSupprimer && (
        <Confirmation
          titre="Supprimer l’inscription"
          message={`Voulez-vous vraiment supprimer l’inscription ${aSupprimer.reference} de ${aSupprimer.nomComplet || aSupprimer.nom} ?`}
          onConfirm={supprimer}
          onCancel={() => setASupprimer(null)}
          enCours={envoi}
        />
      )}
    </div>
  )
}
