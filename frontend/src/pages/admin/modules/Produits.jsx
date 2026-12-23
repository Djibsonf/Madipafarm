import { useCallback, useEffect, useState } from 'react'
import { get, post, put, patch, del, mediaUrl } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import DashModal, { Confirmation } from '../../../components/dash/DashModal'
import { Champ, Zone, Select, Bascule, ChampImages } from '../../../components/dash/DashForm'
import { useFormulaire } from '../../../components/dash/useFormulaire'
import { ETAT_PUBLICATION, libelle, fmtMontant, tonStatut, valeurOuTiret } from '../../../components/dash/libelles'

const VIDE = {
  nom: '', categorie: '', description: '', prix: '', disponible: true, enVedette: false,
  statut: 'PUBLIE', informationsComplementaires: '', ordreAffichage: '0',
}

export default function Produits() {
  const { montrer } = useToast()
  const { form, set, remplir, vider } = useFormulaire(VIDE)
  const [liste, setListe] = useState([])
  const [chargement, setChargement] = useState(true)
  const [recherche, setRecherche] = useState('')
  const [modal, setModal] = useState(null)
  const [editionId, setEditionId] = useState(null)
  const [aSupprimer, setASupprimer] = useState(null)
  const [envoi, setEnvoi] = useState(false)
  const [images, setImages] = useState([])

  const charger = useCallback(async () => {
    setChargement(true)
    try {
      setListe(await get('/produits', { params: { admin: true } }))
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setChargement(false)
    }
  }, [montrer])

  useEffect(() => { charger() }, [charger])

  const ouvrirCreation = () => { setEditionId(null); vider(); setImages([]); setModal('form') }
  const ouvrirEdition = (p) => {
    setEditionId(p.id)
    remplir({
      nom: p.nom || '', categorie: p.categorie || '', description: p.description || '',
      prix: p.prix == null ? '' : String(p.prix), disponible: !!p.disponible, enVedette: !!p.enVedette,
      statut: p.statut || 'PUBLIE', informationsComplementaires: p.informationsComplementaires || '',
      ordreAffichage: String(p.ordreAffichage ?? 0),
    })
    setImages(Array.isArray(p.images) ? p.images : [])
    setModal('form')
  }

  const enregistrer = async (e) => {
    e.preventDefault()
    if (!form.nom.trim()) { montrer('Le nom du produit est obligatoire.', 'erreur'); return }
    if (!form.categorie.trim()) { montrer('La catégorie est obligatoire.', 'erreur'); return }
    setEnvoi(true)
    const payload = {
      nom: form.nom.trim(),
      description: form.description.trim() || null,
      categorie: form.categorie.trim(),
      prix: form.prix === '' ? null : Number(form.prix),
      disponible: !!form.disponible,
      enVedette: !!form.enVedette,
      statut: form.statut,
      images,
      informationsComplementaires: form.informationsComplementaires.trim() || null,
      ordreAffichage: form.ordreAffichage === '' ? 0 : Number(form.ordreAffichage),
    }
    try {
      if (editionId) { await put(`/produits/${editionId}`, payload); montrer('Produit modifié.') }
      else { await post('/produits', payload); montrer('Produit créé.') }
      setModal(null)
      await charger()
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setEnvoi(false)
    }
  }

  const basculer = async (p, cle, valeur, chemin) => {
    try {
      await patch(`/produits/${p.id}/${chemin}`, null, { params: { [cle]: valeur } })
      montrer('Produit mis à jour.')
      await charger()
    } catch (err) {
      montrer(err.message, 'erreur')
    }
  }

  const supprimer = async () => {
    if (!aSupprimer) return
    setEnvoi(true)
    try {
      await del(`/produits/${aSupprimer.id}`)
      montrer('Produit supprimé.')
      setASupprimer(null)
      await charger()
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setEnvoi(false)
    }
  }

  const filtres = liste.filter((p) => !recherche
    || `${p.nom} ${p.categorie}`.toLowerCase().includes(recherche.toLowerCase()))

  return (
    <div className="dash-page">
      <section className="dash-panel">
        <div className="dash-panel-header">
          <h2 className="dash-panel-title">Produits</h2>
          <button type="button" className="dash-btn" onClick={ouvrirCreation}>
            <i className="bi bi-plus-lg" aria-hidden="true" />Nouveau produit
          </button>
        </div>
        <div className="dash-toolbar">
          <div className="dash-input">
            <i className="bi bi-search" aria-hidden="true" />
            <input className="dash-control" placeholder="Rechercher un produit…" value={recherche} onChange={(e) => setRecherche(e.target.value)} />
          </div>
        </div>
        {chargement ? <p className="dash-empty">Chargement…</p> : filtres.length === 0 ? <p className="dash-empty">Aucun produit trouvé.</p> : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead><tr><th>Produit</th><th>Catégorie</th><th>Prix</th><th>Statut</th><th>Vedette</th><th className="text-end">Actions</th></tr></thead>
              <tbody>
                {filtres.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {p.images?.[0] ? <img className="dash-thumb" src={mediaUrl(p.images[0])} alt="" /> : <span className="dash-thumb dash-thumb-vide"><i className="bi bi-image" aria-hidden="true" /></span>}
                        <div className="fw">{p.nom}</div>
                      </div>
                    </td>
                    <td>{valeurOuTiret(p.categorie)}</td>
                    <td>{fmtMontant(p.prix)}</td>
                    <td><span className={`dash-badge ${tonStatut(p.statut)}`}>{libelle(ETAT_PUBLICATION, p.statut)}</span></td>
                    <td><Bascule name={`vedette-${p.id}`} label="" checked={p.enVedette} onChange={(e) => basculer(p, 'vedette', e.target.checked, 'vedette')} /></td>
                    <td>
                      <div className="dash-actions">
                        <button type="button" className="dash-btn-icone" title="Modifier" aria-label={`Modifier ${p.nom}`} onClick={() => ouvrirEdition(p)}><i className="bi bi-pencil-square" aria-hidden="true" /></button>
                        <button type="button" className="dash-btn-icone danger" title="Supprimer" aria-label={`Supprimer ${p.nom}`} onClick={() => setASupprimer(p)}><i className="bi bi-trash" aria-hidden="true" /></button>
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
        <DashModal title={editionId ? 'Modifier le produit' : 'Nouveau produit'} onClose={() => !envoi && setModal(null)} large>
          <form className="dash-form" onSubmit={enregistrer}>
            <div className="dash-form-grid">
              <Champ label="Nom" name="nom" value={form.nom} onChange={set('nom')} requis maxLength={150} placeholder="Ex : Poulet fermier" />
              <Champ label="Catégorie" name="categorie" value={form.categorie} onChange={set('categorie')} requis maxLength={100} placeholder="Ex : Volailles" />
              <Champ label="Prix (FCFA)" name="prix" value={form.prix} onChange={set('prix', 'decimal')} type="decimal" placeholder="Ex : 3500" />
              <Champ label="Ordre d’affichage" name="ordreAffichage" value={form.ordreAffichage} onChange={set('ordreAffichage', 'entierPositif')} type="entierPositif" placeholder="0" />
              <Select label="Statut" name="statut" value={form.statut} onChange={set('statut')} options={ETAT_PUBLICATION} />
              <div className="dash-field" style={{ justifyContent: 'flex-end', gap: 10 }}>
                <Bascule label="Disponible" name="disponible" checked={form.disponible} onChange={set('disponible')} />
                <Bascule label="Mettre en vedette" name="enVedette" checked={form.enVedette} onChange={set('enVedette')} />
              </div>
              <Zone label="Description" name="description" value={form.description} onChange={set('description')} rows={3} />
              <Zone label="Informations complémentaires" name="informationsComplementaires" value={form.informationsComplementaires} onChange={set('informationsComplementaires')} rows={2} />
              <ChampImages label="Images" name="produit-image" values={images} onChange={setImages} />
            </div>
            <div className="dash-form-actions">
              <button type="button" className="dash-btn secondaire" onClick={() => setModal(null)} disabled={envoi}>Annuler</button>
              <button type="submit" className="dash-btn" disabled={envoi}>{envoi ? 'Enregistrement…' : (editionId ? 'Enregistrer' : 'Créer le produit')}</button>
            </div>
          </form>
        </DashModal>
      )}

      {aSupprimer && (
        <Confirmation
          titre="Supprimer le produit"
          message={`Voulez-vous vraiment supprimer « ${aSupprimer.nom} » ? Cette action est irréversible.`}
          onConfirm={supprimer}
          onCancel={() => setASupprimer(null)}
          enCours={envoi}
        />
      )}
    </div>
  )
}
