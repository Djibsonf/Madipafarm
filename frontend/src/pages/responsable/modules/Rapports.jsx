import { useCallback, useEffect, useState } from 'react'
import { api, get } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import { RAPPORTS_EXPLOITATION } from '../../../components/dash/libelles'
import Pagination, { usePagination } from '../../../components/dash/Pagination'

const fmtValeur = (v) => {
  if (v === null || v === undefined || v === '') return ''
  if (typeof v === 'object') return JSON.stringify(v)
  return String(v)
}

export default function Rapports() {
  const { montrer } = useToast()
  const [type, setType] = useState('cheptel')
  const [debut, setDebut] = useState('')
  const [fin, setFin] = useState('')
  const [data, setData] = useState(null)
  const [chargement, setChargement] = useState(false)
  const [exportEnCours, setExportEnCours] = useState('')

  const params = useCallback(() => {
    const p = {}
    if (debut) p.debut = debut
    if (fin) p.fin = fin
    return p
  }, [debut, fin])

  const charger = useCallback(async () => {
    setChargement(true)
    try {
      setData(await get(`/exploitation/rapports/${type}`, { params: params() }))
    } catch (err) {
      montrer(err.message, 'erreur')
      setData(null)
    } finally {
      setChargement(false)
    }
  }, [type, params, montrer])

  useEffect(() => { charger() }, [charger])
  const { elements, ...pagination } = usePagination(data?.lignes || [])

  const exporter = async (format) => {
    setExportEnCours(format)
    try {
      const contenu = await api.get(`/exploitation/rapports/${type}/${format}`, {
        params: params(),
        responseType: 'blob',
      })
      const blob = new Blob([contenu], {
        type: format === 'pdf'
          ? 'application/pdf'
          : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `rapport-${type}.${format === 'pdf' ? 'pdf' : 'xlsx'}`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
      montrer(`Rapport ${format.toUpperCase()} téléchargé.`)
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setExportEnCours('')
    }
  }

  return (
    <div className="dash-page">
      <section className="dash-panel">
        <div className="dash-panel-header">
          <h2 className="dash-panel-title">Rapports de l’exploitation</h2>
          <div className="dash-actions">
            <button type="button" className="dash-btn secondaire petit" onClick={() => exporter('pdf')} disabled={!!exportEnCours}>
              <i className="bi bi-file-earmark-pdf" aria-hidden="true" />{exportEnCours === 'pdf' ? 'Export…' : 'Exporter PDF'}
            </button>
            <button type="button" className="dash-btn secondaire petit" onClick={() => exporter('excel')} disabled={!!exportEnCours}>
              <i className="bi bi-file-earmark-excel" aria-hidden="true" />{exportEnCours === 'excel' ? 'Export…' : 'Exporter Excel'}
            </button>
          </div>
        </div>
        <div className="dash-toolbar dash-filtres-ligne">
          <div className="dash-field">
            <label className="dash-label" htmlFor="rapport-type">Type de rapport</label>
            <select id="rapport-type" className="dash-control dash-select" value={type} onChange={(e) => setType(e.target.value)}>
              {RAPPORTS_EXPLOITATION.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </div>
          <div className="dash-field">
            <label className="dash-label" htmlFor="rapport-debut">Du</label>
            <input id="rapport-debut" type="date" className="dash-control dash-select" value={debut} onChange={(e) => setDebut(e.target.value)} />
          </div>
          <div className="dash-field">
            <label className="dash-label" htmlFor="rapport-fin">Au</label>
            <input id="rapport-fin" type="date" className="dash-control dash-select" value={fin} onChange={(e) => setFin(e.target.value)} />
          </div>
          <button type="button" className="dash-btn" onClick={charger} disabled={chargement}>
            <i className="bi bi-arrow-clockwise" aria-hidden="true" />{chargement ? 'Chargement…' : 'Actualiser'}
          </button>
        </div>

        {!data ? (
          <p className="dash-empty">{chargement ? 'Chargement…' : 'Aucune donnée.'}</p>
        ) : (
          <>
            <p className="dash-sous-titre">{data.titre} · {data.lignes?.length || 0} ligne(s)</p>
            {data.lignes?.length ? (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead>
                    <tr>{data.colonnes?.map((c) => <th key={c}>{c}</th>)}</tr>
                  </thead>
                  <tbody>
                    {elements.map((ligne, i) => (
                      <tr key={i}>
                        {ligne.map((v, j) => <td key={j}>{fmtValeur(v) || '—'}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <p className="dash-empty">Aucune donnée sur la période choisie.</p>}
            <Pagination {...pagination} />
          </>
        )}
      </section>
    </div>
  )
}
