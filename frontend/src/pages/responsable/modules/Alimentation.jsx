import { useState } from 'react'
import ModuleCrud, { Onglets } from '../../../components/dash/ModuleCrud'
import { TYPES_ALIMENT, libelle, fmtDate, valeurOuTiret } from '../../../components/dash/libelles'

const REF_ALIMENTS = '/alimentation/aliments'
const optAliment = (a) => `${a.nom} (${a.quantiteStock ?? 0} ${a.unite || ''})`

const CHAMPS_ALIMENT = [
  { nom: 'nom', label: 'Nom de l’aliment', requis: true, maxLength: 120, placeholder: 'Ex : Provende pondeuse' },
  { nom: 'type', label: 'Type', type: 'select', options: TYPES_ALIMENT, requis: true },
  { nom: 'unite', label: 'Unité', defaut: 'kg', maxLength: 20, placeholder: 'kg, sac, litre…' },
  { nom: 'quantiteStock', label: 'Quantité en stock', type: 'decimal' },
  { nom: 'seuilAlerte', label: 'Seuil d’alerte', type: 'decimal', aide: 'Une alerte est créée quand le stock atteint ce seuil.' },
  { nom: 'observations', label: 'Observations', type: 'zone', rows: 2 },
]

const CHAMPS_RATION = [
  { nom: 'nom', label: 'Nom de la ration', requis: true, maxLength: 120, placeholder: 'Ex : Ration vache laitière' },
  { nom: 'cible', label: 'Espèce ou groupe ciblé', maxLength: 120, placeholder: 'Ex : BOVIN, lot volaille A…' },
  { nom: 'alimentId', label: 'Aliment principal', type: 'ref', endpoint: REF_ALIMENTS, optionLabel: optAliment },
  { nom: 'quantite', label: 'Quantité par distribution', type: 'decimal' },
  { nom: 'unite', label: 'Unité', defaut: 'kg', maxLength: 20 },
  { nom: 'observations', label: 'Observations', type: 'zone', rows: 2 },
]

const CHAMPS_DISTRIBUTION = [
  { nom: 'alimentId', label: 'Aliment distribué', type: 'ref', endpoint: REF_ALIMENTS, optionLabel: optAliment, requis: true },
  { nom: 'dateDistribution', label: 'Date de distribution', type: 'date', requis: true },
  { nom: 'quantite', label: 'Quantité distribuée', type: 'decimal', requis: true },
  { nom: 'cible', label: 'Animal / lot / espèce concerné', maxLength: 150, placeholder: 'Ex : lot volaille A, vaches laitières…' },
  { nom: 'observations', label: 'Observations', type: 'zone', rows: 2 },
]

export default function Alimentation() {
  const [onglet, setOnglet] = useState('aliments')

  return (
    <div className="dash-page">
      <Onglets
        actif={onglet}
        onChange={setOnglet}
        onglets={[
          { id: 'aliments', label: 'Aliments' },
          { id: 'rations', label: 'Rations' },
          { id: 'distributions', label: 'Distributions' },
        ]}
      />

      {onglet === 'aliments' && (
        <ModuleCrud
          titre="Aliments et stocks"
          endpoint="/alimentation/aliments"
          champs={CHAMPS_ALIMENT}
          intituleBouton="Nouvel aliment"
          titreModale="aliment"
          libelleElement={(a) => a.nom}
          filtres={[{ nom: 'type', label: 'Type', options: TYPES_ALIMENT }]}
          recherche={(a) => `${a.nom || ''} ${a.observations || ''}`}
          colonnes={[
            { label: 'Aliment', rendu: (a) => <div className="fw">{a.nom}</div> },
            { label: 'Type', rendu: (a) => libelle(TYPES_ALIMENT, a.type) },
            { label: 'Stock', rendu: (a) => `${a.quantiteStock ?? 0} ${a.unite || ''}` },
            { label: 'Seuil d’alerte', rendu: (a) => `${a.seuilAlerte ?? 0} ${a.unite || ''}` },
            { label: 'Statut', rendu: (a) => {
              const stock = Number(a.quantiteStock || 0)
              const seuil = Number(a.seuilAlerte || 0)
              if (stock <= 0) return <span className="dash-badge tone-red">Rupture</span>
              if (seuil > 0 && stock <= seuil) return <span className="dash-badge tone-yellow">Stock faible</span>
              return <span className="dash-badge">OK</span>
            } },
          ]}
        />
      )}

      {onglet === 'rations' && (
        <ModuleCrud
          titre="Rations"
          endpoint="/alimentation/rations"
          champs={CHAMPS_RATION}
          intituleBouton="Nouvelle ration"
          titreModale="ration"
          libelleElement={(r) => r.nom}
          recherche={(r) => `${r.nom || ''} ${r.cible || ''} ${r.observations || ''}`}
          colonnes={[
            { label: 'Ration', rendu: (r) => <div className="fw">{r.nom}</div> },
            { label: 'Cible', rendu: (r) => valeurOuTiret(r.cible) },
            { label: 'Aliment', rendu: (r) => (r.alimentId ? `#${r.alimentId}` : '—') },
            { label: 'Quantité', rendu: (r) => (r.quantite != null ? `${r.quantite} ${r.unite || ''}` : '—') },
            { label: 'Observations', rendu: (r) => valeurOuTiret(r.observations) },
          ]}
        />
      )}

      {onglet === 'distributions' && (
        <ModuleCrud
          titre="Distributions quotidiennes"
          endpoint="/alimentation/distributions"
          champs={CHAMPS_DISTRIBUTION}
          edition={false}
          suppression={false}
          intituleBouton="Enregistrer une distribution"
          titreModale="distribution"
          aideFormulaire="La quantité distribuée est automatiquement déduite du stock de l’aliment. Le stock restant est contrôlé."
          libelleElement={(d) => `Distribution du ${fmtDate(d.dateDistribution)}`}
          recherche={(d) => `${d.cible || ''} ${d.observations || ''}`}
          colonnes={[
            { label: 'Date', rendu: (d) => fmtDate(d.dateDistribution) },
            { label: 'Aliment', rendu: (d) => `Aliment #${d.alimentId}` },
            { label: 'Quantité', rendu: (d) => d.quantite },
            { label: 'Cible', rendu: (d) => valeurOuTiret(d.cible) },
            { label: 'Observations', rendu: (d) => valeurOuTiret(d.observations) },
          ]}
        />
      )}
    </div>
  )
}
