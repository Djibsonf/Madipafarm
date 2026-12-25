import { useCallback, useEffect, useState } from 'react'
import { get, post, put, patch, del } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import DashModal, { Confirmation } from '../../../components/dash/DashModal'
import { Champ, Zone, Select } from '../../../components/dash/DashForm'
import { useFormulaire } from '../../../components/dash/useFormulaire'
import { STATUT_INSCRIPTION, libelle, tonStatut, fmtDateHeure, valeurOuTiret } from '../../../components/dash/libelles'
import Pagination, { usePagination } from '../../../components/dash/Pagination'

const VIDE = { formationId: '', nom: '', telephone: '', email: '', localite: '', informations: '' }

export default function Inscriptions() {
  const { montrer } = useToast()
  const { form, set, remplir, vider } = useFormulaire(VIDE)
  const [liste, setListe] = useState([])
  const [formations, setFormations] = useState([])
  const [chargement, setChargement] = useState(true)
  const [filtre, setFiltre] = useState('')
  const [modal, setModal] = useState(null)
  const [editionId, setEditionId] = useState(null)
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

  const optionsFormations = formations.map((f) => ({ value: f.id, label: f.titre }))

  const ouvrirCreation = () => { setEditionId(null); vider(); setModal('form') }
  const ouvrirEdition = (i) => {
    setEditionId(i.id)
    remplir({
      formationId: i.formation?.id ? String(i.formation.id) : '',
      nom: i.nom || '', telephone: i.telephone || '', email: i.email || '',
      localite: i.localite || '', informations: i.informations || '',
    })
    setModal('form')
  }

  const enregistrer = async (e) => {
    e.preventDefault()
    if (!form.formationId) { montrer('La formation est obligatoire.', 'erreur'); return }
    if (!form.nom.trim()) { montrer('Le nom est obligatoire.', 'erreur'); return }
    if (form.telephone.length < 9) { montrer('Le numéro de téléphone est invalide.', 'erreur'); return }
    setEnvoi(true)
    const payload = {
      formationId: Number(form.formationId),
      nom: form.nom.trim(),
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
      await patch(`/inscriptions/${i.id}/statut`, null, { params: { statut } })
      montrer('Statut mis à jour.')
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
      await charger()
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setEnvoi(false)
    }
  }

  const filtres = liste.filter((i) => !filtre || i.statut === filtre)
  const { elements, ...pagination } = usePagination(filtres)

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
                    <td>{i.nom}<div className="muted">{valeurOuTiret(i.email)}</div></td>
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
                        {STATUT_INSCRIPTION.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                      </select>
                    </td>
                    <td>
                      <div className="dash-actions">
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
              <Champ label="Nom du participant" name="nom" value={form.nom} onChange={set('nom')} requis maxLength={150} />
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

      {aSupprimer && (
        <Confirmation
          titre="Supprimer l’inscription"
          message={`Voulez-vous vraiment supprimer l’inscription ${aSupprimer.reference} de ${aSupprimer.nom} ?`}
          onConfirm={supprimer}
          onCancel={() => setASupprimer(null)}
          enCours={envoi}
        />
      )}
    </div>
  )
}
