import { Link, useOutletContext } from 'react-router-dom'

export default function ClientDashboard() {
  const { user } = useOutletContext() || {}
  const prenom = user?.prenom || user?.nom || ''

  return (
    <div className="dash-page">
      <section className="dash-panel">
        <div className="dash-panel-header">
          <h2 className="dash-panel-title">Bienvenue{prenom ? ` ${prenom}` : ''} 👋</h2>
        </div>
        <p className="dash-empty">
          Retrouvez ici vos commandes, vos réservations de formations et vos notifications.
        </p>
      </section>

      <div className="dash-stats" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
        <Link className="dash-stat" to="/compte/commandes" style={{ textDecoration: 'none' }}>
          <div>
            <div className="dash-stat-label">Mes commandes</div>
            <div className="dash-stat-value"><i className="bi bi-bag-check-fill" aria-hidden="true" /></div>
            <div className="dash-stat-hint">Suivre l’état de vos commandes de produits</div>
          </div>
          <span className="dash-stat-icon"><i className="bi bi-arrow-right" aria-hidden="true" /></span>
        </Link>
        <Link className="dash-stat" to="/compte/reservations" style={{ textDecoration: 'none' }}>
          <div>
            <div className="dash-stat-label">Mes réservations</div>
            <div className="dash-stat-value"><i className="bi bi-calendar-check-fill" aria-hidden="true" /></div>
            <div className="dash-stat-hint">Voir vos inscriptions aux formations</div>
          </div>
          <span className="dash-stat-icon"><i className="bi bi-arrow-right" aria-hidden="true" /></span>
        </Link>
      </div>
    </div>
  )
}
