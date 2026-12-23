import { patch } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import ModuleCrud from '../../../components/dash/ModuleCrud'
import { TYPES_SANTE, libelle, fmtDate, valeurOuTiret } from '../../../components/dash/libelles'

const REF_ANIMAUX = '/animaux'
const optAnimal = (a) => `${a.identifiant}${a.nom ? ` — ${a.nom}` : ''}`

const CHAMPS = [
  { nom: 'type', label: 'Type d’événement', type: 'select', options: TYPES_SANTE, requis: true, defaut: 'MALADIE' },
  { nom: 'animalId', label: 'Animal concerné', type: 'ref', endpoint: REF_ANIMAUX, optionLabel: optAnimal, aide: 'Laisser vide si le suivi concerne un lot.' },
  { nom: 'lot', label: 'Lot concerné', maxLength: 60, placeholder: 'Ex : LOT-VOL-01' },
  { nom: 'dateEvenement', label: 'Date de l’événement', type: 'date', requis: true },
  { nom: 'maladie', label: 'Maladie déclarée', maxLength: 150 },
  { nom: 'symptomes', label: 'Symptômes observés', type: 'zone', rows: 2 },
  { nom: 'medicament', label: 'Médicament utilisé', maxLength: 150 },
  { nom: 'dose', label: 'Dose administrée', maxLength: 80, placeholder: 'Ex : 5 ml / 50 kg' },
  { nom: 'veterinaire', label: 'Vétérinaire ou agent intervenant', maxLength: 150 },
  { nom: 'dateRappel', label: 'Prochain rappel (vaccination / traitement)', type: 'date', aide: 'Génère une alerte à l’approche de la date.' },
  { nom: 'documentUrl', label: 'Document (URL)', maxLength: 300, icone: 'bi-link-45deg', placeholder: '/uploads/ordonnance.pdf' },
  { nom: 'resolu', label: 'Maladie guérie / clôturée', type: 'bascule' },
  { nom: 'observations', label: 'Observations', type: 'zone', rows: 2 },
]

export default function Sante() {
  const { montrer } = useToast()

  const cloturer = async (e, recharger) => {
    try {
      await patch(`/sante/${e.id}/resolu`)
      montrer('Maladie marquée comme résolue.')
      await recharger()
    } catch (err) {
      montrer(err.message, 'erreur')
    }
  }

  const colonnes = [
    { label: 'Date', rendu: (e) => fmtDate(e.dateEvenement) },
    { label: 'Type', rendu: (e) => <span className="dash-badge">{libelle(TYPES_SANTE, e.type)}</span> },
    { label: 'Sujet', rendu: (e) => (e.animalId ? `Animal #${e.animalId}` : `Lot ${valeurOuTiret(e.lot)}`) },
    { label: 'Maladie / symptômes', rendu: (e) => valeurOuTiret(e.maladie || e.symptomes) },
    { label: 'Traitement', rendu: (e) => (e.medicament ? `${e.medicament}${e.dose ? ` — ${e.dose}` : ''}` : '—') },
    { label: 'Intervenant', rendu: (e) => valeurOuTiret(e.veterinaire) },
    { label: 'Rappel', rendu: (e) => (e.dateRappel ? fmtDate(e.dateRappel) : '—') },
    { label: 'Statut', rendu: (e) => {
      if (e.type !== 'MALADIE') return <span className="dash-badge tone-grey">Suivi</span>
      return <span className={`dash-badge ${e.resolu ? '' : 'tone-red'}`}>{e.resolu ? 'Résolue' : 'En cours'}</span>
    } },
  ]

  return (
    <div className="dash-page">
      <ModuleCrud
        titre="Suivi sanitaire et vétérinaire"
        endpoint="/sante"
        colonnes={colonnes}
        champs={CHAMPS}
        filtres={[{ nom: 'type', label: 'Type', options: TYPES_SANTE }]}
        recherche={(e) => `${e.maladie || ''} ${e.symptomes || ''} ${e.medicament || ''} ${e.veterinaire || ''} ${e.lot || ''}`}
        libelleElement={(e) => `${libelle(TYPES_SANTE, e.type)} du ${fmtDate(e.dateEvenement)}`}
        intituleBouton="Nouvel événement"
        titreModale="événement sanitaire"
        aideFormulaire="Renseignez une date de rappel pour recevoir une alerte de vaccination ou de renouvellement de traitement."
        actionsLigne={(e, { recharger }) => (e.type === 'MALADIE' && !e.resolu ? (
          <button type="button" className="dash-btn-icone" title="Marquer la maladie comme résolue" aria-label="Marquer résolue" onClick={() => cloturer(e, recharger)}>
            <i className="bi bi-check2-circle" aria-hidden="true" />
          </button>
        ) : null)}
      />
    </div>
  )
}
