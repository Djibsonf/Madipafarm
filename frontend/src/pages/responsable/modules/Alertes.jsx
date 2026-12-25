import { useCallback, useEffect, useState } from 'react'
import { get } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import { fmtDate, tonNiveau } from '../../../components/dash/libelles'
import Pagination, { usePagination } from '../../../components/dash/Pagination'

export default function Alertes() {
  const { montrer } = useToast()
  const [liste, setListe] = useState([])
  const [chargement, setChargement] = useState(true)
  const [filtre, setFiltre] = useState('')

  const charger = useCallback(async () => {
    setChargement(true)
    try {
      const data = await get('/exploitation/alertes')
      setListe(Array.isArray(data) ? data : [])
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setChargement(false)
    }
  }, [montrer])

  useEffect(() => { charger() }, [charger])

  const visibles = liste.filter((a) => !filtre || a.niveau === filtre)
  const { elements, ...pagination } = usePagination(visibles)

  return (
    <div className="dash-page">
      <section className="dash-panel">
        <div className="dash-panel-header">
          <h2 className="dash-panel-title">Alertes et interventions</h2>
          <button type="button" className="dash-btn secondaire petit" onClick={charger} disabled={chargement}>
            <i className="bi bi-arrow-clockwise" aria-hidden="true" />Actualiser
          </button>
        </div>
        <div className="dash-toolbar">
          <select className="dash-select" aria-label="Niveau" value={filtre} onChange={(e) => setFiltre(e.target.value)}>
            <option value="">Tous les niveaux</option>
            <option value="CRITIQUE">Critique</option>
            <option value="AVERTISSEMENT">Avertissement</option>
            <option value="INFO">Info</option>
          </select>
        </div>
        {chargement ? <p className="dash-empty">Chargement…</p> : visibles.length === 0 ? (
          <p className="dash-empty">Aucune alerte pour le moment.</p>
        ) : (
          <div className="dash-alert-list">
            {elements.map((a, i) => (
              <div key={`${a.entite}-${a.entiteId}-${i}`} className={`dash-alert-item ${a.niveau}`}>
                <div className="dash-alert-titre">
                  <span className={`dash-badge ${tonNiveau(a.niveau)}`}>{a.niveau === 'CRITIQUE' ? 'Critique' : a.niveau === 'AVERTISSEMENT' ? 'Avertissement' : 'Info'}</span>
                  {a.titre}
                </div>
                <p className="dash-alert-msg">{a.message}</p>
                <div className="dash-alert-meta">{a.categorie} · {fmtDate(a.date)}</div>
              </div>
            ))}
          </div>
        )}
        <Pagination {...pagination} />
      </section>
    </div>
  )
}
