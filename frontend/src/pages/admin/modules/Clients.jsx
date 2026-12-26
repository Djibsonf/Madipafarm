import { useCallback, useEffect, useMemo, useState } from 'react'
import { get } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import DashModal from '../../../components/dash/DashModal'
import LienWhatsapp from '../../../components/dash/LienWhatsapp'
import { messageClient } from '../../../utils/whatsapp'
import { ORIGINES_CLIENT, libelle, fmtDate, fmtDateHeure, fmtMontant, valeurOuTiret } from '../../../components/dash/libelles'
import Pagination, { usePagination } from '../../../components/dash/Pagination'

/** Agrège les lignes de toutes les commandes d'un client par produit. */
function produitsAchetes(commandes = []) {
  const parProduit = new Map()
  for (const c of commandes) {
    for (const l of c.lignes || []) {
      const cle = l.nomProduitSnapshot || 'Produit'
      const courant = parProduit.get(cle) || { nom: cle, quantite: 0, total: 0 }
      courant.quantite += Number(l.quantite || 0)
      courant.total += Number(l.sousTotal || 0)
      parProduit.set(cle, courant)
    }
  }
  return [...parProduit.values()].sort((a, b) => b.total - a.total)
}

export default function Clients() {
  const { montrer } = useToast()
  const [liste, setListe] = useState([])
  const [chargement, setChargement] = useState(true)
  const [recherche, setRecherche] = useState('')
  const [detail, setDetail] = useState(null)
  const [chargementDetail, setChargementDetail] = useState(false)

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

  const ouvrirDetail = async (c) => {
    setDetail({ client: c, commandes: [], inscriptions: [] })
    setChargementDetail(true)
    try {
      setDetail(await get(`/clients/${c.id}/historique`))
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setChargementDetail(false)
    }
  }

  const rechercher = (e) => { e.preventDefault(); charger(recherche.trim()) }
  const produits = useMemo(() => produitsAchetes(detail?.commandes), [detail])
  const inscriptions = detail?.inscriptions || []
  const commandes = detail?.commandes || []
  const { elements, ...pagination } = usePagination(liste)

  return (
    <div className="dash-page">
      <section className="dash-panel">
        <div className="dash-panel-header">
          <h2 className="dash-panel-title">Clients</h2>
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
                {elements.map((c) => (
                  <tr key={c.id}>
                    <td className="fw">{c.nom}</td>
                    <td>{c.telephone}</td>
                    <td>{valeurOuTiret(c.email)}</td>
                    <td>{valeurOuTiret(c.localite)}</td>
                    <td><span className="dash-badge tone-grey">{libelle(ORIGINES_CLIENT, c.origine)}</span></td>
                    <td className="muted">{fmtDate(c.createdAt)}</td>
                    <td>
                      <div className="dash-actions">
                        <LienWhatsapp telephone={c.telephone} message={messageClient(c)} libelle="" petit titre={`WhatsApp ${c.nom}`} />
                        <button type="button" className="dash-btn-icone" title="Voir les détails" aria-label={`Voir les détails de ${c.nom}`} onClick={() => ouvrirDetail(c)}>
                          <i className="bi bi-eye" aria-hidden="true" />
                        </button>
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

      {detail && (
        <DashModal title={`Fiche client — ${detail.client?.nom || ''}`} onClose={() => setDetail(null)} large>
          {chargementDetail ? <p className="dash-empty">Chargement de la fiche…</p> : (
            <>
              <div className="dash-detail">
                <div className="dash-detail-item"><span className="dash-detail-label">Nom complet</span><span className="dash-detail-valeur">{detail.client?.nom || '—'}</span></div>
                <div className="dash-detail-item"><span className="dash-detail-label">Téléphone</span><span className="dash-detail-valeur">{detail.client?.telephone || '—'}</span></div>
                <div className="dash-detail-item"><span className="dash-detail-label">E-mail</span><span className="dash-detail-valeur">{valeurOuTiret(detail.client?.email)}</span></div>
                <div className="dash-detail-item"><span className="dash-detail-label">Localité</span><span className="dash-detail-valeur">{valeurOuTiret(detail.client?.localite)}</span></div>
                <div className="dash-detail-item"><span className="dash-detail-label">Adresse</span><span className="dash-detail-valeur">{valeurOuTiret(detail.client?.adresse)}</span></div>
                <div className="dash-detail-item"><span className="dash-detail-label">Origine</span><span className="dash-detail-valeur">{libelle(ORIGINES_CLIENT, detail.client?.origine)}</span></div>
                <div className="dash-detail-item"><span className="dash-detail-label">Inscrit le</span><span className="dash-detail-valeur">{fmtDate(detail.client?.createdAt)}</span></div>
                <div className="dash-detail-item"><span className="dash-detail-label">Statut</span><span className="dash-detail-valeur"><span className={`dash-badge ${detail.client?.actif ? '' : 'tone-red'}`}>{detail.client?.actif ? 'Actif' : 'Inactif'}</span></span></div>
                {detail.client?.observations && <div className="dash-detail-item span-2"><span className="dash-detail-label">Observations</span><span className="dash-detail-valeur">{detail.client.observations}</span></div>}
              </div>

              <h4 className="dash-bloc-titre">Produits achetés</h4>
              {produits.length ? (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead><tr><th>Produit</th><th>Quantité totale</th><th>Montant total</th></tr></thead>
                    <tbody>
                      {produits.map((p) => (
                        <tr key={p.nom}>
                          <td className="fw">{p.nom}</td>
                          <td>{p.quantite}</td>
                          <td>{fmtMontant(p.total)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : <p className="dash-empty">Aucun produit acheté pour le moment.</p>}

              <h4 className="dash-bloc-titre">Formations participées</h4>
              {inscriptions.length ? (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead><tr><th>Formation</th><th>Référence</th><th>Date</th><th>Statut</th></tr></thead>
                    <tbody>
                      {inscriptions.map((i) => (
                        <tr key={i.id}>
                          <td className="fw">{i.formation?.titre || 'Formation'}</td>
                          <td>{i.reference}</td>
                          <td className="muted">{fmtDate(i.createdAt)}</td>
                          <td><span className="dash-badge">{String(i.statut || '').replace(/_/g, ' ')}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : <p className="dash-empty">Aucune inscription à une formation.</p>}

              <h4 className="dash-bloc-titre">Commandes ({commandes.length})</h4>
              {commandes.length ? (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead><tr><th>Référence</th><th>Date</th><th>Statut</th><th>Total</th></tr></thead>
                    <tbody>
                      {commandes.map((c) => (
                        <tr key={c.id}>
                          <td className="fw">{c.reference}</td>
                          <td className="muted">{fmtDateHeure(c.createdAt)}</td>
                          <td><span className="dash-badge">{String(c.statut || '').replace(/_/g, ' ')}</span></td>
                          <td>{fmtMontant(c.totalEstime)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : <p className="dash-empty">Aucune commande enregistrée.</p>}
              <div className="dash-form-actions">
                <LienWhatsapp telephone={detail.client?.telephone} message={messageClient(detail.client)} />
                <button type="button" className="dash-btn" onClick={() => setDetail(null)}>Fermer</button>
              </div>
            </>
          )}
        </DashModal>
      )}
    </div>
  )
}
