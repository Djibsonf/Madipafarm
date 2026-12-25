import { useCallback, useEffect, useState } from 'react'
import { get, post, put, del, mediaUrl } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import DashModal, { Confirmation } from '../../../components/dash/DashModal'
import { Champ, Zone, Select, ChampImage } from '../../../components/dash/DashForm'
import { useFormulaire } from '../../../components/dash/useFormulaire'
import { STATUT_FORMATION, MODES_FORMATION, libelle, tonStatut, fmtDate, fmtMontant, valeurOuTiret } from '../../../components/dash/libelles'
import Pagination, { usePagination } from '../../../components/dash/Pagination'
import { normaliser } from '../../../utils/input'

const VIDE = {
  titre: '', description: '', objectifs: '', programme: '', imageCouverture: '',
  nombreJours: '', dateDebut: '', dateFin: '', lieu: '', modeFormation: 'PRESENTIEL',
  prix: '', placesMax: '', dateLimiteInscription: '', conditionsParticipation: '', statut: 'BROUILLON',
}

const ajouterJours = (debut, jours) => {
  if (!debut || !jours || Number(jours) < 1) return ''
  const d = new Date(`${debut}T00:00:00`)
  if (Number.isNaN(d.getTime())) return ''
  d.setDate(d.getDate() + Number(jours) - 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const joursEntre = (debut, fin) => {
  if (!debut || !fin) return ''
  const a = new Date(`${debut}T00:00:00`)
  const b = new Date(`${fin}T00:00:00`)
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return ''
  const n = Math.round((b - a) / 86400000) + 1
  return n > 0 ? String(n) : ''
}

export default function Formations() {
  const { montrer } = useToast()
  const { form, set, setForm, remplir, vider } = useFormulaire(VIDE)
  const [liste, setListe] = useState([])
  const [chargement, setChargement] = useState(true)
  const [modal, setModal] = useState(null)
  const [editionId, setEditionId] = useState(null)
  const [aSupprimer, setASupprimer] = useState(null)
  const [envoi, setEnvoi] = useState(false)

  const charger = useCallback(async () => {
    setChargement(true)
    try {
      setListe(await get('/formations', { params: { admin: true } }))
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setChargement(false)
    }
  }, [montrer])

  useEffect(() => { charger() }, [charger])

  const ouvrirCreation = () => { setEditionId(null); vider(); setModal('form') }
  const ouvrirEdition = (f) => {
    setEditionId(f.id)
    remplir({
      titre: f.titre || '', description: f.description || '', objectifs: f.objectifs || '',
      programme: f.programme || '', imageCouverture: f.imageCouverture || '',
      nombreJours: f.nombreJours ? String(f.nombreJours) : joursEntre(f.dateDebut, f.dateFin),
      dateDebut: f.dateDebut || '', dateFin: f.dateFin || '', lieu: f.lieu || '',
      modeFormation: f.modeFormation || 'PRESENTIEL',
      prix: f.prix == null ? '' : String(f.prix), placesMax: f.placesMax == null ? '' : String(f.placesMax),
      dateLimiteInscription: f.dateLimiteInscription || '', conditionsParticipation: f.conditionsParticipation || '',
      statut: f.statut || 'BROUILLON',
    })
    setModal('form')
  }

  /** Recalcule automatiquement la date de fin dès que début ou nombre de jours change. */
  const majDates = (champ, type = 'texte') => (e) => {
    const valeur = normaliser(e.target.value, type)
    const suivant = { ...form, [champ]: valeur }
    suivant.dateFin = ajouterJours(suivant.dateDebut, suivant.nombreJours)
    setForm(suivant)
  }

  const majMode = (e) => {
    const mode = e.target.value
    setForm((c) => ({ ...c, modeFormation: mode, lieu: mode === 'EN_LIGNE' ? '' : c.lieu }))
  }

  const enregistrer = async (e) => {
    e.preventDefault()
    if (!form.titre.trim()) { montrer('Le titre est obligatoire.', 'erreur'); return }
    if (form.placesMax === '' || Number(form.placesMax) < 1) { montrer('Le nombre de places doit être au moins 1.', 'erreur'); return }
    if (!form.dateDebut || !form.nombreJours) { montrer('La date de début et le nombre de jours sont obligatoires.', 'erreur'); return }
    if (form.modeFormation === 'PRESENTIEL' && !form.lieu.trim()) { montrer('Le lieu est obligatoire pour une formation en présentiel.', 'erreur'); return }
    const jours = Number(form.nombreJours)
    setEnvoi(true)
    const payload = {
      titre: form.titre.trim(),
      description: form.description.trim() || null,
      objectifs: form.objectifs.trim() || null,
      programme: form.programme.trim() || null,
      imageCouverture: form.imageCouverture.trim() || null,
      nombreJours: jours,
      duree: `${jours} ${jours > 1 ? 'jours' : 'jour'}`,
      dateDebut: form.dateDebut,
      dateFin: ajouterJours(form.dateDebut, jours),
      modeFormation: form.modeFormation,
      lieu: form.modeFormation === 'PRESENTIEL' ? form.lieu.trim() || null : null,
      prix: form.prix === '' ? null : Number(form.prix),
      placesMax: Number(form.placesMax),
      dateLimiteInscription: form.dateLimiteInscription || null,
      conditionsParticipation: form.conditionsParticipation.trim() || null,
      statut: form.statut,
    }
    try {
      if (editionId) { await put(`/formations/${editionId}`, payload); montrer('Formation modifiée.') }
      else { await post('/formations', payload); montrer('Formation créée.') }
      setModal(null)
      await charger()
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setEnvoi(false)
    }
  }

  const supprimer = async () => {
    if (!aSupprimer) return
    setEnvoi(true)
    try {
      await del(`/formations/${aSupprimer.id}`)
      montrer('Formation supprimée.')
      setASupprimer(null)
      await charger()
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setEnvoi(false)
    }
  }

  const { elements, ...pagination } = usePagination(liste)

  return (
    <div className="dash-page">
      <section className="dash-panel">
        <div className="dash-panel-header">
          <h2 className="dash-panel-title">Formations</h2>
          <button type="button" className="dash-btn" onClick={ouvrirCreation}>
            <i className="bi bi-plus-lg" aria-hidden="true" />Nouvelle formation
          </button>
        </div>
        {chargement ? <p className="dash-empty">Chargement…</p> : liste.length === 0 ? <p className="dash-empty">Aucune formation pour le moment.</p> : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead><tr><th>Formation</th><th>Mode</th><th>Dates</th><th>Lieu</th><th>Prix</th><th>Places</th><th>Statut</th><th className="text-end">Actions</th></tr></thead>
              <tbody>
                {elements.map((f) => (
                  <tr key={f.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {f.imageCouverture ? <img className="dash-thumb" src={mediaUrl(f.imageCouverture)} alt="" /> : <span className="dash-thumb dash-thumb-vide"><i className="bi bi-image" aria-hidden="true" /></span>}
                        <div className="fw">{f.titre}</div>
                      </div>
                    </td>
                    <td><span className="dash-badge tone-grey">{libelle(MODES_FORMATION, f.modeFormation || 'PRESENTIEL')}</span></td>
                    <td className="muted">{fmtDate(f.dateDebut)}{f.dateFin ? ` → ${fmtDate(f.dateFin)}` : ''}</td>
                    <td>{f.modeFormation === 'EN_LIGNE' ? 'En ligne' : valeurOuTiret(f.lieu)}</td>
                    <td>{fmtMontant(f.prix)}</td>
                    <td>{f.placesOccupees ?? 0} / {f.placesMax ?? 0}</td>
                    <td><span className={`dash-badge ${tonStatut(f.statut)}`}>{libelle(STATUT_FORMATION, f.statut)}</span></td>
                    <td>
                      <div className="dash-actions">
                        <button type="button" className="dash-btn-icone" title="Modifier" aria-label={`Modifier ${f.titre}`} onClick={() => ouvrirEdition(f)}><i className="bi bi-pencil-square" aria-hidden="true" /></button>
                        <button type="button" className="dash-btn-icone danger" title="Supprimer" aria-label={`Supprimer ${f.titre}`} onClick={() => setASupprimer(f)}><i className="bi bi-trash" aria-hidden="true" /></button>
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
        <DashModal title={editionId ? 'Modifier la formation' : 'Nouvelle formation'} onClose={() => !envoi && setModal(null)} large>
          <form className="dash-form" onSubmit={enregistrer}>
            <div className="dash-form-grid">
              <Champ label="Titre" name="titre" value={form.titre} onChange={set('titre')} requis span maxLength={180} />
              <Select label="Mode de formation" name="modeFormation" value={form.modeFormation} onChange={majMode} options={MODES_FORMATION} requis />
              {form.modeFormation === 'PRESENTIEL' && (
                <Champ label="Lieu" name="lieu" value={form.lieu} onChange={set('lieu')} requis placeholder="Ex : Madipafarm, Thiès" />
              )}
              <Champ label="Nombre de jours" name="nombreJours" value={form.nombreJours} onChange={majDates('nombreJours', 'entierPositif')} type="entierPositif" requis placeholder="Ex : 3" />
              <Champ label="Date de début" name="dateDebut" value={form.dateDebut} onChange={majDates('dateDebut')} type="date" requis />
              <Champ label="Date de fin (calculée)" name="dateFin" value={form.dateFin} onChange={set('dateFin')} type="date" disabled aide="Calculée automatiquement selon la date de début et le nombre de jours." />
              <Champ label="Prix (FCFA)" name="prix" value={form.prix} onChange={set('prix', 'decimal')} type="decimal" placeholder="Ex : 15000" />
              <Champ label="Nombre de places" name="placesMax" value={form.placesMax} onChange={set('placesMax', 'entierPositif')} type="entierPositif" requis placeholder="Ex : 20" />
              <Champ label="Date limite d’inscription" name="dateLimiteInscription" value={form.dateLimiteInscription} onChange={set('dateLimiteInscription')} type="date" />
              <Select label="Statut" name="statut" value={form.statut} onChange={set('statut')} options={STATUT_FORMATION} />
              <ChampImage label="Image de couverture" name="imageCouverture" value={form.imageCouverture} onChange={set('imageCouverture', 'url')} span />
              <Zone label="Description" name="description" value={form.description} onChange={set('description')} rows={3} />
              <Zone label="Objectifs" name="objectifs" value={form.objectifs} onChange={set('objectifs')} rows={2} />
              <Zone label="Programme" name="programme" value={form.programme} onChange={set('programme')} rows={3} />
              <Zone label="Conditions de participation" name="conditionsParticipation" value={form.conditionsParticipation} onChange={set('conditionsParticipation')} rows={2} />
            </div>
            <div className="dash-form-actions">
              <button type="button" className="dash-btn secondaire" onClick={() => setModal(null)} disabled={envoi}>Annuler</button>
              <button type="submit" className="dash-btn" disabled={envoi}>{envoi ? 'Enregistrement…' : (editionId ? 'Enregistrer' : 'Créer la formation')}</button>
            </div>
          </form>
        </DashModal>
      )}

      {aSupprimer && (
        <Confirmation
          titre="Supprimer la formation"
          message={`Voulez-vous vraiment supprimer « ${aSupprimer.titre} » ? Cette action est irréversible.`}
          onConfirm={supprimer}
          onCancel={() => setASupprimer(null)}
          enCours={envoi}
        />
      )}
    </div>
  )
}
