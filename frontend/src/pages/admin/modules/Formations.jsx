import { useCallback, useEffect, useState } from 'react'
import { get, post, put, del, mediaUrl } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import DashModal, { Confirmation } from '../../../components/dash/DashModal'
import { Champ, Zone, Select, ChampImage } from '../../../components/dash/DashForm'
import { useFormulaire } from '../../../components/dash/useFormulaire'
import { STATUT_FORMATION, libelle, tonStatut, fmtDate, fmtMontant, valeurOuTiret } from '../../../components/dash/libelles'

const VIDE = {
  titre: '', description: '', objectifs: '', programme: '', imageCouverture: '', duree: '',
  dateDebut: '', dateFin: '', lieu: '', prix: '', placesMax: '', dateLimiteInscription: '',
  conditionsParticipation: '', statut: 'BROUILLON',
}

export default function Formations() {
  const { montrer } = useToast()
  const { form, set, remplir, vider } = useFormulaire(VIDE)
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
      programme: f.programme || '', imageCouverture: f.imageCouverture || '', duree: f.duree || '',
      dateDebut: f.dateDebut || '', dateFin: f.dateFin || '', lieu: f.lieu || '',
      prix: f.prix == null ? '' : String(f.prix), placesMax: f.placesMax == null ? '' : String(f.placesMax),
      dateLimiteInscription: f.dateLimiteInscription || '', conditionsParticipation: f.conditionsParticipation || '',
      statut: f.statut || 'BROUILLON',
    })
    setModal('form')
  }

  const enregistrer = async (e) => {
    e.preventDefault()
    if (!form.titre.trim()) { montrer('Le titre est obligatoire.', 'erreur'); return }
    if (form.placesMax === '' || Number(form.placesMax) < 1) { montrer('Le nombre de places doit être au moins 1.', 'erreur'); return }
    setEnvoi(true)
    const payload = {
      titre: form.titre.trim(),
      description: form.description.trim() || null,
      objectifs: form.objectifs.trim() || null,
      programme: form.programme.trim() || null,
      imageCouverture: form.imageCouverture.trim() || null,
      duree: form.duree.trim() || null,
      dateDebut: form.dateDebut || null,
      dateFin: form.dateFin || null,
      lieu: form.lieu.trim() || null,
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
              <thead><tr><th>Formation</th><th>Dates</th><th>Lieu</th><th>Prix</th><th>Places</th><th>Statut</th><th className="text-end">Actions</th></tr></thead>
              <tbody>
                {liste.map((f) => (
                  <tr key={f.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {f.imageCouverture ? <img className="dash-thumb" src={mediaUrl(f.imageCouverture)} alt="" /> : <span className="dash-thumb dash-thumb-vide"><i className="bi bi-image" aria-hidden="true" /></span>}
                        <div className="fw">{f.titre}</div>
                      </div>
                    </td>
                    <td className="muted">{fmtDate(f.dateDebut)}{f.dateFin ? ` → ${fmtDate(f.dateFin)}` : ''}</td>
                    <td>{valeurOuTiret(f.lieu)}</td>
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
      </section>

      {modal === 'form' && (
        <DashModal title={editionId ? 'Modifier la formation' : 'Nouvelle formation'} onClose={() => !envoi && setModal(null)} large>
          <form className="dash-form" onSubmit={enregistrer}>
            <div className="dash-form-grid">
              <Champ label="Titre" name="titre" value={form.titre} onChange={set('titre')} requis span maxLength={180} />
              <Champ label="Durée" name="duree" value={form.duree} onChange={set('duree')} placeholder="Ex : 3 jours" />
              <Champ label="Lieu" name="lieu" value={form.lieu} onChange={set('lieu')} placeholder="Ex : Thiès" />
              <Champ label="Date de début" name="dateDebut" value={form.dateDebut} onChange={set('dateDebut')} type="date" />
              <Champ label="Date de fin" name="dateFin" value={form.dateFin} onChange={set('dateFin')} type="date" />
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
