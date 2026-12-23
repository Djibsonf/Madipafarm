import { useState } from 'react'
import { get } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import DashModal from '../../../components/dash/DashModal'
import ModuleCrud, { Onglets } from '../../../components/dash/ModuleCrud'
import {
  TYPES_OPERATION_BASSIN, libelle, fmtDate, valeurOuTiret,
} from '../../../components/dash/libelles'

const REF_BASSINS = '/pisciculture/bassins'
const optBassin = (b) => b.nom

const CHAMPS_BASSIN = [
  { nom: 'nom', label: 'Nom du bassin', requis: true, maxLength: 120, placeholder: 'Ex : Bassin 1' },
  { nom: 'especePrincipale', label: 'Espèce principale', maxLength: 120, placeholder: 'Ex : Tilapia, carpe…' },
  { nom: 'superficie', label: 'Superficie (m²)', type: 'decimal' },
  { nom: 'profondeur', label: 'Profondeur (m)', type: 'decimal' },
  { nom: 'capacite', label: 'Capacité (nombre de poissons)', type: 'entierPositif' },
  { nom: 'localisation', label: 'Localisation', maxLength: 200 },
  { nom: 'observations', label: 'Observations', type: 'zone', rows: 2 },
]

const CHAMPS_OPERATION = [
  { nom: 'bassinId', label: 'Bassin', type: 'ref', endpoint: REF_BASSINS, optionLabel: optBassin, requis: true },
  { nom: 'type', label: 'Type d’opération', type: 'select', options: TYPES_OPERATION_BASSIN, requis: true },
  { nom: 'dateOperation', label: 'Date', type: 'date', requis: true },
  { nom: 'espece', label: 'Espèce', maxLength: 120 },
  { nom: 'nombrePoissons', label: 'Nombre de poissons', type: 'entierPositif' },
  { nom: 'quantite', label: 'Quantité (aliment, récolte…)', type: 'decimal' },
  { nom: 'unite', label: 'Unité', maxLength: 30 },
  { nom: 'parametreEau', label: 'Paramètres de l’eau', maxLength: 200, placeholder: 'Ex : pH 7,2 · O₂ 5 mg/L · 27 °C' },
  { nom: 'observations', label: 'Observations (croissance, mortalité…)', type: 'zone', rows: 2 },
]

export default function Pisciculture() {
  const { montrer } = useToast()
  const [onglet, setOnglet] = useState('bassins')
  const [histo, setHisto] = useState(null)

  const ouvrirHistorique = async (b) => {
    try {
      setHisto({ titre: `Historique — ${b.nom}`, data: await get(`/pisciculture/bassins/${b.id}/historique`) })
    } catch (err) {
      montrer(err.message, 'erreur')
    }
  }

  const d = histo?.data

  return (
    <div className="dash-page">
      <Onglets
        actif={onglet}
        onChange={setOnglet}
        onglets={[
          { id: 'bassins', label: 'Bassins' },
          { id: 'operations', label: 'Suivi des bassins' },
        ]}
      />

      {onglet === 'bassins' && (
        <ModuleCrud
          titre="Bassins piscicoles"
          endpoint="/pisciculture/bassins"
          champs={CHAMPS_BASSIN}
          intituleBouton="Nouveau bassin"
          titreModale="bassin"
          libelleElement={(b) => b.nom}
          recherche={(b) => `${b.nom || ''} ${b.especePrincipale || ''} ${b.localisation || ''}`}
          actionsLigne={(b) => (
            <button type="button" className="dash-btn-icone" title="Historique" aria-label={`Historique de ${b.nom}`} onClick={() => ouvrirHistorique(b)}>
              <i className="bi bi-clock-history" aria-hidden="true" />
            </button>
          )}
          colonnes={[
            { label: 'Bassin', rendu: (b) => <div className="fw">{b.nom}</div> },
            { label: 'Espèce principale', rendu: (b) => valeurOuTiret(b.especePrincipale) },
            { label: 'Superficie', rendu: (b) => (b.superficie != null ? `${b.superficie} m²` : '—') },
            { label: 'Profondeur', rendu: (b) => (b.profondeur != null ? `${b.profondeur} m` : '—') },
            { label: 'Capacité', rendu: (b) => valeurOuTiret(b.capacite) },
            { label: 'Localisation', rendu: (b) => valeurOuTiret(b.localisation) },
          ]}
        />
      )}

      {onglet === 'operations' && (
        <ModuleCrud
          titre="Suivi des bassins"
          endpoint="/pisciculture/operations"
          champs={CHAMPS_OPERATION}
          intituleBouton="Nouvelle opération"
          titreModale="opération de bassin"
          libelleElement={(o) => `${libelle(TYPES_OPERATION_BASSIN, o.type)} du ${fmtDate(o.dateOperation)}`}
          filtres={[{ nom: 'type', label: 'Opération', options: TYPES_OPERATION_BASSIN }]}
          recherche={(o) => `${o.espece || ''} ${o.parametreEau || ''} ${o.observations || ''}`}
          colonnes={[
            { label: 'Date', rendu: (o) => fmtDate(o.dateOperation) },
            { label: 'Bassin', rendu: (o) => `#${o.bassinId}` },
            { label: 'Opération', rendu: (o) => libelle(TYPES_OPERATION_BASSIN, o.type) },
            { label: 'Espèce', rendu: (o) => valeurOuTiret(o.espece) },
            { label: 'Poissons', rendu: (o) => valeurOuTiret(o.nombrePoissons) },
            { label: 'Quantité', rendu: (o) => (o.quantite != null ? `${o.quantite} ${o.unite || ''}` : '—') },
            { label: 'Eau', rendu: (o) => valeurOuTiret(o.parametreEau) },
            { label: 'Observations', rendu: (o) => valeurOuTiret(o.observations) },
          ]}
        />
      )}

      {histo && d && (
        <DashModal title={histo.titre} onClose={() => setHisto(null)} large>
          <div className="dash-detail">
            <div className="dash-detail-item"><span className="dash-detail-label">Espèce principale</span><span className="dash-detail-valeur">{valeurOuTiret(d.bassin?.especePrincipale)}</span></div>
            <div className="dash-detail-item"><span className="dash-detail-label">Capacité</span><span className="dash-detail-valeur">{valeurOuTiret(d.bassin?.capacite)} poissons</span></div>
          </div>
          <h3 className="dash-bloc-titre">Opérations ({d.operations?.length || 0})</h3>
          {d.operations?.length ? (
            <ul className="dash-historique-liste">
              {d.operations.map((o) => (
                <li key={o.id}>{fmtDate(o.dateOperation)} — {libelle(TYPES_OPERATION_BASSIN, o.type)}{o.espece ? ` — ${o.espece}` : ''}{o.nombrePoissons ? ` — ${o.nombrePoissons} poissons` : ''}{o.quantite != null ? ` — ${o.quantite} ${o.unite || ''}` : ''}{o.parametreEau ? ` — ${o.parametreEau}` : ''}</li>
              ))}
            </ul>
          ) : <p className="dash-empty">Aucune opération enregistrée.</p>}
        </DashModal>
      )}
    </div>
  )
}
