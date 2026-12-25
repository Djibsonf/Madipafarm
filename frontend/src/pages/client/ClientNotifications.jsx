import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { get } from '../../services/api'
import { useToast } from '../../components/Toast'
import Pagination, { usePagination } from '../../components/dash/Pagination'
import { fmtDateHeure } from '../../components/dash/libelles'

const ICONES = { commande: 'bi-bag-check-fill', reservation: 'bi-calendar-check-fill' }

export default function ClientNotifications() {
  const { montrer } = useToast()
  const [notifications, setNotifications] = useState([])
  const [chargement, setChargement] = useState(true)

  useEffect(() => {
    get('/compte/tableau-de-bord')
      .then((data) => setNotifications(data?.notifications || []))
      .catch((err) => montrer(err.message, 'erreur'))
      .finally(() => setChargement(false))
  }, [montrer])

  const { elements, ...pagination } = usePagination(notifications)

  return (
    <div className="dash-page">
      <section className="dash-panel">
        <div className="dash-panel-header">
          <h2 className="dash-panel-title">Notifications</h2>
          <span className="dash-pagination-info">{notifications.length} notification{notifications.length > 1 ? 's' : ''}</span>
        </div>
        {chargement ? (
          <p className="dash-empty">Chargement…</p>
        ) : notifications.length === 0 ? (
          <p className="dash-empty">Aucune notification pour le moment.</p>
        ) : (
          <>
            <div className="compte-notif-liste">
              {elements.map((n) => (
                <Link className="compte-notif-item" to={n.lien || '/compte'} key={n.id}>
                  <span className={`compte-notif-icone ${n.type === 'reservation' ? 'reservation' : ''}`}>
                    <i className={`bi ${ICONES[n.type] || 'bi-bell-fill'}`} aria-hidden="true" />
                  </span>
                  <span className="compte-notif-corps">
                    <b>{n.titre}</b>
                    <span>{n.message}</span>
                  </span>
                  <span className="compte-notif-date">{fmtDateHeure(n.date)}</span>
                </Link>
              ))}
            </div>
            <Pagination {...pagination} />
          </>
        )}
      </section>
    </div>
  )
}
