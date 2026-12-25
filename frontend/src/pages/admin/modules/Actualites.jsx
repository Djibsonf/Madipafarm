import { useCallback, useEffect, useState } from 'react'
import { get, post, put, del, mediaUrl } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import DashModal, { Confirmation } from '../../../components/dash/DashModal'
import { Champ, Zone, Select, ChampImage } from '../../../components/dash/DashForm'
import { useFormulaire } from '../../../components/dash/useFormulaire'
import { ETAT_PUBLICATION, CATEGORIES_ACTUALITE, libelle, tonStatut, fmtDate, valeurOuTiret } from '../../../components/dash/libelles'
import Pagination, { usePagination } from '../../../components/dash/Pagination'

const aujourdHui = () => new Date().toISOString().slice(0, 10)
const categoriesDe = (liste) => [...new Set([...CATEGORIES_ACTUALITE.map((c) => c.value), ...liste.map((a) => a.categorie).filter(Boolean)])]
  .map((c) => ({ value: c, label: c }))
const VIDE = { titre: '', description: '', categorie: '', imageUrl: '', datePublication: '', statut: 'PUBLIE' }

export default function Actualites() {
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
      setListe(await get('/actualites', { params: { admin: true } }))
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setChargement(false)
    }
  }, [montrer])

  useEffect(() => { charger() }, [charger])

  const ouvrirCreation = () => { setEditionId(null); vider(); set('datePublication')({ target: { value: aujourdHui() } }); setModal('form') }
  const ouvrirEdition = (a) => {
    setEditionId(a.id)
    remplir({
      titre: a.titre || '', description: a.description || '', categorie: a.categorie || '',
      imageUrl: a.imageUrl || '', datePublication: a.datePublication || '', statut: a.statut || 'PUBLIE',
    })
    setModal('form')
  }

  const enregistrer = async (e) => {
    e.preventDefault()
    if (!form.titre.trim()) { montrer('Le titre est obligatoire.', 'erreur'); return }
    if (!form.categorie) { montrer('La catégorie est obligatoire.', 'erreur'); return }
    setEnvoi(true)
    const payload = {
      titre: form.titre.trim(),
      description: form.description.trim() || null,
      categorie: form.categorie.trim() || null,
      imageUrl: form.imageUrl.trim() || null,
      datePublication: form.datePublication || null,
      statut: form.statut,
    }
    try {
      if (editionId) { await put(`/actualites/${editionId}`, payload); montrer('Actualité modifiée.') }
      else { await post('/actualites', payload); montrer('Actualité publiée.') }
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
      await del(`/actualites/${aSupprimer.id}`)
      montrer('Actualité supprimée.')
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
          <h2 className="dash-panel-title">Actualités</h2>
          <button type="button" className="dash-btn" onClick={ouvrirCreation}>
            <i className="bi bi-plus-lg" aria-hidden="true" />Nouvelle actualité
          </button>
        </div>
        {chargement ? <p className="dash-empty">Chargement…</p> : liste.length === 0 ? <p className="dash-empty">Aucune actualité pour le moment.</p> : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead><tr><th>Actualité</th><th>Catégorie</th><th>Date</th><th>Statut</th><th className="text-end">Actions</th></tr></thead>
              <tbody>
                {elements.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {a.imageUrl ? <img className="dash-thumb" src={mediaUrl(a.imageUrl)} alt="" /> : <span className="dash-thumb dash-thumb-vide"><i className="bi bi-image" aria-hidden="true" /></span>}
                        <div className="fw">{a.titre}</div>
                      </div>
                    </td>
                    <td>{valeurOuTiret(a.categorie)}</td>
                    <td className="muted">{fmtDate(a.datePublication)}</td>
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
        <DashModal title={editionId ? 'Modifier l’actualité' : 'Nouvelle actualité'} onClose={() => !envoi && setModal(null)} large>
          <form className="dash-form" onSubmit={enregistrer}>
            <div className="dash-form-grid">
              <Champ label="Titre" name="titre" value={form.titre} onChange={set('titre')} requis span maxLength={200} />
              <Select label="Catégorie" name="categorie" value={form.categorie} onChange={set('categorie')} options={categoriesDe(liste)} requis />
              <Champ label="Date de publication" name="datePublication" value={form.datePublication} onChange={set('datePublication')} type="date" />
              <ChampImage label="Image" name="imageUrl" value={form.imageUrl} onChange={set('imageUrl', 'url')} span />
              <Zone label="Description" name="description" value={form.description} onChange={set('description')} rows={5} />
              <Select label="Statut" name="statut" value={form.statut} onChange={set('statut')} options={ETAT_PUBLICATION} />
            </div>
            <div className="dash-form-actions">
              <button type="button" className="dash-btn secondaire" onClick={() => setModal(null)} disabled={envoi}>Annuler</button>
              <button type="submit" className="dash-btn" disabled={envoi}>{envoi ? 'Enregistrement…' : (editionId ? 'Enregistrer' : 'Publier')}</button>
            </div>
          </form>
        </DashModal>
      )}

      {aSupprimer && (
        <Confirmation
          titre="Supprimer l’actualité"
          message={`Voulez-vous vraiment supprimer « ${aSupprimer.titre} » ? Cette action est irréversible.`}
          onConfirm={supprimer}
          onCancel={() => setASupprimer(null)}
          enCours={envoi}
        />
      )}
    </div>
  )
}
