import { useCallback, useEffect, useState } from 'react'
import { api, get, put, patch, del, mediaUrl } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import DashModal, { Confirmation } from '../../../components/dash/DashModal'
import { Champ, Zone, Select } from '../../../components/dash/DashForm'
import { useFormulaire } from '../../../components/dash/useFormulaire'
import { ETAT_PUBLICATION, CATEGORIES_GALERIE, libelle, tonStatut } from '../../../components/dash/libelles'
import Pagination, { usePagination } from '../../../components/dash/Pagination'

const VIDE = { titre: '', description: '', categorie: 'ELEVAGE', ordreAffichage: '0', statut: 'BROUILLON' }

export default function Galerie() {
  const { montrer } = useToast()
  const { form, set, remplir, vider } = useFormulaire(VIDE)
  const [liste, setListe] = useState([])
  const [chargement, setChargement] = useState(true)
  const [modal, setModal] = useState(null)
  const [editionId, setEditionId] = useState(null)
  const [aSupprimer, setASupprimer] = useState(null)
  const [envoi, setEnvoi] = useState(false)
  const [fichiers, setFichiers] = useState([])

  const charger = useCallback(async () => {
    setChargement(true)
    try {
      setListe(await get('/galerie', { params: { admin: true } }))
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setChargement(false)
    }
  }, [montrer])

  useEffect(() => { charger() }, [charger])

  const ouvrirAjout = () => { setEditionId(null); vider(); setFichiers([]); setModal('form') }
  const ouvrirEdition = (p) => {
    setEditionId(p.id)
    remplir({
      titre: p.titre || '', description: p.description || '', categorie: p.categorie || 'ELEVAGE',
      ordreAffichage: String(p.ordreAffichage ?? 0), statut: p.statut || 'BROUILLON',
    })
    setFichiers([])
    setModal('form')
  }

  const enregistrer = async (e) => {
    e.preventDefault()
    if (!form.titre.trim()) { montrer('Le titre est obligatoire.', 'erreur'); return }
    if (!editionId && fichiers.length === 0) { montrer('Sélectionnez au moins une image.', 'erreur'); return }
    setEnvoi(true)
    try {
      if (editionId) {
        await put(`/galerie/${editionId}`, {
          titre: form.titre.trim(),
          description: form.description.trim() || null,
          categorie: form.categorie,
          ordreAffichage: form.ordreAffichage === '' ? 0 : Number(form.ordreAffichage),
          statut: form.statut,
        })
        montrer('Photo modifiée.')
      } else {
        const fd = new FormData()
        fichiers.forEach((f) => fd.append('files', f))
        fd.append('titre', form.titre.trim())
        if (form.description.trim()) fd.append('description', form.description.trim())
        fd.append('categorie', form.categorie)
        fd.append('ordreAffichage', form.ordreAffichage === '' ? '0' : form.ordreAffichage)
        fd.append('statut', form.statut)
        await api.post('/galerie', fd)
        montrer(fichiers.length > 1 ? `${fichiers.length} photos ajoutées.` : 'Photo ajoutée.')
      }
      setModal(null)
      await charger()
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setEnvoi(false)
    }
  }

  const changerStatut = async (p, statut) => {
    try {
      await patch(`/galerie/${p.id}/publication`, null, { params: { statut } })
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
      await del(`/galerie/${aSupprimer.id}`)
      montrer('Photo supprimée.')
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
          <h2 className="dash-panel-title">Galerie</h2>
          <button type="button" className="dash-btn" onClick={ouvrirAjout}>
            <i className="bi bi-plus-lg" aria-hidden="true" />Ajouter des photos
          </button>
        </div>
        {chargement ? <p className="dash-empty">Chargement…</p> : liste.length === 0 ? <p className="dash-empty">Aucune photo pour le moment.</p> : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead><tr><th>Photo</th><th>Catégorie</th><th>Ordre</th><th>Statut</th><th className="text-end">Actions</th></tr></thead>
              <tbody>
                {elements.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <img className="dash-thumb" src={mediaUrl(p.miniatureUrl || p.url)} alt="" />
                        <div className="fw">{p.titre}</div>
                      </div>
                    </td>
                    <td>{libelle(CATEGORIES_GALERIE, p.categorie)}</td>
                    <td>{p.ordreAffichage ?? 0}</td>
                    <td>
                      <span className={`dash-badge ${tonStatut(p.statut)}`}>{libelle(ETAT_PUBLICATION, p.statut)}</span>
                    </td>
                    <td>
                      <div className="dash-actions">
                        <button type="button" className="dash-btn-icone" title="Publier" aria-label={`Publier ${p.titre}`} onClick={() => changerStatut(p, 'PUBLIE')} disabled={p.statut === 'PUBLIE'}><i className="bi bi-check2-circle" aria-hidden="true" /></button>
                        <button type="button" className="dash-btn-icone" title="Masquer" aria-label={`Masquer ${p.titre}`} onClick={() => changerStatut(p, 'MASQUE')} disabled={p.statut === 'MASQUE'}><i className="bi bi-eye-slash" aria-hidden="true" /></button>
                        <button type="button" className="dash-btn-icone" title="Modifier" aria-label={`Modifier ${p.titre}`} onClick={() => ouvrirEdition(p)}><i className="bi bi-pencil-square" aria-hidden="true" /></button>
                        <button type="button" className="dash-btn-icone danger" title="Supprimer" aria-label={`Supprimer ${p.titre}`} onClick={() => setASupprimer(p)}><i className="bi bi-trash" aria-hidden="true" /></button>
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
        <DashModal title={editionId ? 'Modifier la photo' : 'Ajouter des photos'} onClose={() => !envoi && setModal(null)} large>
          <form className="dash-form" onSubmit={enregistrer}>
            <div className="dash-form-grid">
              <Champ label="Titre" name="titre" value={form.titre} onChange={set('titre')} requis span maxLength={150} />
              <Select label="Catégorie" name="categorie" value={form.categorie} onChange={set('categorie')} options={CATEGORIES_GALERIE} />
              <Select label="Statut" name="statut" value={form.statut} onChange={set('statut')} options={ETAT_PUBLICATION} />
              <Champ label="Ordre d’affichage" name="ordreAffichage" value={form.ordreAffichage} onChange={set('ordreAffichage', 'entierPositif')} type="entierPositif" />
              {!editionId && (
                <div className="dash-field span-2">
                  <label className="dash-label" htmlFor="galerie-files">Images *</label>
                  <div className="dash-file">
                    <input id="galerie-files" type="file" accept=".jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif" multiple onChange={(e) => setFichiers(Array.from(e.target.files || []))} />
                  </div>
                  <small className="dash-aide">{fichiers.length === 0 ? 'Formats acceptés : JPG, PNG, WEBP, GIF (10 Mo max).' : `${fichiers.length} fichier(s) sélectionné(s) : ${fichiers.map((f) => f.name).join(', ')}`}</small>
                </div>
              )}
              <Zone label="Description" name="description" value={form.description} onChange={set('description')} rows={3} />
            </div>
            <div className="dash-form-actions">
              <button type="button" className="dash-btn secondaire" onClick={() => setModal(null)} disabled={envoi}>Annuler</button>
              <button type="submit" className="dash-btn" disabled={envoi}>{envoi ? 'Enregistrement…' : (editionId ? 'Enregistrer' : 'Ajouter')}</button>
            </div>
          </form>
        </DashModal>
      )}

      {aSupprimer && (
        <Confirmation
          titre="Supprimer la photo"
          message={`Voulez-vous vraiment supprimer « ${aSupprimer.titre} » ? Cette action est irréversible.`}
          onConfirm={supprimer}
          onCancel={() => setASupprimer(null)}
          enCours={envoi}
        />
      )}
    </div>
  )
}
