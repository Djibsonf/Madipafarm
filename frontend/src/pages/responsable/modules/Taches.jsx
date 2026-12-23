import { patch } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import ModuleCrud from '../../../components/dash/ModuleCrud'
import {
  FILTRES_TACHE, STATUTS_TACHE, PRIORITES_TACHE, libelle, fmtDate, valeurOuTiret,
} from '../../../components/dash/libelles'

import { lireUtilisateur } from '../../../services/session'
import { isAdminUser } from '../../../utils/roles'

const REF_EMPLOYES = '/employes'
const optEmploye = (e) => `${e.prenom || ''} ${e.nom || ''}`.trim() || `#${e.id}`

const CHAMPS = [
  { nom: 'titre', label: 'Titre de la tâche', requis: true, maxLength: 150, placeholder: 'Ex : Nettoyage des installations' },
  { nom: 'description', label: 'Description du travail à effectuer', type: 'zone', rows: 3 },
  { nom: 'employeId', label: 'Employé affecté', type: 'ref', endpoint: REF_EMPLOYES, optionLabel: optEmploye },
  { nom: 'dateDebut', label: 'Date de début', type: 'date' },
  { nom: 'dateLimite', label: 'Date limite', type: 'date' },
  { nom: 'priorite', label: 'Priorité', type: 'select', options: PRIORITES_TACHE, defaut: 'MOYENNE' },
  { nom: 'statut', label: 'Statut', type: 'select', options: STATUTS_TACHE, defaut: 'A_FAIRE' },
  { nom: 'avancement', label: 'Avancement (%)', type: 'chiffres', defaut: '0', placeholder: '0 à 100' },
  { nom: 'observations', label: 'Observations', type: 'zone', rows: 2 },
]

export default function Taches() {
  const { montrer } = useToast()
  const admin = isAdminUser(lireUtilisateur())

  const changer = async (t, corps, message, recharger) => {
    try {
      await patch(`/taches/${t.id}/${corps === 'valider' ? 'valider' : 'statut'}`, corps === 'valider' ? undefined : corps)
      montrer(message)
      await recharger()
    } catch (err) {
      montrer(err.message, 'erreur')
    }
  }

  const colonnes = [
    {
      label: 'Tâche',
      rendu: (t) => (
        <div>
          <div className="fw">{t.titre}</div>
          <div className="muted">{valeurOuTiret(t.description)}</div>
        </div>
      ),
    },
    { label: 'Employé', rendu: (t) => (t.employeId ? `#${t.employeId}` : 'Non affectée') },
    { label: 'Début', rendu: (t) => fmtDate(t.dateDebut) },
    { label: 'Échéance', rendu: (t) => fmtDate(t.dateLimite) },
    { label: 'Priorité', rendu: (t) => (
      <span className={`dash-badge ${t.priorite === 'URGENTE' || t.priorite === 'HAUTE' ? 'tone-red' : t.priorite === 'BASSE' ? 'tone-grey' : 'tone-yellow'}`}>
        {libelle(PRIORITES_TACHE, t.priorite)}
      </span>
    ) },
    { label: 'Statut', rendu: (t) => (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span className={`dash-badge ${t.statut === 'TERMINEE' ? '' : t.statut === 'EN_COURS' ? 'tone-yellow' : 'tone-grey'}`}>{libelle(STATUTS_TACHE, t.statut)}</span>
        {t.enRetard && <span className="dash-badge tone-red">En retard</span>}
      </div>
    ) },
    { label: 'Avancement', rendu: (t) => (
      <div style={{ minWidth: 80 }}>
        <span>{t.avancement ?? 0} %</span>
        <div className="dash-progress"><div className="dash-progress-bar" style={{ width: `${Math.min(100, Number(t.avancement || 0))}%` }} /></div>
      </div>
    ) },
  ]

  const filtres = [{
    nom: 'etat',
    label: 'État',
    options: FILTRES_TACHE,
    valeur: (t) => (t.statut === 'TERMINEE' ? 'TERMINEE' : (t.enRetard ? 'EN_RETARD' : t.statut)),
  }]

  return (
    <div className="dash-page">
      <ModuleCrud
        titre="Tâches et interventions"
        endpoint="/taches"
        colonnes={colonnes}
        champs={CHAMPS}
        filtres={filtres}
        recherche={(t) => `${t.titre || ''} ${t.description || ''} ${t.observations || ''}`}
        libelleElement={(t) => t.titre}
        intituleBouton="Nouvelle tâche"
        titreModale="tâche"
        actionsLigne={(t, { recharger }) => (
          <>
            {t.statut === 'A_FAIRE' && (
              <button type="button" className="dash-btn-icone" title="Démarrer la tâche" aria-label={`Démarrer ${t.titre}`} onClick={() => changer(t, { statut: 'EN_COURS' }, 'Tâche démarrée.', recharger)}>
                <i className="bi bi-play-fill" aria-hidden="true" />
              </button>
            )}
            {t.statut !== 'TERMINEE' && (
              <button type="button" className="dash-btn-icone" title="Valider la tâche terminée" aria-label={`Valider ${t.titre}`} onClick={() => changer(t, 'valider', 'Tâche validée et terminée.', recharger)}>
                <i className="bi bi-check2-circle" aria-hidden="true" />
              </button>
            )}
            {admin && t.statut === 'TERMINEE' && (
              <span className="dash-badge tone-grey" title={`Validée par ${t.validePar || '—'}`}>Validée</span>
            )}
          </>
        )}
      />
    </div>
  )
}
