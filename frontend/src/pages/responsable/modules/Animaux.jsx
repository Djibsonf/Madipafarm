import { useState } from 'react'
import { get, mediaUrl } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import DashModal from '../../../components/dash/DashModal'
import ModuleCrud from '../../../components/dash/ModuleCrud'
import {
  ESPECES_ANIMAL, SEXES, ETATS_ANIMAL, MODES_ACQUISITION, libelle, fmtDate, valeurOuTiret,
} from '../../../components/dash/libelles'

const REF_ANIMAUX = '/animaux'
const optAnimal = (a) => `${a.identifiant}${a.nom ? ` — ${a.nom}` : ''}${a.lot ? ` (lot ${a.lot})` : ''}`

const CHAMPS = [
  { nom: 'identifiant', label: 'Identifiant unique', requis: true, placeholder: 'Ex : BOV-001', maxLength: 50 },
  { nom: 'nom', label: 'Nom (facultatif)', maxLength: 100 },
  { nom: 'espece', label: 'Espèce', type: 'select', options: ESPECES_ANIMAL, requis: true },
  { nom: 'race', label: 'Race', maxLength: 100 },
  { nom: 'sexe', label: 'Sexe', type: 'select', options: SEXES },
  { nom: 'dateNaissance', label: 'Date de naissance', type: 'date' },
  { nom: 'ageEstimeMois', label: 'Âge estimé (mois)', type: 'entierPositif', aide: 'Si la date de naissance est inconnue.' },
  { nom: 'poids', label: 'Poids (kg)', type: 'decimal' },
  { nom: 'couleur', label: 'Couleur', maxLength: 80 },
  { nom: 'photoUrl', label: 'Photo de l’animal', type: 'image' },
  { nom: 'dateAcquisition', label: 'Date d’acquisition', type: 'date' },
  { nom: 'modeAcquisition', label: 'Mode d’acquisition', type: 'select', options: MODES_ACQUISITION },
  { nom: 'origine', label: 'Origine de l’animal', maxLength: 150, placeholder: 'Ex : ferme partenaire, naissance…' },
  { nom: 'etat', label: 'État', type: 'select', options: ETATS_ANIMAL, defaut: 'VIVANT' },
  { nom: 'lot', label: 'Lot (volailles / groupes)', maxLength: 60, placeholder: 'Ex : LOT-VOL-01' },
  { nom: 'effectif', label: 'Effectif du lot', type: 'entierPositif', defaut: '1', aide: '1 pour un animal individuel.' },
  { nom: 'estGroupe', label: 'Animal géré en groupe / lot', type: 'bascule' },
  { nom: 'mereId', label: 'Mère', type: 'ref', endpoint: REF_ANIMAUX, optionLabel: optAnimal },
  { nom: 'pereId', label: 'Père', type: 'ref', endpoint: REF_ANIMAUX, optionLabel: optAnimal },
  { nom: 'caracteristiques', label: 'Caractéristiques particulières', type: 'zone', rows: 2 },
  { nom: 'observations', label: 'Observations', type: 'zone', rows: 2 },
]

const age = (a) => {
  if (a.dateNaissance) {
    const mois = Math.max(0, Math.floor((Date.now() - new Date(a.dateNaissance).getTime()) / (30.44 * 86400000)))
    return `${mois} mois`
  }
  return a.ageEstimeMois != null ? `${a.ageEstimeMois} mois` : '—'
}

function ListeHisto({ titre, items, rendu }) {
  if (!items?.length) return null
  return (
    <>
      <h3 className="dash-bloc-titre">{titre} ({items.length})</h3>
      <ul className="dash-historique-liste">
        {items.map((it) => <li key={`${titre}-${it.id}`}>{rendu(it)}</li>)}
      </ul>
    </>
  )
}

export default function Animaux() {
  const { montrer } = useToast()
  const [histo, setHisto] = useState(null)

  const ouvrirHistorique = async (a) => {
    try {
      setHisto({ titre: `Historique — ${a.identifiant}`, data: await get(`/animaux/${a.id}/historique`) })
    } catch (err) {
      montrer(err.message, 'erreur')
    }
  }

  const colonnes = [
    {
      label: 'Animal',
      rendu: (a) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {a.photoUrl
            ? <img className="dash-thumb" src={mediaUrl(a.photoUrl)} alt="" />
            : <span className="dash-thumb dash-thumb-vide"><i className="bi bi-github" aria-hidden="true" /></span>}
          <div>
            <div className="fw">{a.identifiant}</div>
            <div className="muted">{valeurOuTiret(a.nom || a.lot)}</div>
          </div>
        </div>
      ),
    },
    { label: 'Espèce', rendu: (a) => libelle(ESPECES_ANIMAL, a.espece) },
    { label: 'Race', rendu: (a) => valeurOuTiret(a.race) },
    { label: 'Sexe', rendu: (a) => libelle(SEXES, a.sexe) },
    { label: 'Âge', rendu: (a) => age(a) },
    { label: 'Poids', rendu: (a) => (a.poids != null ? `${a.poids} kg` : '—') },
    { label: 'Effectif', rendu: (a) => a.effectif ?? 1 },
    { label: 'État', rendu: (a) => (
      <span className={`dash-badge ${a.etat === 'DECEDE' ? 'tone-red' : a.etat === 'VIVANT' ? '' : 'tone-yellow'}`}>
        {libelle(ETATS_ANIMAL, a.etat)}
      </span>
    ) },
  ]

  const filtres = [
    { nom: 'espece', label: 'Espèce', options: ESPECES_ANIMAL },
    { nom: 'sexe', label: 'Sexe', options: SEXES },
    { nom: 'etat', label: 'État', options: ETATS_ANIMAL },
  ]

  const d = histo?.data

  return (
    <div className="dash-page">
      <ModuleCrud
        titre="Animaux"
        endpoint="/animaux"
        colonnes={colonnes}
        champs={CHAMPS}
        filtres={filtres}
        recherche={(a) => `${a.identifiant} ${a.nom || ''} ${a.race || ''} ${a.lot || ''} ${a.origine || ''}`}
        libelleElement={(a) => a.identifiant}
        intituleBouton="Nouvel animal"
        titreModale="animal"
        actionsLigne={(a, { recharger }) => (
          <button type="button" className="dash-btn-icone" title="Historique" aria-label={`Historique de ${a.identifiant}`} onClick={() => ouvrirHistorique(a)}>
            <i className="bi bi-clock-history" aria-hidden="true" />
          </button>
        )}
      />

      {histo && d && (
        <DashModal title={histo.titre} onClose={() => setHisto(null)} large>
          <div className="dash-detail">
            <div className="dash-detail-item"><span className="dash-detail-label">Espèce</span><span className="dash-detail-valeur">{libelle(ESPECES_ANIMAL, d.animal?.espece)}</span></div>
            <div className="dash-detail-item"><span className="dash-detail-label">État</span><span className="dash-detail-valeur">{libelle(ETATS_ANIMAL, d.animal?.etat)}</span></div>
            <div className="dash-detail-item"><span className="dash-detail-label">Naissance</span><span className="dash-detail-valeur">{fmtDate(d.animal?.dateNaissance)}</span></div>
            <div className="dash-detail-item"><span className="dash-detail-label">Acquisition</span><span className="dash-detail-valeur">{fmtDate(d.animal?.dateAcquisition)} — {libelle(MODES_ACQUISITION, d.animal?.modeAcquisition)}</span></div>
          </div>
          {!d.sante?.length && !d.accouplements?.length && !d.gestations?.length && !d.naissances?.length && !d.mortalites?.length && (
            <p className="dash-empty">Aucun événement enregistré pour cet animal.</p>
          )}
          <ListeHisto titre="Suivi sanitaire" items={d.sante} rendu={(e) => `${fmtDate(e.dateEvenement)} — ${libelle([{ value: 'MALADIE', label: 'Maladie' }, { value: 'CONSULTATION', label: 'Consultation' }, { value: 'VACCINATION', label: 'Vaccination' }, { value: 'TRAITEMENT', label: 'Traitement' }, { value: 'AUTRE', label: 'Autre' }], e.type)}${e.maladie ? ` : ${e.maladie}` : ''}${e.medicament ? ` — ${e.medicament}` : ''}${e.resolu ? ' (résolu)' : ''}`} />
          <ListeHisto titre="Accouplements" items={d.accouplements} rendu={(a) => `${fmtDate(a.dateSaillie)} — mâle #${a.maleId} × femelle #${a.femelleId}`} />
          <ListeHisto titre="Gestations" items={d.gestations} rendu={(g) => `${fmtDate(g.dateDebut)} — ${libelle([{ value: 'EN_COURS', label: 'En cours' }, { value: 'TERMINEE', label: 'Terminée' }, { value: 'AVORTEE', label: 'Avortée' }], g.statut)}${g.dateMiseBasPrevue ? ` — mise bas prévue ${fmtDate(g.dateMiseBasPrevue)}` : ''}`} />
          <ListeHisto titre="Naissances" items={d.naissances} rendu={(n) => `${fmtDate(n.dateNaissance)} — ${n.espece}${n.sexe ? ` ${n.sexe}` : ''}`} />
          <ListeHisto titre="Mortalités" items={d.mortalites} rendu={(m) => `${fmtDate(m.dateDeces)} — ${m.causePresumee || 'cause non précisée'}`} />
        </DashModal>
      )}
    </div>
  )
}
