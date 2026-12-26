import { useEffect, useState } from 'react'
import { get } from '../../services/api'
import { useToast } from '../../components/Toast'
import { Donut, Barres } from '../../components/dash/Charts'
import { STATUT_COMMANDE, STATUT_INSCRIPTION } from '../../components/dash/libelles'

const fmtDate = (v) => (v ? new Date(v).toLocaleString('fr-FR') : '—')
const fmtStatut = (v) => (v ? String(v).replace(/_/g, ' ').toLowerCase() : '—')
const fmtMontant = (v) => `${Number(v || 0).toLocaleString('fr-FR')} FCFA`
const fmtMois = (m) => {
  const d = new Date(`${m}-01T00:00:00`)
  return Number.isNaN(d.getTime()) ? m : d.toLocaleDateString('fr-FR', { month: 'short' })
}

const COULEURS_COMMANDE = {
  NOUVELLE: '#f5c518',
  CONFIRMEE: '#66a84a',
  LIVREE_RETIREE: '#14532d',
  ANNULEE: '#dc3545',
}
const COULEURS_INSCRIPTION = {
  EN_ATTENTE: '#f5c518',
  CONFIRMEE: '#2f7d32',
  TERMINEE: '#4f8fbf',
  ANNULEE: '#8a9a90',
}

const repartition = (compte = {}, statuts, couleurs) => statuts
  .map((s) => ({
    label: s.label,
    valeur: Number(compte?.[s.value] || 0),
    couleur: couleurs[s.value],
  }))

export const CarteStat = ({ label, valeur, indice, icone, ton = '' }) => (
  <div className={`dash-stat ${ton}`}>
    <div>
      <div className="dash-stat-label">{label}</div>
      <div className="dash-stat-value">{valeur}</div>
      {indice && <div className="dash-stat-hint">{indice}</div>}
    </div>
    <span className="dash-stat-icon">{typeof icone === 'string' ? <i className={`bi ${icone}`} aria-hidden="true" /> : icone}</span>
  </div>
)

export function Chargement({ erreur, children }) {
  if (erreur) return <div className="dash-page"><section className="dash-panel"><p className="dash-empty">{erreur}</p></section></div>
  if (!children) return <div className="dash-page"><section className="dash-panel"><p className="dash-empty">Chargement…</p></section></div>
  return children
}

export default function AdminDashboard() {
  const [data, setData] = useState(null)
  const [erreur, setErreur] = useState('')
  const { montrer } = useToast()

  useEffect(() => {
    get('/dashboard')
      .then(setData)
      .catch((err) => { setErreur(err.message); montrer(err.message, 'erreur') })
  }, [montrer])

  const parStatutCommandes = repartition(data?.commandesParStatut, STATUT_COMMANDE, COULEURS_COMMANDE)
  const parStatutInscriptions = repartition(data?.inscriptionsParStatut, STATUT_INSCRIPTION, COULEURS_INSCRIPTION)
  const evolutionCommandes = (data?.evolutionCommandes || []).map((m) => ({
    label: fmtMois(m.mois),
    valeur: Number(m.total || 0),
  }))
  const evolutionInscriptions = (data?.evolutionInscriptions || []).map((m) => ({
    label: fmtMois(m.mois),
    valeur: Number(m.total || 0),
  }))

  return (
    <Chargement erreur={erreur}>
      {data && (
        <div className="dash-page">
          <div className="dash-stats">
            <CarteStat label="Clients" valeur={data.totalClients} icone="bi-people-fill" />
            <CarteStat label="Produits" valeur={data.totalProduits} icone="bi-box-seam-fill" />
            <CarteStat label="Commandes" valeur={data.totalCommandes} indice={`${data.commandesEnAttente} en attente`} icone="bi-bag-check-fill" />
            <CarteStat label="Ventes estimées" valeur={fmtMontant(data.commandesAnnuellesValidees)} icone="bi-cash-coin" ton="tone-yellow" />
            <CarteStat label="Formations publiées" valeur={data.formationsPubliees} indice={`${data.placesDisponibles} places disponibles`} icone="bi-journal-bookmark-fill" />
            <CarteStat label="Inscriptions" valeur={data.totalInscriptions} indice={`${data.inscriptionsEnAttente} en attente`} icone="bi-mortarboard-fill" />
            <CarteStat label="Notifications non lues" valeur={data.notificationsNonLues} icone="bi-bell-fill" />
          </div>

          <div className="dash-grid-2">
            <section className="dash-panel">
              <div className="dash-panel-header"><h2 className="dash-panel-title">Commandes par statut</h2></div>
              <Donut donnees={parStatutCommandes} legendeCentre="commandes" titre="Répartition des commandes par statut" />
            </section>
            <section className="dash-panel">
              <div className="dash-panel-header"><h2 className="dash-panel-title">Inscriptions par statut</h2></div>
              <Donut donnees={parStatutInscriptions} legendeCentre="inscriptions" titre="Répartition des inscriptions par statut" />
            </section>
          </div>

          <div className="dash-grid-2">
            <section className="dash-panel">
              <div className="dash-panel-header"><h2 className="dash-panel-title">Évolution des commandes (6 mois)</h2></div>
              <Barres donnees={evolutionCommandes} couleur="#2f7d32" titre="Nombre de commandes par mois" />
            </section>
            <section className="dash-panel">
              <div className="dash-panel-header"><h2 className="dash-panel-title">Évolution des inscriptions (6 mois)</h2></div>
              <Barres donnees={evolutionInscriptions} couleur="#66a84a" titre="Nombre d’inscriptions par mois" />
            </section>
          </div>

          <div className="dash-grid-2">
            <section className="dash-panel">
              <div className="dash-panel-header"><h2 className="dash-panel-title">Dernières commandes</h2></div>
              {data.dernieresCommandes?.length ? (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead><tr><th>Référence</th><th>Client</th><th>Statut</th><th>Total</th><th>Date</th></tr></thead>
                    <tbody>
                      {data.dernieresCommandes.map((c) => (
                        <tr key={c.id}>
                          <td className="fw">{c.reference}</td>
                          <td>{c.nomClient}</td>
                          <td><span className="dash-badge">{fmtStatut(c.statut)}</span></td>
                          <td>{fmtMontant(c.totalEstime)}</td>
                          <td className="muted">{fmtDate(c.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : <p className="dash-empty">Aucune commande pour le moment.</p>}
            </section>

            <section className="dash-panel">
              <div className="dash-panel-header"><h2 className="dash-panel-title">Dernières inscriptions</h2></div>
              {data.dernieresInscriptions?.length ? (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead><tr><th>Référence</th><th>Participant</th><th>Formation</th><th>Statut</th></tr></thead>
                    <tbody>
                      {data.dernieresInscriptions.map((i) => (
                        <tr key={i.id}>
                          <td className="fw">{i.reference}</td>
                          <td>{i.nom}</td>
                          <td>{i.formation}</td>
                          <td><span className="dash-badge">{fmtStatut(i.statut)}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : <p className="dash-empty">Aucune inscription pour le moment.</p>}
            </section>
          </div>
        </div>
      )}
    </Chargement>
  )
}
