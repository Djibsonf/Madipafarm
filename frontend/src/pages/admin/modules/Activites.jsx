import { useCallback, useEffect, useState } from 'react'
import { get, post, put, del, mediaUrl } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import DashModal, { Confirmation } from '../../../components/dash/DashModal'
import { Champ, Zone, Select, ChampImage } from '../../../components/dash/DashForm'
import { useFormulaire } from '../../../components/dash/useFormulaire'
import { ETAT_PUBLICATION, libelle, tonStatut, valeurOuTiret } from '../../../components/dash/libelles'
import { slugInput } from '../../../utils/input'

const VIDE = {
  slug: '', titre: '', descriptionCourte: '', descriptionDetaillee: '', objectifs: '',
  particularites: '', informationsComplementaires: '', imageUrl: '', statut: 'PUBLIE', ordreAffichage: '0',
}

export default function Activites() {
  const { montrer } = useToast()
  const { form, set, setForm, remplir, vider } = useFormulaire(VIDE)
  const [liste, setListe] = useState([])
  const [chargement, setChargement] = useState(true)
  const [modal, setModal] = useState(null)
  const [editionId, setEditionId] = useState(null)
  const [aSupprimer, setASupprimer] = useState(null)
  const [envoi, setEnvoi] = useState(false)
  const [slugAuto, setSlugAuto] = useState(true)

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

  const ouvrirCreation = () => { setEditionId(null); vider(); setSlugAuto(true); setModal('form') }
  const ouvrirEdition = (a) => {
    setEditionId(a.id)
    setSlugAuto(false)
    remplir({
      slug: a.slug || '', titre: a.titre || '', descriptionCourte: a.descriptionCourte || '',
      descriptionDetaillee: a.descriptionDetaillee || '', objectifs: a.objectifs || '',
      particularites: a.particularites || '', informationsComplementaires: a.informationsComplementaires || '',
      imageUrl: a.imageUrl || '', statut: a.statut || 'PUBLIE', ordreAffichage: String(a.ordreAffichage ?? 0),
    })
    setModal('form')
  }

  const majTitre = (e) => {
    const titre = e.target.value.replace(/\s{2,}/g, ' ')
    setForm((c) => ({ ...c, titre, ...(slugAuto ? { slug: slugInput(titre) } : {}) }))
  }

  const enregistrer = async (e) => {
    e.preventDefault()
    if (!form.titre.trim()) { montrer('Le titre est obligatoire.', 'erreur'); return }
    if (!form.slug) { montrer('Le slug est obligatoire.', 'erreur'); return }
    setEnvoi(true)
    const payload = {
      slug: form.slug,
      titre: form.titre.trim(),
      descriptionCourte: form.descriptionCourte.trim() || null,
      descriptionDetaillee: form.descriptionDetaillee.trim() || null,
      objectifs: form.objectifs.trim() || null,
      particularites: form.particularites.trim() || null,
      informationsComplementaires: form.informationsComplementaires.trim() || null,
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
              <thead><tr><th>Activité</th><th>Slug</th><th>Ordre</th><th>Statut</th><th className="text-end">Actions</th></tr></thead>
              <tbody>
                {liste.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {a.imageUrl ? <img className="dash-thumb" src={mediaUrl(a.imageUrl)} alt="" /> : <span className="dash-thumb dash-thumb-vide"><i className="bi bi-image" aria-hidden="true" /></span>}
                        <div className="fw">{a.titre}</div>
                      </div>
                    </td>
                    <td className="muted">{valeurOuTiret(a.slug)}</td>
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
      </section>

      {modal === 'form' && (
        <DashModal title={editionId ? 'Modifier l’activité' : 'Nouvelle activité'} onClose={() => !envoi && setModal(null)} large>
          <form className="dash-form" onSubmit={enregistrer}>
            <div className="dash-form-grid">
              <Champ label="Titre" name="titre" value={form.titre} onChange={majTitre} requis maxLength={150} />
              <Champ label="Slug" name="slug" value={form.slug} onChange={(e) => { setSlugAuto(false); set('slug', 'slug')(e) }} requis icone="bi-link-45deg" aide="Lettres minuscules, chiffres et tirets." />
              <Zone label="Description courte" name="descriptionCourte" value={form.descriptionCourte} onChange={set('descriptionCourte')} rows={2} />
              <Zone label="Description détaillée" name="descriptionDetaillee" value={form.descriptionDetaillee} onChange={set('descriptionDetaillee')} rows={4} />
              <Zone label="Objectifs" name="objectifs" value={form.objectifs} onChange={set('objectifs')} rows={2} />
              <Zone label="Particularités" name="particularites" value={form.particularites} onChange={set('particularites')} rows={2} />
              <Zone label="Informations complémentaires" name="informationsComplementaires" value={form.informationsComplementaires} onChange={set('informationsComplementaires')} rows={2} />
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
