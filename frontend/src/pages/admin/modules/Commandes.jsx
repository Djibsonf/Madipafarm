import { useCallback, useEffect, useState } from 'react'
import { get, post, patch, del } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import DashModal, { Confirmation } from '../../../components/dash/DashModal'
import { Champ, Zone, Select } from '../../../components/dash/DashForm'
import { useFormulaire } from '../../../components/dash/useFormulaire'
import { STATUT_COMMANDE, libelle, tonStatut, fmtDateHeure, fmtMontant, valeurOuTiret } from '../../../components/dash/libelles'
import { entierPositif } from '../../../utils/input'

const VIDE = { nom: '', telephone: '', email: '', localite: '', commentaire: '', observationsInternes: '' }

export default function Commandes() {
  const { montrer } = useToast()
  const { form, set, remplir, vider } = useFormulaire(VIDE)
  const [liste, setListe] = useState([])
  const [produits, setProduits] = useState([])
  const [chargement, setChargement] = useState(true)
  const [filtre, setFiltre] = useState('')
  const [cible, setCible] = useState(null)
  const [observations, setObservations] = useState('')
  const [modal, setModal] = useState(null)
  const [lignes, setLignes] = useState([])
  const [produitChoisi, setProduitChoisi] = useState('')
  const [quantite, setQuantite] = useState('1')
  const [aSupprimer, setASupprimer] = useState(null)
  const [envoi, setEnvoi] = useState(false)

  const charger = useCallback(async () => {
    setChargement(true)
    try {
      const [cmds, prods] = await Promise.all([get('/commandes'), get('/produits')])
      setListe(cmds)
      setProduits(prods)
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setChargement(false)
    }
  }, [montrer])

  useEffect(() => { charger() }, [charger])

  const ouvrir = (c) => { setCible(c); setObservations(c.observationsInternes || '') }

  const ouvrirCreation = () => {
    vider()
    setLignes([])
    setProduitChoisi('')
    setQuantite('1')
    setModal('creation')
  }

  const ajouterLigne = () => {
    const produit = produits.find((p) => String(p.id) === produitChoisi)
    if (!produit) { montrer('Sélectionnez un produit.', 'erreur'); return }
    const q = Math.max(1, Number(entierPositif(quantite) || 1))
    setLignes((courant) => {
      const existante = courant.find((l) => l.produitId === produit.id)
      if (existante) return courant.map((l) => (l.produitId === produit.id ? { ...l, quantite: l.quantite + q } : l))
      return [...courant, { produitId: produit.id, nom: produit.nom, prix: Number(produit.prix || 0), quantite: q }]
    })
    setProduitChoisi('')
    setQuantite('1')
  }

  const retirerLigne = (produitId) => setLignes((courant) => courant.filter((l) => l.produitId !== produitId))

  const total = lignes.reduce((somme, l) => somme + l.prix * l.quantite, 0)

  const creer = async (e) => {
    e.preventDefault()
    if (!form.nom.trim()) { montrer('Le nom du client est obligatoire.', 'erreur'); return }
    if (form.telephone.length < 9) { montrer('Le numéro de téléphone est invalide.', 'erreur'); return }
    if (lignes.length === 0) { montrer('Ajoutez au moins un produit.', 'erreur'); return }
    setEnvoi(true)
    try {
      await post('/commandes/manuelle', {
        nom: form.nom.trim(),
        telephone: form.telephone,
        email: form.email.trim() || null,
        localite: form.localite.trim() || null,
        commentaire: form.commentaire.trim() || null,
        observationsInternes: form.observationsInternes.trim() || null,
        manuelle: true,
        lignes: lignes.map((l) => ({ produitId: l.produitId, quantite: l.quantite })),
      })
      montrer('Commande créée.')
      setModal(null)
      await charger()
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setEnvoi(false)
    }
  }

  const changerStatut = async (c, statut) => {
    try {
      const maj = await patch(`/commandes/${c.id}/statut`, null, { params: { statut } })
      montrer('Statut mis à jour.')
      if (cible?.id === c.id) setCible(maj)
      await charger()
    } catch (err) {
      montrer(err.message, 'erreur')
    }
  }

  const enregistrerObservations = async (e) => {
    e.preventDefault()
    setEnvoi(true)
    try {
      const maj = await patch(`/commandes/${cible.id}/observations`, { observations: observations.trim() || null })
      montrer('Observations enregistrées.')
      setCible(maj)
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
      await del(`/commandes/${aSupprimer.id}`)
      montrer('Commande supprimée.')
      setASupprimer(null)
      if (cible?.id === aSupprimer.id) setCible(null)
      await charger()
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setEnvoi(false)
    }
  }

  const filtres = liste.filter((c) => !filtre || c.statut === filtre)

  return (
    <div className="dash-page">
      <section className="dash-panel">
        <div className="dash-panel-header">
          <h2 className="dash-panel-title">Commandes</h2>
          <button type="button" className="dash-btn" onClick={ouvrirCreation}>
            <i className="bi bi-plus-lg" aria-hidden="true" />Nouvelle commande
          </button>
        </div>
        <div className="dash-toolbar">
          <select className="dash-select" value={filtre} onChange={(e) => setFiltre(e.target.value)} aria-label="Filtrer par statut">
            <option value="">Tous les statuts</option>
            {STATUT_COMMANDE.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
        {chargement ? <p className="dash-empty">Chargement…</p> : filtres.length === 0 ? <p className="dash-empty">Aucune commande.</p> : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead><tr><th>Référence</th><th>Client</th><th>Téléphone</th><th>Total</th><th>Date</th><th>Statut</th><th className="text-end">Actions</th></tr></thead>
              <tbody>
                {filtres.map((c) => (
                  <tr key={c.id}>
                    <td className="fw">{c.reference}{c.manuelle && <span className="dash-badge tone-grey" style={{ marginLeft: 6 }}>Manuelle</span>}</td>
                    <td>{c.nomClient}</td>
                    <td>{c.telephoneClient}</td>
                    <td>{fmtMontant(c.totalEstime)}</td>
                    <td className="muted">{fmtDateHeure(c.createdAt)}</td>
                    <td>
                      <select
                        className="dash-select"
                        style={{ minWidth: 150, minHeight: 34, padding: '4px 8px', fontSize: '.78rem' }}
                        value={c.statut}
                        aria-label={`Statut de ${c.reference}`}
                        onChange={(e) => changerStatut(c, e.target.value)}
                      >
                        {STATUT_COMMANDE.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                      </select>
                    </td>
                    <td>
                      <div className="dash-actions">
                        <button type="button" className="dash-btn-icone" title="Détails" aria-label={`Détails de ${c.reference}`} onClick={() => ouvrir(c)}><i className="bi bi-eye" aria-hidden="true" /></button>
                        {c.statut === 'ANNULEE' && (
                          <button type="button" className="dash-btn-icone danger" title="Supprimer" aria-label={`Supprimer ${c.reference}`} onClick={() => setASupprimer(c)}><i className="bi bi-trash" aria-hidden="true" /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {modal === 'creation' && (
        <DashModal title="Nouvelle commande" onClose={() => !envoi && setModal(null)} large>
          <form className="dash-form" onSubmit={creer}>
            <div className="dash-form-grid">
              <Champ label="Nom du client" name="nom" value={form.nom} onChange={set('nom')} requis maxLength={150} />
              <Champ label="Téléphone" name="telephone" value={form.telephone} onChange={set('telephone', 'tel')} type="tel" requis icone="bi-telephone" maxLength={15} placeholder="Ex : 771234567" />
              <Champ label="E-mail" name="email" value={form.email} onChange={set('email', 'email')} type="email" icone="bi-envelope" />
              <Champ label="Localité" name="localite" value={form.localite} onChange={set('localite')} maxLength={120} />
              <Zone label="Commentaire du client" name="commentaire" value={form.commentaire} onChange={set('commentaire')} rows={2} />
              <Zone label="Observations internes" name="observationsInternes" value={form.observationsInternes} onChange={set('observationsInternes')} rows={2} />
              <div className="dash-field span-2">
                <span className="dash-label">Produits *</span>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <select className="dash-select" style={{ flex: '1 1 220px' }} value={produitChoisi} onChange={(e) => setProduitChoisi(e.target.value)} aria-label="Produit">
                    <option value="">Choisir un produit…</option>
                    {produits.map((p) => <option key={p.id} value={String(p.id)}>{p.nom} — {fmtMontant(p.prix)}</option>)}
                  </select>
                  <div className="dash-input" style={{ width: 96, flex: 'none' }}>
                    <input className="dash-control" inputMode="numeric" placeholder="Qté" value={quantite} onChange={(e) => setQuantite(entierPositif(e.target.value))} aria-label="Quantité" />
                  </div>
                  <button type="button" className="dash-btn secondaire" onClick={ajouterLigne}><i className="bi bi-plus-lg" aria-hidden="true" />Ajouter</button>
                </div>
              </div>
              {lignes.length > 0 && (
                <div className="span-2">
                  <div className="dash-table-wrap">
                    <table className="dash-table">
                      <thead><tr><th>Produit</th><th>Prix</th><th>Quantité</th><th>Sous-total</th><th /></tr></thead>
                      <tbody>
                        {lignes.map((l) => (
                          <tr key={l.produitId}>
                            <td className="fw">{l.nom}</td>
                            <td>{fmtMontant(l.prix)}</td>
                            <td>{l.quantite}</td>
                            <td>{fmtMontant(l.prix * l.quantite)}</td>
                            <td className="text-end">
                              <button type="button" className="dash-btn-icone danger" aria-label={`Retirer ${l.nom}`} onClick={() => retirerLigne(l.produitId)}><i className="bi bi-x-lg" aria-hidden="true" /></button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="dash-ligne-total">Total : {fmtMontant(total)}</div>
                </div>
              )}
            </div>
            <div className="dash-form-actions">
              <button type="button" className="dash-btn secondaire" onClick={() => setModal(null)} disabled={envoi}>Annuler</button>
              <button type="submit" className="dash-btn" disabled={envoi}>{envoi ? 'Enregistrement…' : 'Créer la commande'}</button>
            </div>
          </form>
        </DashModal>
      )}

      {cible && (
        <DashModal title={`Commande ${cible.reference}`} onClose={() => setCible(null)} large>
          <div className="dash-detail">
            <div className="dash-detail-item"><span className="dash-detail-label">Client</span><span className="dash-detail-valeur">{cible.nomClient}</span></div>
            <div className="dash-detail-item"><span className="dash-detail-label">Téléphone</span><span className="dash-detail-valeur">{cible.telephoneClient}</span></div>
            <div className="dash-detail-item"><span className="dash-detail-label">E-mail</span><span className="dash-detail-valeur">{valeurOuTiret(cible.emailClient)}</span></div>
            <div className="dash-detail-item"><span className="dash-detail-label">Localité</span><span className="dash-detail-valeur">{valeurOuTiret(cible.localite)}</span></div>
            <div className="dash-detail-item"><span className="dash-detail-label">Date</span><span className="dash-detail-valeur">{fmtDateHeure(cible.createdAt)}</span></div>
            <div className="dash-detail-item">
              <span className="dash-detail-label">Statut</span>
              <span className="dash-detail-valeur">
                <select
                  className="dash-select"
                  style={{ minWidth: 170, minHeight: 36, padding: '4px 8px', fontSize: '.8rem' }}
                  value={cible.statut}
                  aria-label="Statut de la commande"
                  onChange={(e) => changerStatut(cible, e.target.value)}
                >
                  {STATUT_COMMANDE.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </span>
            </div>
            <div className="dash-detail-item span-2"><span className="dash-detail-label">Commentaire</span><span className="dash-detail-valeur">{valeurOuTiret(cible.commentaire)}</span></div>
          </div>

          <h4 className="dash-bloc-titre">Produits commandés</h4>
          {cible.lignes?.length ? (
            <div className="dash-table-wrap">
              <table className="dash-table">
                <thead><tr><th>Produit</th><th>Prix unitaire</th><th>Quantité</th><th>Sous-total</th></tr></thead>
                <tbody>
                  {cible.lignes.map((l) => (
                    <tr key={l.id}>
                      <td className="fw">{l.nomProduitSnapshot}</td>
                      <td>{fmtMontant(l.prixUnitaireSnapshot)}</td>
                      <td>{l.quantite}</td>
                      <td>{fmtMontant(l.sousTotal)}</td>
                    </tr>
                  ))}
                  <tr>
                    <td className="fw" colSpan={3}>Total estimé</td>
                    <td className="fw">{fmtMontant(cible.totalEstime)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          ) : <p className="dash-empty">Aucune ligne.</p>}

          <form className="dash-form" onSubmit={enregistrerObservations}>
            <Zone label="Observations internes" name="observations-commande" value={observations} onChange={(e) => setObservations(e.target.value)} rows={2} />
            <div className="dash-form-actions" style={{ marginTop: 4 }}>
              <button type="submit" className="dash-btn secondaire" disabled={envoi}>{envoi ? 'Enregistrement…' : 'Enregistrer les observations'}</button>
            </div>
          </form>
          <div className="dash-form-actions">
            <button type="button" className="dash-btn" onClick={() => setCible(null)}>Fermer</button>
          </div>
        </DashModal>
      )}

      {aSupprimer && (
        <Confirmation
          titre="Supprimer la commande"
          message={`Voulez-vous vraiment supprimer la commande ${aSupprimer.reference} ? Cette action est irréversible.`}
          onConfirm={supprimer}
          onCancel={() => setASupprimer(null)}
          enCours={envoi}
        />
      )}
    </div>
  )
}
