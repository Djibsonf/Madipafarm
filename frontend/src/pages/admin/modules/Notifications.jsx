import { useCallback, useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { get, patch, del } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import { Confirmation } from '../../../components/dash/DashModal'
import { fmtDateHeure, valeurOuTiret } from '../../../components/dash/libelles'
import Pagination, { usePagination } from '../../../components/dash/Pagination'

const annoncer = () => window.dispatchEvent(new Event('madipafarm:notifications'))

export default function Notifications() {
  const { montrer } = useToast()
  const { refreshUnread } = useOutletContext() || {}
  const [liste, setListe] = useState([])
  const [chargement, setChargement] = useState(true)
  const [aSupprimer, setASupprimer] = useState(null)
  const [envoi, setEnvoi] = useState(false)

  const charger = useCallback(async () => {
    setChargement(true)
    try {
      setListe(await get('/notifications'))
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setChargement(false)
    }
  }, [montrer])

  useEffect(() => { charger() }, [charger])

  const apres = () => {
    annoncer()
    refreshUnread?.()
  }

  const marquerLue = async (n) => {
    try {
      await patch(`/notifications/${n.id}/lue`)
      await charger()
      apres()
    } catch (err) {
      montrer(err.message, 'erreur')
    }
  }

  const toutLire = async () => {
    try {
      await patch('/notifications/tout-lire')
      montrer('Toutes les notifications sont lues.')
      await charger()
      apres()
    } catch (err) {
      montrer(err.message, 'erreur')
    }
  }

  const supprimer = async () => {
    if (!aSupprimer) return
    setEnvoi(true)
    try {
      await del(`/notifications/${aSupprimer.id}`)
      montrer('Notification supprimée.')
      setASupprimer(null)
      await charger()
      apres()
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setEnvoi(false)
    }
  }

  const nonLues = liste.filter((n) => !n.lue).length
  const { elements, ...pagination } = usePagination(liste)

  return (
    <div className="dash-page">
      <section className="dash-panel">
        <div className="dash-panel-header">
          <h2 className="dash-panel-title">Notifications {nonLues > 0 ? `(${nonLues} non lue${nonLues > 1 ? 's' : ''})` : ''}</h2>
          <button type="button" className="dash-btn secondaire" onClick={toutLire} disabled={nonLues === 0}>
            <i className="bi bi-check2-all" aria-hidden="true" />Tout marquer comme lu
          </button>
        </div>
        {chargement ? <p className="dash-empty">Chargement…</p> : liste.length === 0 ? <p className="dash-empty">Aucune notification.</p> : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead><tr><th>Titre</th><th>Message</th><th>Date</th><th>État</th><th className="text-end">Actions</th></tr></thead>
              <tbody>
                {elements.map((n) => (
                  <tr key={n.id}>
                    <td className="fw">{valeurOuTiret(n.titre)}</td>
                    <td className="muted" style={{ maxWidth: 320 }}>{valeurOuTiret(n.message)}</td>
                    <td className="muted">{fmtDateHeure(n.createdAt)}</td>
                    <td><span className={`dash-badge ${n.lue ? 'tone-grey' : 'tone-yellow'}`}>{n.lue ? 'Lue' : 'Non lue'}</span></td>
                    <td>
                      <div className="dash-actions">
                        {!n.lue && <button type="button" className="dash-btn-icone" title="Marquer comme lue" aria-label={`Marquer « ${n.titre} » comme lue`} onClick={() => marquerLue(n)}><i className="bi bi-check2" aria-hidden="true" /></button>}
                        <button type="button" className="dash-btn-icone danger" title="Supprimer" aria-label={`Supprimer « ${n.titre} »`} onClick={() => setASupprimer(n)}><i className="bi bi-trash" aria-hidden="true" /></button>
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

      {aSupprimer && (
        <Confirmation
          titre="Supprimer la notification"
          message={`Voulez-vous vraiment supprimer « ${aSupprimer.titre} » ?`}
          onConfirm={supprimer}
          onCancel={() => setASupprimer(null)}
          enCours={envoi}
        />
      )}
    </div>
  )
}
