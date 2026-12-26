import { useCallback, useEffect, useState } from 'react'
import { get, patch, del } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import DashModal, { Confirmation } from '../../../components/dash/DashModal'
import LienWhatsapp from '../../../components/dash/LienWhatsapp'
import { STATUT_COMMANDE, fmtDateHeure, fmtMontant } from '../../../components/dash/libelles'
import Pagination, { usePagination } from '../../../components/dash/Pagination'
import { messageCommande } from '../../../utils/whatsapp'
import CommandesDetail from './CommandesDetail'
import CommandesCreation from './CommandesCreation'

export default function Commandes() {
  const { montrer } = useToast()
  const [liste, setListe] = useState([])
  const [produits, setProduits] = useState([])
  const [chargement, setChargement] = useState(true)
  const [filtre, setFiltre] = useState('')
  const [cible, setCible] = useState(null)
  const [modal, setModal] = useState(null)
  const [aSupprimer, setASupprimer] = useState(null)
  const [envoi, setEnvoi] = useState(false)

  const charger = useCallback(async () => {
    setChargement(true)
    try {
      const [cmds, prods] = await Promise.all([get('/commandes'), get('/produits')])
      setListe(cmds)
      setProduits(prods)
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setChargement(false)
    }
  }, [montrer])

  useEffect(() => { charger() }, [charger])

  const changerStatut = async (c, statut) => {
    try {
      const maj = await patch(`/commandes/${c.id}/statut`, null, { params: { statut } })
      montrer('Statut mis à jour.')
      if (cible?.id === c.id) setCible(maj)
      await charger()
    } catch (err) {
      montrer(err.message, 'erreur')
    }
  }

  const supprimer = async () => {
    if (!aSupprimer) return
    setEnvoi(true)
    try {
      await del(`/commandes/${aSupprimer.id}`)
      montrer('Commande supprimée.')
      setASupprimer(null)
      if (cible?.id === aSupprimer.id) setCible(null)
      await charger()
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setEnvoi(false)
    }
  }

  const filtres = liste.filter((c) => !filtre || c.statut === filtre)
  const { elements, ...pagination } = usePagination(filtres)

  return (
    <div className="dash-page">
      <section className="dash-panel">
        <div className="dash-panel-header">
          <h2 className="dash-panel-title">Commandes</h2>
          <button type="button" className="dash-btn" onClick={() => setModal('creation')}>
            <i className="bi bi-plus-lg" aria-hidden="true" />Nouvelle commande
          </button>
        </div>
        <div className="dash-toolbar">
          <select className="dash-select" value={filtre} onChange={(e) => setFiltre(e.target.value)} aria-label="Filtrer par statut">
            <option value="">Tous les statuts</option>
            {STATUT_COMMANDE.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
        {chargement ? <p className="dash-empty">Chargement…</p> : filtres.length === 0 ? <p className="dash-empty">Aucune commande.</p> : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead><tr><th>Référence</th><th>Client</th><th>Téléphone</th><th>Total</th><th>Date</th><th>Statut</th><th className="text-end">Actions</th></tr></thead>
              <tbody>
                {elements.map((c) => (
                  <tr key={c.id}>
                    <td className="fw">{c.reference}{c.manuelle && <span className="dash-badge tone-grey" style={{ marginLeft: 6 }}>Manuelle</span>}</td>
                    <td>{c.nomComplet || c.nomClient}</td>
                    <td>{c.telephoneClient}</td>
                    <td>{fmtMontant(c.totalEstime)}</td>
                    <td className="muted">{fmtDateHeure(c.createdAt)}</td>
                    <td>
                      <select
                        className="dash-select"
                        style={{ minWidth: 150, minHeight: 34, padding: '4px 8px', fontSize: '.78rem' }}
                        value={c.statut}
                        aria-label={`Statut de ${c.reference}`}
                        onChange={(e) => changerStatut(c, e.target.value)}
                      >
                        {STATUT_COMMANDE.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                      </select>
                    </td>
                    <td>
                      <div className="dash-actions">
                        <LienWhatsapp telephone={c.telephoneClient} message={messageCommande(c)} libelle="" petit titre={`WhatsApp ${c.reference}`} />
                        <button type="button" className="dash-btn-icone" title="Détails" aria-label={`Détails de ${c.reference}`} onClick={() => setCible(c)}><i className="bi bi-eye" aria-hidden="true" /></button>
                        {c.statut === 'ANNULEE' && (
                          <button type="button" className="dash-btn-icone danger" title="Supprimer" aria-label={`Supprimer ${c.reference}`} onClick={() => setASupprimer(c)}><i className="bi bi-trash" aria-hidden="true" /></button>
                        )}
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

      {modal === 'creation' && (
        <CommandesCreation
          produits={produits}
          montrer={montrer}
          onClose={() => setModal(null)}
          onCree={async () => { setModal(null); await charger() }}
        />
      )}

      {cible && (
        <CommandesDetail
          commande={cible}
          onClose={() => setCible(null)}
          onStatut={changerStatut}
        />
      )}

      {aSupprimer && (
        <Confirmation
          titre="Supprimer la commande"
          message={`Voulez-vous vraiment supprimer la commande ${aSupprimer.reference} ? Cette action est irréversible.`}
          onConfirm={supprimer}
          onCancel={() => setASupprimer(null)}
          enCours={envoi}
        />
      )}
    </div>
  )
}
