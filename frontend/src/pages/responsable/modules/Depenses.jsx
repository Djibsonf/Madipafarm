import { get, patch, mediaUrl } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import ModuleCrud from '../../../components/dash/ModuleCrud'
import { lireUtilisateur } from '../../../services/session'
import { isAdminUser } from '../../../utils/roles'
import { STATUTS_VALIDATION, libelle, fmtDate, fmtMontant, valeurOuTiret } from '../../../components/dash/libelles'

const REF_FOURNISSEURS = '/fournisseurs'
const optFournisseur = (f) => f.raisonSociale

const CHAMPS = [
  { nom: 'libelle', label: 'Libellé', requis: true, maxLength: 180, placeholder: 'Ex : Achat provende' },
  {
    nom: 'categorie', label: 'Catégorie', requis: true, maxLength: 120,
    placeholder: 'Ex : aliments, vaccins, semences, entretien…',
  },
  { nom: 'montant', label: 'Montant (FCFA)', type: 'decimal', requis: true },
  { nom: 'dateDepense', label: 'Date de la dépense', type: 'date', requis: true },
  { nom: 'fournisseurId', label: 'Fournisseur', type: 'ref', endpoint: REF_FOURNISSEURS, optionLabel: optFournisseur },
  { nom: 'fournisseurNom', label: 'Fournisseur (si non listé)', maxLength: 150 },
  { nom: 'justificatifUrl', label: 'Justificatif (URL)', maxLength: 300, icone: 'bi-link-45deg', placeholder: '/uploads/facture.webp' },
  { nom: 'observations', label: 'Observations', type: 'zone', rows: 2 },
]

export default function Depenses() {
  const { montrer } = useToast()
  const admin = isAdminUser(lireUtilisateur())

  const valider = async (d, statut, recharger) => {
    try {
      await patch(`/depenses/${d.id}/validation`, { statut })
      montrer(statut === 'VALIDEE' ? 'Dépense validée.' : 'Dépense rejetée.')
      await recharger()
    } catch (err) {
      montrer(err.message, 'erreur')
    }
  }

  const colonnes = [
    { label: 'Date', rendu: (d) => fmtDate(d.dateDepense) },
    { label: 'Libellé', rendu: (d) => <div><div className="fw">{d.libelle}</div><div className="muted">{d.categorie}</div></div> },
    { label: 'Montant', rendu: (d) => fmtMontant(d.montant) },
    { label: 'Fournisseur', rendu: (d) => valeurOuTiret(d.fournisseurNom || (d.fournisseurId ? `#${d.fournisseurId}` : null)) },
    { label: 'Justificatif', rendu: (d) => (d.justificatifUrl ? <a className="dash-lien-ext" href={mediaUrl(d.justificatifUrl)} target="_blank" rel="noreferrer">Voir</a> : '—') },
    {
      label: 'Validation',
      rendu: (d) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className={`dash-badge ${d.statutValidation === 'VALIDEE' ? '' : d.statutValidation === 'REJETEE' ? 'tone-red' : 'tone-yellow'}`}>
            {libelle(STATUTS_VALIDATION, d.statutValidation)}
          </span>
          {d.statutValidation !== 'EN_ATTENTE' && d.validePar && (
            <span className="muted" style={{ fontSize: '.72rem' }}>{d.validePar} · {fmtDate(d.dateValidation)}</span>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="dash-page">
      <ModuleCrud
        titre="Dépenses de l’exploitation"
        endpoint="/depenses"
        colonnes={colonnes}
        champs={CHAMPS}
        filtres={[{ nom: 'statutValidation', label: 'Validation', options: STATUTS_VALIDATION }]}
        recherche={(d) => `${d.libelle || ''} ${d.categorie || ''} ${d.fournisseurNom || ''} ${d.observations || ''}`}
        libelleElement={(d) => d.libelle}
        intituleBouton="Nouvelle dépense"
        titreModale="dépense"
        aideFormulaire={admin
          ? 'Vous pouvez valider ou rejeter une dépense en attente.'
          : 'La validation financière définitive des dépenses est réservée à l’administrateur.'}
        actionsLigne={(d, { recharger }) => (admin && d.statutValidation === 'EN_ATTENTE' ? (
          <>
            <button type="button" className="dash-btn-icone" title="Valider la dépense" aria-label={`Valider ${d.libelle}`} onClick={() => valider(d, 'VALIDEE', recharger)}>
              <i className="bi bi-check2-circle" aria-hidden="true" />
            </button>
            <button type="button" className="dash-btn-icone danger" title="Rejeter la dépense" aria-label={`Rejeter ${d.libelle}`} onClick={() => valider(d, 'REJETEE', recharger)}>
              <i className="bi bi-x-circle" aria-hidden="true" />
            </button>
          </>
        ) : null)}
      />
    </div>
  )
}
