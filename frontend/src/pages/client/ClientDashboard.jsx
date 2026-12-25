import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { get } from '../../services/api'
import { CarteStat, Chargement } from '../admin/AdminDashboard'
import {
  STATUT_COMMANDE, STATUT_INSCRIPTION, libelle, tonStatut, fmtMontant, fmtDate, fmtDateHeure,
} from '../../components/dash/libelles'

export default function ClientDashboard() {
  const [data, setData] = useState(null)
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    get('/compte/tableau-de-bord')
      .then(setData)
      .catch((err) => setErreur(err.message))
  }, [])

  const stats = data?.statistiques || {}
  const commandes = (data?.commandes || []).slice(0, 5)
  const inscriptions = (data?.inscriptions || []).slice(0, 5)

  return (
    <Chargement erreur={erreur}>
      {data && (
        <div className="dash-page">
          <div className="dash-stats">
            <CarteStat
              label="Mes commandes"
              valeur={stats.commandes ?? 0}
              indice={`${stats.commandesEnCours ?? 0} en cours`}
              icone="bi-bag-check-fill"
            />
            <CarteStat
              label="En cours"
              valeur={stats.commandesEnCours ?? 0}
              indice="Commandes à confirmer ou livrer"
              icone="bi-hourglass-split"
              ton="tone-yellow"
            />
            <CarteStat
              label="Mes formations"
              valeur={stats.reservations ?? 0}
              indice={`${stats.reservationsActives ?? 0} active(s)`}
              icone="bi-calendar-check-fill"
            />
            <CarteStat
              label="Montant estimé"
              valeur={fmtMontant(stats.montantTotal ?? 0)}
              indice="Hors commandes annulées"
              icone="bi-cash-coin"
              ton="tone-yellow"
            />
          </div>

          <div className="dash-grid-2">
            <section className="dash-panel">
              <div className="dash-panel-header">
                <h2 className="dash-panel-title">Dernières commandes</h2>
                <Link className="dash-link" to="/compte/commandes">Tout voir</Link>
              </div>
              {commandes.length ? (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead><tr><th>Référence</th><th>Date</th><th>Total</th><th>Statut</th></tr></thead>
                    <tbody>
                      {commandes.map((c) => (
                        <tr key={c.id}>
                          <td className="fw">{c.reference}</td>
                          <td className="muted">{fmtDateHeure(c.createdAt)}</td>
                          <td>{fmtMontant(c.totalEstime)}</td>
                          <td><span className={`dash-badge ${tonStatut(c.statut)}`}>{libelle(STATUT_COMMANDE, c.statut)}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="compte-vide">
                  <p className="dash-empty">Aucune commande pour le moment.</p>
                  <Link className="dash-btn petit" to="/compte/commandes">Commander des produits</Link>
                </div>
              )}
            </section>

            <section className="dash-panel">
              <div className="dash-panel-header">
                <h2 className="dash-panel-title">Mes formations</h2>
                <Link className="dash-link" to="/compte/formations">Tout voir</Link>
              </div>
              {inscriptions.length ? (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead><tr><th>Référence</th><th>Formation</th><th>Début</th><th>Statut</th></tr></thead>
                    <tbody>
                      {inscriptions.map((i) => (
                        <tr key={i.id}>
                          <td className="fw">{i.reference}</td>
                          <td>{i.formation?.titre || '—'}</td>
                          <td className="muted">{fmtDate(i.formation?.dateDebut)}</td>
                          <td><span className={`dash-badge ${tonStatut(i.statut)}`}>{libelle(STATUT_INSCRIPTION, i.statut)}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="compte-vide">
                  <p className="dash-empty">Aucune inscription pour le moment.</p>
                  <Link className="dash-btn petit" to="/compte/formations">Voir les formations</Link>
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </Chargement>
  )
}
