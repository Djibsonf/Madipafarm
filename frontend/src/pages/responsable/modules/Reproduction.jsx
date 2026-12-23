import { useState } from 'react'
import ModuleCrud, { Onglets } from '../../../components/dash/ModuleCrud'
import {
  ESPECES_ANIMAL, SEXES, STATUTS_GESTATION, libelle, fmtDate, valeurOuTiret,
} from '../../../components/dash/libelles'

const REF_ANIMAUX = '/animaux'
const optAnimal = (a) => `${a.identifiant}${a.nom ? ` — ${a.nom}` : ''}`

const CHAMPS_ACCOUPLEMENT = [
  { nom: 'maleId', label: 'Reproducteur mâle', type: 'ref', endpoint: REF_ANIMAUX, optionLabel: optAnimal, requis: true },
  { nom: 'femelleId', label: 'Reproductrice femelle', type: 'ref', endpoint: REF_ANIMAUX, optionLabel: optAnimal, requis: true },
  { nom: 'dateSaillie', label: 'Date de saillie', type: 'date', requis: true },
  { nom: 'difficultes', label: 'Difficultés de reproduction', type: 'zone', rows: 2 },
  { nom: 'observations', label: 'Observations', type: 'zone', rows: 2 },
]

const CHAMPS_GESTATION = [
  { nom: 'femelleId', label: 'Femelle gestante', type: 'ref', endpoint: REF_ANIMAUX, optionLabel: optAnimal, requis: true },
  { nom: 'maleId', label: 'Père (facultatif)', type: 'ref', endpoint: REF_ANIMAUX, optionLabel: optAnimal },
  { nom: 'dateDebut', label: 'Date de début de gestation', type: 'date', requis: true },
  { nom: 'dateMiseBasPrevue', label: 'Mise bas prévue', type: 'date', aide: 'Génère une alerte à l’approche de la date.' },
  { nom: 'dateMiseBasReelle', label: 'Mise bas réelle', type: 'date' },
  { nom: 'statut', label: 'Statut', type: 'select', options: STATUTS_GESTATION, defaut: 'EN_COURS' },
  { nom: 'difficultes', label: 'Difficultés', type: 'zone', rows: 2 },
  { nom: 'observations', label: 'Observations', type: 'zone', rows: 2 },
]

const CHAMPS_NAISSANCE = [
  { nom: 'dateNaissance', label: 'Date de naissance', type: 'date', requis: true },
  { nom: 'espece', label: 'Espèce', type: 'select', options: ESPECES_ANIMAL, requis: true },
  { nom: 'sexe', label: 'Sexe du nouveau-né', type: 'select', options: SEXES },
  { nom: 'mereId', label: 'Mère', type: 'ref', endpoint: REF_ANIMAUX, optionLabel: optAnimal },
  { nom: 'pereId', label: 'Père (facultatif)', type: 'ref', endpoint: REF_ANIMAUX, optionLabel: optAnimal },
  { nom: 'poidsNaissance', label: 'Poids à la naissance (kg)', type: 'decimal' },
  { nom: 'etatSante', label: 'État de santé', maxLength: 150, placeholder: 'Ex : bon, faible…' },
  { nom: 'observations', label: 'Observations', type: 'zone', rows: 2 },
]

export default function Reproduction() {
  const [onglet, setOnglet] = useState('accouplements')

  return (
    <div className="dash-page">
      <Onglets
        actif={onglet}
        onChange={setOnglet}
        onglets={[
          { id: 'accouplements', label: 'Accouplements' },
          { id: 'gestations', label: 'Gestations' },
          { id: 'naissances', label: 'Naissances' },
        ]}
      />

      {onglet === 'accouplements' && (
        <ModuleCrud
          titre="Accouplements"
          endpoint="/reproduction/accouplements"
          champs={CHAMPS_ACCOUPLEMENT}
          intituleBouton="Nouvel accouplement"
          titreModale="accouplement"
          libelleElement={(a) => `Accouplement du ${fmtDate(a.dateSaillie)}`}
          recherche={(a) => `${a.dateSaillie || ''} ${a.observations || ''}`}
          colonnes={[
            { label: 'Date de saillie', rendu: (a) => fmtDate(a.dateSaillie) },
            { label: 'Mâle', rendu: (a) => `Animal #${a.maleId}` },
            { label: 'Femelle', rendu: (a) => `Animal #${a.femelleId}` },
            { label: 'Difficultés', rendu: (a) => valeurOuTiret(a.difficultes) },
            { label: 'Observations', rendu: (a) => valeurOuTiret(a.observations) },
          ]}
        />
      )}

      {onglet === 'gestations' && (
        <ModuleCrud
          titre="Gestations"
          endpoint="/reproduction/gestations"
          champs={CHAMPS_GESTATION}
          intituleBouton="Nouvelle gestation"
          titreModale="gestation"
          libelleElement={(g) => `Gestation de la femelle #${g.femelleId}`}
          filtres={[{ nom: 'statut', label: 'Statut', options: STATUTS_GESTATION }]}
          recherche={(g) => `${g.femelleId || ''} ${g.observations || ''}`}
          colonnes={[
            { label: 'Femelle', rendu: (g) => `Animal #${g.femelleId}` },
            { label: 'Début', rendu: (g) => fmtDate(g.dateDebut) },
            { label: 'Mise bas prévue', rendu: (g) => fmtDate(g.dateMiseBasPrevue) },
            { label: 'Mise bas réelle', rendu: (g) => fmtDate(g.dateMiseBasReelle) },
            { label: 'Statut', rendu: (g) => <span className={`dash-badge ${g.statut === 'EN_COURS' ? 'tone-yellow' : g.statut === 'AVORTEE' ? 'tone-red' : ''}`}>{libelle(STATUTS_GESTATION, g.statut)}</span> },
            { label: 'Difficultés', rendu: (g) => valeurOuTiret(g.difficultes) },
          ]}
        />
      )}

      {onglet === 'naissances' && (
        <ModuleCrud
          titre="Naissances"
          endpoint="/reproduction/naissances"
          champs={CHAMPS_NAISSANCE}
          boutonCreation
          edition={false}
          suppression={false}
          intituleBouton="Enregistrer une naissance"
          titreModale="naissance"
          aideFormulaire="L’animal du nouveau-né est créé automatiquement (identifiant N-…) et la gestation en cours de la mère est clôturée."
          libelleElement={(n) => `Naissance du ${fmtDate(n.dateNaissance)}`}
          recherche={(n) => `${n.espece || ''} ${n.etatSante || ''} ${n.observations || ''}`}
          colonnes={[
            { label: 'Date', rendu: (n) => fmtDate(n.dateNaissance) },
            { label: 'Espèce', rendu: (n) => libelle(ESPECES_ANIMAL, n.espece) },
            { label: 'Sexe', rendu: (n) => libelle(SEXES, n.sexe) },
            { label: 'Mère', rendu: (n) => (n.mereId ? `#${n.mereId}` : '—') },
            { label: 'Père', rendu: (n) => (n.pereId ? `#${n.pereId}` : '—') },
            { label: 'Poids', rendu: (n) => (n.poidsNaissance != null ? `${n.poidsNaissance} kg` : '—') },
            { label: 'État de santé', rendu: (n) => valeurOuTiret(n.etatSante) },
            { label: 'Animal créé', rendu: (n) => (n.animalId ? `#${n.animalId}` : '—') },
          ]}
        />
      )}
    </div>
  )
}
