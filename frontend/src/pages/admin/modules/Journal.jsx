import { useCallback, useEffect, useState } from 'react'
import { get } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import { fmtDateHeure, valeurOuTiret } from '../../../components/dash/libelles'
import Pagination, { usePagination } from '../../../components/dash/Pagination'

export default function Journal() {
  const { montrer } = useToast()
  const [liste, setListe] = useState([])
  const [chargement, setChargement] = useState(true)
  const [recherche, setRecherche] = useState('')

  const charger = useCallback(async (q = '') => {
    setChargement(true)
    try {
      setListe(await get('/journal', { params: q ? { recherche: q } : {} }))
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setChargement(false)
    }
  }, [montrer])

  useEffect(() => { charger() }, [charger])

  const rechercher = (e) => {
    e.preventDefault()
    charger(recherche.trim())
  }
  const { elements, ...pagination } = usePagination(liste)

  return (
    <div className="dash-page">
      <section className="dash-panel">
        <div className="dash-panel-header">
          <h2 className="dash-panel-title">Journal des actions</h2>
        </div>
        <form className="dash-toolbar" onSubmit={rechercher}>
          <div className="dash-input">
            <i className="bi bi-search" aria-hidden="true" />
            <input className="dash-control" placeholder="Action ou entité…" value={recherche} onChange={(e) => setRecherche(e.target.value)} />
          </div>
          <button type="submit" className="dash-btn secondaire">Rechercher</button>
        </form>
        {chargement ? <p className="dash-empty">Chargement…</p> : liste.length === 0 ? <p className="dash-empty">Aucune action enregistrée.</p> : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead><tr><th>Date</th><th>Acteur</th><th>Action</th><th>Entité</th><th>Détails</th></tr></thead>
              <tbody>
                {elements.map((j) => (
                  <tr key={j.id}>
                    <td className="muted">{fmtDateHeure(j.createdAt)}</td>
                    <td className="fw">{valeurOuTiret(j.acteur)}</td>
                    <td><span className="dash-badge tone-grey">{valeurOuTiret(j.action)}</span></td>
                    <td>{valeurOuTiret(j.entite)}{j.entiteId ? ` #${j.entiteId}` : ''}</td>
                    <td className="muted" style={{ maxWidth: 320 }}>{valeurOuTiret(j.details)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination {...pagination} />
      </section>
    </div>
  )
}
