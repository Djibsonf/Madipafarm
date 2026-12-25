import { useCallback, useEffect, useState } from 'react'
import { get, put, mediaUrl } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import DashModal from '../../../components/dash/DashModal'
import { Champ, Zone, Select, ChampImage } from '../../../components/dash/DashForm'
import { useFormulaire } from '../../../components/dash/useFormulaire'
import { ETAT_PUBLICATION, libelle, tonStatut, valeurOuTiret } from '../../../components/dash/libelles'
import Pagination, { usePagination } from '../../../components/dash/Pagination'

const VIDE = { titre: '', sousTitre: '', texte: '', imageUrl: '', statut: 'PUBLIE' }

export default function Pages() {
  const { montrer } = useToast()
  const { form, set, remplir } = useFormulaire(VIDE)
  const [liste, setListe] = useState([])
  const [chargement, setChargement] = useState(true)
  const [edition, setEdition] = useState(null)
  const [envoi, setEnvoi] = useState(false)

  const charger = useCallback(async () => {
    setChargement(true)
    try {
      setListe(await get('/pages', { params: { admin: true } }))
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setChargement(false)
    }
  }, [montrer])

  useEffect(() => { charger() }, [charger])

  const ouvrirEdition = (p) => {
    setEdition(p)
    remplir({
      titre: p.titre || '', sousTitre: p.sousTitre || '', texte: p.texte || '',
      imageUrl: p.imageUrl || '', statut: p.statut || 'PUBLIE',
    })
  }

  const enregistrer = async (e) => {
    e.preventDefault()
    if (!form.titre.trim()) { montrer('Le titre est obligatoire.', 'erreur'); return }
    setEnvoi(true)
    try {
      await put(`/pages/${edition.id}`, {
        titre: form.titre.trim(),
        sousTitre: form.sousTitre.trim() || null,
        texte: form.texte.trim() || null,
        imageUrl: form.imageUrl.trim() || null,
        statut: form.statut,
      })
      montrer('Page mise à jour.')
      setEdition(null)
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
          <h2 className="dash-panel-title">Pages du site</h2>
        </div>
        {chargement ? <p className="dash-empty">Chargement…</p> : liste.length === 0 ? <p className="dash-empty">Aucune page pour le moment.</p> : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead><tr><th>Page</th><th>Clé</th><th>Sous-titre</th><th>Statut</th><th className="text-end">Actions</th></tr></thead>
              <tbody>
                {elements.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {p.imageUrl ? <img className="dash-thumb" src={mediaUrl(p.imageUrl)} alt="" /> : <span className="dash-thumb dash-thumb-vide"><i className="bi bi-file-earmark-text" aria-hidden="true" /></span>}
                        <div className="fw">{p.titre}</div>
                      </div>
                    </td>
                    <td className="muted">{valeurOuTiret(p.cle)}</td>
                    <td className="muted" style={{ maxWidth: 280 }}>{valeurOuTiret(p.sousTitre)}</td>
                    <td><span className={`dash-badge ${tonStatut(p.statut)}`}>{libelle(ETAT_PUBLICATION, p.statut)}</span></td>
                    <td>
                      <div className="dash-actions">
                        <button type="button" className="dash-btn-icone" title="Modifier" aria-label={`Modifier ${p.titre}`} onClick={() => ouvrirEdition(p)}><i className="bi bi-pencil-square" aria-hidden="true" /></button>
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

      {edition && (
        <DashModal title={`Modifier : ${edition.titre}`} onClose={() => !envoi && setEdition(null)} large>
          <form className="dash-form" onSubmit={enregistrer}>
            <div className="dash-form-grid">
              <Champ label="Titre" name="titre" value={form.titre} onChange={set('titre')} requis span maxLength={200} />
              <Champ label="Sous-titre" name="sousTitre" value={form.sousTitre} onChange={set('sousTitre')} span maxLength={250} />
              <Zone label="Texte" name="texte" value={form.texte} onChange={set('texte')} rows={8} />
              <ChampImage label="Image" name="imageUrl" value={form.imageUrl} onChange={set('imageUrl', 'url')} />
              <Select label="Statut" name="statut" value={form.statut} onChange={set('statut')} options={ETAT_PUBLICATION} />
            </div>
            <div className="dash-form-actions">
              <button type="button" className="dash-btn secondaire" onClick={() => setEdition(null)} disabled={envoi}>Annuler</button>
              <button type="submit" className="dash-btn" disabled={envoi}>{envoi ? 'Enregistrement…' : 'Enregistrer'}</button>
            </div>
          </form>
        </DashModal>
      )}
    </div>
  )
}
