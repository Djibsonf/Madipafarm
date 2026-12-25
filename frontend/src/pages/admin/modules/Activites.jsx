import { useCallback, useEffect, useState } from 'react'
import { get, post, put, del, mediaUrl } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import DashModal, { Confirmation } from '../../../components/dash/DashModal'
import { Champ, Zone, Select, ChampImage } from '../../../components/dash/DashForm'
import { useFormulaire } from '../../../components/dash/useFormulaire'
import { ETAT_PUBLICATION, libelle, tonStatut } from '../../../components/dash/libelles'
import Pagination, { usePagination } from '../../../components/dash/Pagination'

const VIDE = {
  titre: '', description: '', imageUrl: '', statut: 'PUBLIE', ordreAffichage: '0',
}

export default function Activites() {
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
      setListe(await get('/activites', { params: { admin: true } }))
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setChargement(false)
    }
  }, [montrer])

  useEffect(() => { charger() }, [charger])

  const ouvrirCreation = () => { setEditionId(null); vider(); setModal('form') }
  const ouvrirEdition = (a) => {
    setEditionId(a.id)
    remplir({
      titre: a.titre || '',
      description: a.description || a.descriptionDetaillee || a.descriptionCourte || '',
      imageUrl: a.imageUrl || '',
      statut: a.statut || 'PUBLIE',
      ordreAffichage: String(a.ordreAffichage ?? 0),
    })
    setModal('form')
  }

  const enregistrer = async (e) => {
    e.preventDefault()
    if (!form.titre.trim()) { montrer('Le titre est obligatoire.', 'erreur'); return }
    setEnvoi(true)
    const payload = {
      titre: form.titre.trim(),
      description: form.description.trim() || null,
      imageUrl: form.imageUrl.trim() || null,
      statut: form.statut,
      ordreAffichage: form.ordreAffichage === '' ? 0 : Number(form.ordreAffichage),
    }
    try {
      if (editionId) { await put(`/activites/${editionId}`, payload); montrer('Activité modifiée.') }
      else { await post('/activites', payload); montrer('Activité créée.') }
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
      await del(`/activites/${aSupprimer.id}`)
      montrer('Activité supprimée.')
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
          <h2 className="dash-panel-title">Activités</h2>
          <button type="button" className="dash-btn" onClick={ouvrirCreation}>
            <i className="bi bi-plus-lg" aria-hidden="true" />Nouvelle activité
          </button>
        </div>
        {chargement ? <p className="dash-empty">Chargement…</p> : liste.length === 0 ? <p className="dash-empty">Aucune activité pour le moment.</p> : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead><tr><th>Activité</th><th>Ordre</th><th>Statut</th><th className="text-end">Actions</th></tr></thead>
              <tbody>
                {elements.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {a.imageUrl ? <img className="dash-thumb" src={mediaUrl(a.imageUrl)} alt="" /> : <span className="dash-thumb dash-thumb-vide"><i className="bi bi-image" aria-hidden="true" /></span>}
                        <div className="fw">{a.titre}</div>
                      </div>
                    </td>
                    <td>{a.ordreAffichage ?? 0}</td>
                    <td><span className={`dash-badge ${tonStatut(a.statut)}`}>{libelle(ETAT_PUBLICATION, a.statut)}</span></td>
                    <td>
                      <div className="dash-actions">
                        <button type="button" className="dash-btn-icone" title="Modifier" aria-label={`Modifier ${a.titre}`} onClick={() => ouvrirEdition(a)}><i className="bi bi-pencil-square" aria-hidden="true" /></button>
                        <button type="button" className="dash-btn-icone danger" title="Supprimer" aria-label={`Supprimer ${a.titre}`} onClick={() => setASupprimer(a)}><i className="bi bi-trash" aria-hidden="true" /></button>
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
        <DashModal title={editionId ? 'Modifier l’activité' : 'Nouvelle activité'} onClose={() => !envoi && setModal(null)} large>
          <form className="dash-form" onSubmit={enregistrer}>
            <div className="dash-form-grid">
              <Champ label="Titre" name="titre" value={form.titre} onChange={set('titre')} requis maxLength={150} />
              <Zone label="Description" name="description" value={form.description} onChange={set('description')} rows={4} />
              <ChampImage label="Image" name="imageUrl" value={form.imageUrl} onChange={set('imageUrl', 'url')} />
              <Champ label="Ordre d’affichage" name="ordreAffichage" value={form.ordreAffichage} onChange={set('ordreAffichage', 'entierPositif')} type="entierPositif" />
              <Select label="Statut" name="statut" value={form.statut} onChange={set('statut')} options={ETAT_PUBLICATION} />
            </div>
            <div className="dash-form-actions">
              <button type="button" className="dash-btn secondaire" onClick={() => setModal(null)} disabled={envoi}>Annuler</button>
              <button type="submit" className="dash-btn" disabled={envoi}>{envoi ? 'Enregistrement…' : (editionId ? 'Enregistrer' : 'Créer l’activité')}</button>
            </div>
          </form>
        </DashModal>
      )}

      {aSupprimer && (
        <Confirmation
          titre="Supprimer l’activité"
          message={`Voulez-vous vraiment supprimer « ${aSupprimer.titre} » ? Cette action est irréversible.`}
          onConfirm={supprimer}
          onCancel={() => setASupprimer(null)}
          enCours={envoi}
        />
      )}
    </div>
  )
}
