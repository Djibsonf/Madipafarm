import { useCallback, useEffect, useState } from 'react'
import { get } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import { ENTITES_EXPLOITATION, fmtDateHeure } from '../../../components/dash/libelles'
import Pagination, { usePagination } from '../../../components/dash/Pagination'

export default function Historique() {
  const { montrer } = useToast()
  const [liste, setListe] = useState([])
  const [chargement, setChargement] = useState(true)
  const [utilisateur, setUtilisateur] = useState('')
  const [entite, setEntite] = useState('')
  const [debut, setDebut] = useState('')
  const [fin, setFin] = useState('')

  const charger = useCallback(async () => {
    setChargement(true)
    try {
      const params = {}
      if (utilisateur.trim()) params.utilisateur = utilisateur.trim()
      if (entite) params.entite = entite
      if (debut) params.debut = `${debut}T00:00:00`
      if (fin) params.fin = `${fin}T23:59:59`
      const data = await get('/exploitation/historique', { params })
      setListe(Array.isArray(data) ? data : [])
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setChargement(false)
    }
  }, [utilisateur, entite, debut, fin, montrer])

  useEffect(() => { charger() }, [charger])
  const { elements, ...pagination } = usePagination(liste)

  return (
    <div className="dash-page">
      <section className="dash-panel">
        <div className="dash-panel-header"><h2 className="dash-panel-title">Historique des opérations</h2></div>
        <div className="dash-toolbar">
          <div className="dash-input">
            <i className="bi bi-person" aria-hidden="true" />
            <input className="dash-control" placeholder="Utilisateur…" value={utilisateur} onChange={(e) => setUtilisateur(e.target.value)} />
          </div>
          <select className="dash-select" aria-label="Entité" value={entite} onChange={(e) => setEntite(e.target.value)}>
            <option value="">Toutes les entités</option>
            {ENTITES_EXPLOITATION.map((e) => <option key={e.value} value={e.value}>{e.label}</option>)}
          </select>
          <div className="dash-input">
            <i className="bi bi-calendar3" aria-hidden="true" />
            <input type="date" className="dash-control" aria-label="Du" value={debut} onChange={(e) => setDebut(e.target.value)} />
          </div>
          <div className="dash-input">
            <i className="bi bi-calendar3" aria-hidden="true" />
            <input type="date" className="dash-control" aria-label="Au" value={fin} onChange={(e) => setFin(e.target.value)} />
          </div>
        </div>
        {chargement ? <p className="dash-empty">Chargement…</p> : liste.length === 0 ? (
          <p className="dash-empty">Aucune opération enregistrée pour ces critères.</p>
        ) : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead><tr><th>Date et heure</th><th>Utilisateur</th><th>Action</th><th>Entité</th><th>Données concernées</th></tr></thead>
              <tbody>
                {elements.map((h) => (
                  <tr key={h.id}>
                    <td className="muted">{fmtDateHeure(h.date)}</td>
                    <td className="fw">{h.acteur}</td>
                    <td><span className="dash-badge">{h.action}</span></td>
                    <td>{h.entite}{h.entiteId ? ` #${h.entiteId}` : ''}</td>
                    <td>{h.details || '—'}</td>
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
