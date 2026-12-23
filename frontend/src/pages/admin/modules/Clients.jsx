import { useCallback, useEffect, useState } from 'react'
import { get, post, put, patch } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import DashModal from '../../../components/dash/DashModal'
import { Champ, Zone, Select, Bascule } from '../../../components/dash/DashForm'
import { useFormulaire } from '../../../components/dash/useFormulaire'
import { ORIGINES_CLIENT, libelle, fmtDate, valeurOuTiret } from '../../../components/dash/libelles'

const VIDE = { nom: '', telephone: '', email: '', localite: '', adresse: '', observations: '', origine: 'MANUEL' }

export default function Clients() {
  const { montrer } = useToast()
  const { form, set, remplir, vider } = useFormulaire(VIDE)
  const [liste, setListe] = useState([])
  const [chargement, setChargement] = useState(true)
  const [recherche, setRecherche] = useState('')
  const [modal, setModal] = useState(null)
  const [editionId, setEditionId] = useState(null)
  const [envoi, setEnvoi] = useState(false)

  const charger = useCallback(async (q = '') => {
    setChargement(true)
    try {
      setListe(await get('/clients', { params: q ? { recherche: q } : {} }))
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setChargement(false)
    }
  }, [montrer])

  useEffect(() => { charger() }, [charger])

  const ouvrirCreation = () => { setEditionId(null); vider(); setModal('form') }
  const ouvrirEdition = (c) => {
    setEditionId(c.id)
    remplir({
      nom: c.nom || '', telephone: c.telephone || '', email: c.email || '', localite: c.localite || '',
      adresse: c.adresse || '', observations: c.observations || '', origine: c.origine || 'MANUEL',
    })
    setModal('form')
  }

  const enregistrer = async (e) => {
    e.preventDefault()
    if (!form.nom.trim()) { montrer('Le nom est obligatoire.', 'erreur'); return }
    if (form.telephone.length < 9) { montrer('Le numéro de téléphone est invalide.', 'erreur'); return }
    setEnvoi(true)
    const payload = {
      nom: form.nom.trim(),
      telephone: form.telephone,
      email: form.email.trim() || null,
      localite: form.localite.trim() || null,
      adresse: form.adresse.trim() || null,
      observations: form.observations.trim() || null,
      origine: form.origine || null,
    }
    try {
      if (editionId) { await put(`/clients/${editionId}`, payload); montrer('Client modifié.') }
      else { await post('/clients', payload); montrer('Client créé.') }
      setModal(null)
      await charger(recherche.trim())
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setEnvoi(false)
    }
  }

  const changerActif = async (c) => {
    try {
      await patch(`/clients/${c.id}/actif`, null, { params: { actif: !c.actif } })
      montrer(c.actif ? 'Client désactivé.' : 'Client réactivé.')
      await charger(recherche.trim())
    } catch (err) {
      montrer(err.message, 'erreur')
    }
  }

  const rechercher = (e) => { e.preventDefault(); charger(recherche.trim()) }

  return (
    <div className="dash-page">
      <section className="dash-panel">
        <div className="dash-panel-header">
          <h2 className="dash-panel-title">Clients</h2>
          <button type="button" className="dash-btn" onClick={ouvrirCreation}>
            <i className="bi bi-plus-lg" aria-hidden="true" />Nouveau client
          </button>
        </div>
        <form className="dash-toolbar" onSubmit={rechercher}>
          <div className="dash-input">
            <i className="bi bi-search" aria-hidden="true" />
            <input className="dash-control" placeholder="Nom, téléphone…" value={recherche} onChange={(e) => setRecherche(e.target.value)} />
          </div>
          <button type="submit" className="dash-btn secondaire">Rechercher</button>
        </form>
        {chargement ? <p className="dash-empty">Chargement…</p> : liste.length === 0 ? <p className="dash-empty">Aucun client trouvé.</p> : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead><tr><th>Client</th><th>Téléphone</th><th>E-mail</th><th>Localité</th><th>Origine</th><th>Inscrit le</th><th className="text-end">Actions</th></tr></thead>
              <tbody>
                {liste.map((c) => (
                  <tr key={c.id}>
                    <td className="fw">{c.nom}</td>
                    <td>{c.telephone}</td>
                    <td>{valeurOuTiret(c.email)}</td>
                    <td>{valeurOuTiret(c.localite)}</td>
                    <td><span className="dash-badge tone-grey">{libelle(ORIGINES_CLIENT, c.origine)}</span></td>
                    <td className="muted">{fmtDate(c.createdAt)}</td>
                    <td>
                      <div className="dash-actions">
                        <button type="button" className="dash-btn-icone" title={c.actif ? 'Désactiver' : 'Réactiver'} aria-label={c.actif ? `Désactiver ${c.nom}` : `Réactiver ${c.nom}`} onClick={() => changerActif(c)}>
                          <i className={`bi ${c.actif ? 'bi-person-dash' : 'bi-person-check'}`} aria-hidden="true" />
                        </button>
                        <button type="button" className="dash-btn-icone" title="Modifier" aria-label={`Modifier ${c.nom}`} onClick={() => ouvrirEdition(c)}><i className="bi bi-pencil-square" aria-hidden="true" /></button>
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
        <DashModal title={editionId ? 'Modifier le client' : 'Nouveau client'} onClose={() => !envoi && setModal(null)} large>
          <form className="dash-form" onSubmit={enregistrer}>
            <div className="dash-form-grid">
              <Champ label="Nom complet" name="nom" value={form.nom} onChange={set('nom')} requis maxLength={150} />
              <Champ label="Téléphone" name="telephone" value={form.telephone} onChange={set('telephone', 'tel')} type="tel" requis icone="bi-telephone" placeholder="Ex : 771234567" maxLength={15} />
              <Champ label="E-mail" name="email" value={form.email} onChange={set('email', 'email')} type="email" icone="bi-envelope" placeholder="Ex : client@mail.com" />
              <Champ label="Localité" name="localite" value={form.localite} onChange={set('localite')} maxLength={120} />
              <Champ label="Adresse" name="adresse" value={form.adresse} onChange={set('adresse')} maxLength={200} />
              <Select label="Origine" name="origine" value={form.origine} onChange={set('origine')} options={ORIGINES_CLIENT} />
              <Zone label="Observations" name="observations" value={form.observations} onChange={set('observations')} rows={2} />
            </div>
            <div className="dash-form-actions">
              <button type="button" className="dash-btn secondaire" onClick={() => setModal(null)} disabled={envoi}>Annuler</button>
              <button type="submit" className="dash-btn" disabled={envoi}>{envoi ? 'Enregistrement…' : (editionId ? 'Enregistrer' : 'Créer le client')}</button>
            </div>
          </form>
        </DashModal>
      )}
    </div>
  )
}
