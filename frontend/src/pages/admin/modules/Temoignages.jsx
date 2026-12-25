import { useCallback, useEffect, useState } from 'react'
import { get, post, put, del, mediaUrl } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import DashModal, { Confirmation } from '../../../components/dash/DashModal'
import { Champ, Zone, Select, ChampImage } from '../../../components/dash/DashForm'
import { useFormulaire } from '../../../components/dash/useFormulaire'
import { ETAT_PUBLICATION, libelle, tonStatut, valeurOuTiret } from '../../../components/dash/libelles'
import Pagination, { usePagination } from '../../../components/dash/Pagination'

const VIDE = { nom: '', role: '', texte: '', imageUrl: '', statut: 'PUBLIE', ordreAffichage: '0' }

export default function Temoignages() {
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
      setListe(await get('/temoignages', { params: { admin: true } }))
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setChargement(false)
    }
  }, [montrer])

  useEffect(() => { charger() }, [charger])

  const ouvrirCreation = () => { setEditionId(null); vider(); setModal('form') }
  const ouvrirEdition = (t) => {
    setEditionId(t.id)
    remplir({
      nom: t.nom || '', role: t.role || '', texte: t.texte || '',
      imageUrl: t.imageUrl || '', statut: t.statut || 'PUBLIE', ordreAffichage: String(t.ordreAffichage ?? 0),
    })
    setModal('form')
  }

  const enregistrer = async (e) => {
    e.preventDefault()
    if (!form.nom.trim()) { montrer('Le nom est obligatoire.', 'erreur'); return }
    if (!form.texte.trim()) { montrer('Le texte est obligatoire.', 'erreur'); return }
    setEnvoi(true)
    const payload = {
      nom: form.nom.trim(),
      role: form.role.trim() || null,
      texte: form.texte.trim(),
      imageUrl: form.imageUrl.trim() || null,
      statut: form.statut,
      ordreAffichage: form.ordreAffichage === '' ? 0 : Number(form.ordreAffichage),
    }
    try {
      if (editionId) { await put(`/temoignages/${editionId}`, payload); montrer('Témoignage modifié.') }
      else { await post('/temoignages', payload); montrer('Témoignage créé.') }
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
      await del(`/temoignages/${aSupprimer.id}`)
      montrer('Témoignage supprimé.')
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
          <h2 className="dash-panel-title">Témoignages</h2>
          <button type="button" className="dash-btn" onClick={ouvrirCreation}>
            <i className="bi bi-plus-lg" aria-hidden="true" />Nouveau témoignage
          </button>
        </div>
        {chargement ? <p className="dash-empty">Chargement…</p> : liste.length === 0 ? <p className="dash-empty">Aucun témoignage pour le moment.</p> : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead><tr><th>Auteur</th><th>Rôle</th><th>Texte</th><th>Ordre</th><th>Statut</th><th className="text-end">Actions</th></tr></thead>
              <tbody>
                {elements.map((t) => (
                  <tr key={t.id}>
                    <td className="fw">{t.nom}</td>
                    <td>{valeurOuTiret(t.role)}</td>
                    <td className="muted" style={{ maxWidth: 280 }}>{t.texte}</td>
                    <td>{t.ordreAffichage ?? 0}</td>
                    <td><span className={`dash-badge ${tonStatut(t.statut)}`}>{libelle(ETAT_PUBLICATION, t.statut)}</span></td>
                    <td>
                      <div className="dash-actions">
                        <button type="button" className="dash-btn-icone" title="Modifier" aria-label={`Modifier ${t.nom}`} onClick={() => ouvrirEdition(t)}><i className="bi bi-pencil-square" aria-hidden="true" /></button>
                        <button type="button" className="dash-btn-icone danger" title="Supprimer" aria-label={`Supprimer ${t.nom}`} onClick={() => setASupprimer(t)}><i className="bi bi-trash" aria-hidden="true" /></button>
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
        <DashModal title={editionId ? 'Modifier le témoignage' : 'Nouveau témoignage'} onClose={() => !envoi && setModal(null)} large>
          <form className="dash-form" onSubmit={enregistrer}>
            <div className="dash-form-grid">
              <Champ label="Nom" name="nom" value={form.nom} onChange={set('nom')} requis maxLength={120} />
              <Champ label="Rôle ou localité" name="role" value={form.role} onChange={set('role')} maxLength={120} placeholder="Ex : Éleveur à Thiès" />
              <Zone label="Témoignage" name="texte" value={form.texte} onChange={set('texte')} rows={4} requis />
              <ChampImage label="Photo" name="imageUrl" value={form.imageUrl} onChange={set('imageUrl', 'url')} />
              <Champ label="Ordre d’affichage" name="ordreAffichage" value={form.ordreAffichage} onChange={set('ordreAffichage', 'entierPositif')} type="entierPositif" />
              <Select label="Statut" name="statut" value={form.statut} onChange={set('statut')} options={ETAT_PUBLICATION} />
            </div>
            <div className="dash-form-actions">
              <button type="button" className="dash-btn secondaire" onClick={() => setModal(null)} disabled={envoi}>Annuler</button>
              <button type="submit" className="dash-btn" disabled={envoi}>{envoi ? 'Enregistrement…' : (editionId ? 'Enregistrer' : 'Créer le témoignage')}</button>
            </div>
          </form>
        </DashModal>
      )}

      {aSupprimer && (
        <Confirmation
          titre="Supprimer le témoignage"
          message={`Voulez-vous vraiment supprimer le témoignage de « ${aSupprimer.nom} » ?`}
          onConfirm={supprimer}
          onCancel={() => setASupprimer(null)}
          enCours={envoi}
        />
      )}
    </div>
  )
}
