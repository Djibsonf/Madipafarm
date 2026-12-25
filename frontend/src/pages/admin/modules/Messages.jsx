import { useCallback, useEffect, useState } from 'react'
import { get, patch, del } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import DashModal, { Confirmation } from '../../../components/dash/DashModal'
import { Zone } from '../../../components/dash/DashForm'
import { fmtDateHeure, valeurOuTiret } from '../../../components/dash/libelles'
import Pagination, { usePagination } from '../../../components/dash/Pagination'

export default function Messages() {
  const { montrer } = useToast()
  const [liste, setListe] = useState([])
  const [chargement, setChargement] = useState(true)
  const [filtre, setFiltre] = useState('tous')
  const [cible, setCible] = useState(null)
  const [observations, setObservations] = useState('')
  const [aSupprimer, setASupprimer] = useState(null)
  const [envoi, setEnvoi] = useState(false)

  const charger = useCallback(async () => {
    setChargement(true)
    try {
      setListe(await get('/messages'))
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setChargement(false)
    }
  }, [montrer])

  useEffect(() => { charger() }, [charger])

  const ouvrir = (m) => { setCible(m); setObservations(m.observationsInternes || '') }

  const traiter = async (m, valeur) => {
    try {
      const maj = await patch(`/messages/${m.id}/traitement`, null, { params: { traite: valeur } })
      montrer(valeur ? 'Message marqué comme traité.' : 'Message remis en non traité.')
      setCible(maj)
      await charger()
    } catch (err) {
      montrer(err.message, 'erreur')
    }
  }

  const archiver = async (m, valeur) => {
    try {
      const maj = await patch(`/messages/${m.id}/archivage`, null, { params: { archive: valeur } })
      montrer(valeur ? 'Message archivé.' : 'Message désarchivé.')
      setCible(maj)
      await charger()
    } catch (err) {
      montrer(err.message, 'erreur')
    }
  }

  const enregistrerObservations = async (e) => {
    e.preventDefault()
    setEnvoi(true)
    try {
      const maj = await patch(`/messages/${cible.id}/observations`, { observations: observations.trim() || null })
      montrer('Observations enregistrées.')
      setCible(maj)
      await charger()
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setEnvoi(false)
    }
  }

  const supprimer = async () => {
    if (!aSupprimer) return
    setEnvoi(true)
    try {
      await del(`/messages/${aSupprimer.id}`)
      montrer('Message supprimé.')
      setASupprimer(null)
      if (cible?.id === aSupprimer.id) setCible(null)
      await charger()
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setEnvoi(false)
    }
  }

  const filtres = liste.filter((m) => {
    if (filtre === 'non-traites') return !m.traite
    if (filtre === 'traites') return m.traite
    if (filtre === 'archives') return m.archive
    return !m.archive
  })
  const { elements, ...pagination } = usePagination(filtres)

  return (
    <div className="dash-page">
      <section className="dash-panel">
        <div className="dash-panel-header">
          <h2 className="dash-panel-title">Messages</h2>
        </div>
        <div className="dash-toolbar">
          <select className="dash-select" value={filtre} onChange={(e) => setFiltre(e.target.value)} aria-label="Filtrer les messages">
            <option value="tous">Boîte de réception</option>
            <option value="non-traites">Non traités</option>
            <option value="traites">Traités</option>
            <option value="archives">Archivés</option>
          </select>
        </div>
        {chargement ? <p className="dash-empty">Chargement…</p> : filtres.length === 0 ? <p className="dash-empty">Aucun message.</p> : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead><tr><th>Expéditeur</th><th>Téléphone</th><th>Message</th><th>Date</th><th>État</th><th className="text-end">Actions</th></tr></thead>
              <tbody>
                {elements.map((m) => (
                  <tr key={m.id}>
                    <td className="fw">{m.nom}</td>
                    <td>{m.telephone}</td>
                    <td className="muted" style={{ maxWidth: 260 }}>{m.message}</td>
                    <td className="muted">{fmtDateHeure(m.createdAt)}</td>
                    <td>
                      <span className={`dash-badge ${m.traite ? '' : 'tone-yellow'}`}>{m.traite ? 'Traité' : 'Non traité'}</span>
                      {m.archive && <span className="dash-badge tone-grey" style={{ marginLeft: 6 }}>Archivé</span>}
                    </td>
                    <td>
                      <div className="dash-actions">
                        <button type="button" className="dash-btn-icone" title="Ouvrir" aria-label={`Ouvrir le message de ${m.nom}`} onClick={() => ouvrir(m)}><i className="bi bi-envelope-open" aria-hidden="true" /></button>
                        <button type="button" className="dash-btn-icone danger" title="Supprimer" aria-label={`Supprimer le message de ${m.nom}`} onClick={() => setASupprimer(m)}><i className="bi bi-trash" aria-hidden="true" /></button>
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

      {cible && (
        <DashModal title={`Message de ${cible.nom}`} onClose={() => setCible(null)} large>
          <div className="dash-detail">
            <div className="dash-detail-item"><span className="dash-detail-label">Nom</span><span className="dash-detail-valeur">{cible.nom}</span></div>
            <div className="dash-detail-item"><span className="dash-detail-label">Téléphone</span><span className="dash-detail-valeur">{cible.telephone}</span></div>
            <div className="dash-detail-item"><span className="dash-detail-label">E-mail</span><span className="dash-detail-valeur">{valeurOuTiret(cible.email)}</span></div>
            <div className="dash-detail-item"><span className="dash-detail-label">Date</span><span className="dash-detail-valeur">{fmtDateHeure(cible.createdAt)}</span></div>
            <div className="dash-detail-item span-2"><span className="dash-detail-label">Message</span><span className="dash-detail-valeur" style={{ whiteSpace: 'pre-wrap' }}>{cible.message}</span></div>
          </div>
          <form className="dash-form" onSubmit={enregistrerObservations}>
            <Zone label="Observations internes" name="observations" value={observations} onChange={(e) => setObservations(e.target.value)} rows={2} />
            <div className="dash-form-actions" style={{ marginTop: 4 }}>
              <button type="submit" className="dash-btn secondaire" disabled={envoi}>{envoi ? 'Enregistrement…' : 'Enregistrer les observations'}</button>
            </div>
          </form>
          <div className="dash-form-actions">
            <button type="button" className="dash-btn secondaire" onClick={() => traiter(cible, !cible.traite)}>
              <i className={`bi ${cible.traite ? 'bi-arrow-counterclockwise' : 'bi-check2'}`} aria-hidden="true" />
              {cible.traite ? 'Remettre non traité' : 'Marquer traité'}
            </button>
            <button type="button" className="dash-btn secondaire" onClick={() => archiver(cible, !cible.archive)}>
              <i className="bi bi-archive" aria-hidden="true" />{cible.archive ? 'Désarchiver' : 'Archiver'}
            </button>
            <button type="button" className="dash-btn" onClick={() => setCible(null)}>Fermer</button>
          </div>
        </DashModal>
      )}

      {aSupprimer && (
        <Confirmation
          titre="Supprimer le message"
          message={`Voulez-vous vraiment supprimer le message de « ${aSupprimer.nom} » ?`}
          onConfirm={supprimer}
          onCancel={() => setASupprimer(null)}
          enCours={envoi}
        />
      )}
    </div>
  )
}
