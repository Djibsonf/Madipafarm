import { useState } from 'react'
import { get } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import DashModal from '../../../components/dash/DashModal'
import ModuleCrud from '../../../components/dash/ModuleCrud'
import { libelle, fmtDate, valeurOuTiret } from '../../../components/dash/libelles'

const STATUTS_TACHE = [
  { value: 'A_FAIRE', label: 'À faire' },
  { value: 'EN_COURS', label: 'En cours' },
  { value: 'TERMINEE', label: 'Terminée' },
]

export default function Employes() {
  const { montrer } = useToast()
  const [histo, setHisto] = useState(null)

  const ouvrirHistorique = async (e) => {
    try {
      setHisto({ titre: `Historique — ${[e.prenom, e.nom].filter(Boolean).join(' ')}`, data: await get(`/employes/${e.id}/historique`) })
    } catch (err) {
      montrer(err.message, 'erreur')
    }
  }

  const colonnes = [
    { label: 'Employé', rendu: (e) => <div><div className="fw">{[e.prenom, e.nom].filter(Boolean).join(' ')}</div><div className="muted">{valeurOuTiret(e.email)}</div></div> },
    { label: 'Fonction', rendu: (e) => valeurOuTiret(e.fonction) },
    { label: 'Affectation', rendu: (e) => valeurOuTiret(e.affectation) },
    { label: 'Téléphone', rendu: (e) => valeurOuTiret(e.telephone) },
    { label: 'Tâches', rendu: (e) => `${e.tachesTerminees ?? 0} / ${e.tachesTotal ?? 0} terminée(s)` },
    { label: 'Retard', rendu: (e) => (e.tachesEnRetard > 0 ? <span className="dash-badge tone-red">{e.tachesEnRetard} en retard</span> : <span className="dash-badge">Aucun</span>) },
  ]

  const d = histo?.data

  return (
    <div className="dash-page">
      <ModuleCrud
        titre="Employés de l’exploitation"
        endpoint="/employes"
        colonnes={colonnes}
        edition={false}
        suppression={false}
        boutonCreation={false}
        recherche={(e) => `${e.nom || ''} ${e.prenom || ''} ${e.fonction || ''} ${e.affectation || ''} ${e.email || ''}`}
        actionsLigne={(e) => (
          <button type="button" className="dash-btn-icone" title="Historique des tâches" aria-label={`Historique de ${e.nom}`} onClick={() => ouvrirHistorique(e)}>
            <i className="bi bi-clock-history" aria-hidden="true" />
          </button>
        )}
      />
      <p className="dash-sous-titre">La création des comptes et la gestion des rôles restent réservées à l’administrateur.</p>

      {histo && d && (
        <DashModal title={histo.titre} onClose={() => setHisto(null)} large>
          <div className="dash-detail">
            <div className="dash-detail-item"><span className="dash-detail-label">Fonction</span><span className="dash-detail-valeur">{valeurOuTiret(d.employe?.fonction)}</span></div>
            <div className="dash-detail-item"><span className="dash-detail-label">Affectation</span><span className="dash-detail-valeur">{valeurOuTiret(d.employe?.affectation)}</span></div>
          </div>
          <h3 className="dash-bloc-titre">Tâches ({d.taches?.length || 0})</h3>
          {d.taches?.length ? (
            <ul className="dash-historique-liste">
              {d.taches.map((t) => (
                <li key={t.id}>{t.titre} — {libelle(STATUTS_TACHE, t.statut)} — échéance {fmtDate(t.dateLimite)} — avancement {t.avancement ?? 0} %{t.observations ? ` — ${t.observations}` : ''}</li>
              ))}
            </ul>
          ) : <p className="dash-empty">Aucune tâche affectée.</p>}
        </DashModal>
      )}
    </div>
  )
}
