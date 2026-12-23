import { useState } from 'react'
import { get, patch } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import DashModal from '../../../components/dash/DashModal'
import ModuleCrud, { Onglets } from '../../../components/dash/ModuleCrud'
import { Champ, Zone } from '../../../components/dash/DashForm'
import {
  TYPES_OPERATION_AGRI, STATUTS_OPERATION, STATUTS_CULTURE, libelle, fmtDate, valeurOuTiret,
} from '../../../components/dash/libelles'

const REF_PARCELLES = '/agriculture/parcelles'
const REF_CULTURES = '/agriculture/cultures'
const optParcelle = (p) => p.nom
const optCulture = (c) => `${c.nom} (parcelle #${c.parcelleId})`

const CHAMPS_PARCELLE = [
  { nom: 'nom', label: 'Nom de la parcelle', requis: true, maxLength: 120, placeholder: 'Ex : Parcelle Nord' },
  { nom: 'superficie', label: 'Superficie (ha)', type: 'decimal' },
  { nom: 'localisation', label: 'Localisation', maxLength: 200 },
  { nom: 'observations', label: 'Observations', type: 'zone', rows: 2 },
]

const CHAMPS_CULTURE = [
  { nom: 'parcelleId', label: 'Parcelle', type: 'ref', endpoint: REF_PARCELLES, optionLabel: optParcelle, requis: true },
  { nom: 'nom', label: 'Culture', requis: true, maxLength: 120, placeholder: 'Ex : Tomate, maïs…' },
  { nom: 'typeCulture', label: 'Type / variété', maxLength: 120 },
  { nom: 'dateSemis', label: 'Date de semis', type: 'date' },
  { nom: 'datePlantation', label: 'Date de plantation', type: 'date' },
  { nom: 'dateRecoltePrevue', label: 'Récolte prévue', type: 'date', aide: 'Génère une alerte à l’approche de la date.' },
  { nom: 'dateRecolteReelle', label: 'Récolte réelle', type: 'date' },
  { nom: 'quantiteRecoltee', label: 'Quantité récoltée', type: 'decimal' },
  { nom: 'unite', label: 'Unité', maxLength: 30, placeholder: 'Ex : kg, tonne…' },
  { nom: 'statut', label: 'Statut', type: 'select', options: STATUTS_CULTURE, defaut: 'EN_COURS' },
  { nom: 'observations', label: 'Observations', type: 'zone', rows: 2 },
]

const CHAMPS_OPERATION = [
  { nom: 'parcelleId', label: 'Parcelle', type: 'ref', endpoint: REF_PARCELLES, optionLabel: optParcelle, requis: true },
  { nom: 'cultureId', label: 'Culture concernée', type: 'ref', endpoint: REF_CULTURES, optionLabel: optCulture },
  { nom: 'type', label: 'Type d’opération', type: 'select', options: TYPES_OPERATION_AGRI, requis: true },
  { nom: 'dateOperation', label: 'Date de l’opération', type: 'date', requis: true },
  { nom: 'statut', label: 'Statut', type: 'select', options: STATUTS_OPERATION, defaut: 'REALISEE' },
  { nom: 'quantite', label: 'Quantité', type: 'decimal' },
  { nom: 'unite', label: 'Unité', maxLength: 30 },
  { nom: 'observations', label: 'Observations', type: 'zone', rows: 2 },
]

export default function Agriculture() {
  const { montrer } = useToast()
  const [onglet, setOnglet] = useState('parcelles')
  const [histo, setHisto] = useState(null)
  const [recolte, setRecolte] = useState(null)
  const [envoi, setEnvoi] = useState(false)

  const ouvrirHistorique = async (p) => {
    try {
      setHisto({ titre: `Historique — ${p.nom}`, data: await get(`/agriculture/parcelles/${p.id}/historique`) })
    } catch (err) {
      montrer(err.message, 'erreur')
    }
  }

  const enregistrerRecolte = async (e) => {
    e.preventDefault()
    if (recolte.quantiteRecoltee === '' || recolte.quantiteRecoltee == null) {
      montrer('La quantité récoltée est obligatoire.', 'erreur')
      return
    }
    setEnvoi(true)
    try {
      await patch(`/agriculture/cultures/${recolte.item.id}/recolte`, {
        quantiteRecoltee: Number(recolte.quantiteRecoltee),
        unite: recolte.unite.trim() || null,
        dateRecolteReelle: recolte.dateRecolteReelle || null,
        observations: recolte.observations.trim() || null,
      })
      montrer('Récolte enregistrée.')
      setRecolte(null)
      setOnglet('cultures')
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setEnvoi(false)
    }
  }

  const d = histo?.data

  return (
    <div className="dash-page">
      <Onglets
        actif={onglet}
        onChange={setOnglet}
        onglets={[
          { id: 'parcelles', label: 'Parcelles' },
          { id: 'cultures', label: 'Cultures' },
          { id: 'operations', label: 'Opérations agricoles' },
        ]}
      />

      {onglet === 'parcelles' && (
        <ModuleCrud
          titre="Parcelles"
          endpoint="/agriculture/parcelles"
          champs={CHAMPS_PARCELLE}
          intituleBouton="Nouvelle parcelle"
          titreModale="parcelle"
          libelleElement={(p) => p.nom}
          recherche={(p) => `${p.nom || ''} ${p.localisation || ''}`}
          actionsLigne={(p) => (
            <button type="button" className="dash-btn-icone" title="Historique" aria-label={`Historique de ${p.nom}`} onClick={() => ouvrirHistorique(p)}>
              <i className="bi bi-clock-history" aria-hidden="true" />
            </button>
          )}
          colonnes={[
            { label: 'Parcelle', rendu: (p) => <div className="fw">{p.nom}</div> },
            { label: 'Superficie', rendu: (p) => (p.superficie != null ? `${p.superficie} ha` : '—') },
            { label: 'Localisation', rendu: (p) => valeurOuTiret(p.localisation) },
            { label: 'Observations', rendu: (p) => valeurOuTiret(p.observations) },
          ]}
        />
      )}

      {onglet === 'cultures' && (
        <ModuleCrud
          titre="Cultures"
          endpoint="/agriculture/cultures"
          champs={CHAMPS_CULTURE}
          intituleBouton="Nouvelle culture"
          titreModale="culture"
          libelleElement={(c) => c.nom}
          filtres={[{ nom: 'statut', label: 'Statut', options: STATUTS_CULTURE }]}
          recherche={(c) => `${c.nom || ''} ${c.typeCulture || ''}`}
          actionsLigne={(c) => (c.statut === 'EN_COURS' ? (
            <button type="button" className="dash-btn-icone" title="Enregistrer la récolte" aria-label={`Récolter ${c.nom}`} onClick={() => setRecolte({ item: c, quantiteRecoltee: '', unite: c.unite || '', dateRecolteReelle: '', observations: '' })}>
              <i className="bi bi-basket" aria-hidden="true" />
            </button>
          ) : null)}
          colonnes={[
            { label: 'Culture', rendu: (c) => <div><div className="fw">{c.nom}</div><div className="muted">{valeurOuTiret(c.typeCulture)}</div></div> },
            { label: 'Parcelle', rendu: (c) => `#${c.parcelleId}` },
            { label: 'Semis', rendu: (c) => fmtDate(c.dateSemis) },
            { label: 'Plantation', rendu: (c) => fmtDate(c.datePlantation) },
            { label: 'Récolte prévue', rendu: (c) => fmtDate(c.dateRecoltePrevue) },
            { label: 'Récolte réelle', rendu: (c) => fmtDate(c.dateRecolteReelle) },
            { label: 'Quantité', rendu: (c) => (c.quantiteRecoltee != null ? `${c.quantiteRecoltee} ${c.unite || ''}` : '—') },
            { label: 'Statut', rendu: (c) => <span className={`dash-badge ${c.statut === 'RECOLTEE' ? '' : c.statut === 'ABANDONNEE' ? 'tone-red' : 'tone-yellow'}`}>{libelle(STATUTS_CULTURE, c.statut)}</span> },
          ]}
        />
      )}

      {onglet === 'operations' && (
        <ModuleCrud
          titre="Opérations agricoles"
          endpoint="/agriculture/operations"
          champs={CHAMPS_OPERATION}
          intituleBouton="Nouvelle opération"
          titreModale="opération agricole"
          libelleElement={(o) => `${libelle(TYPES_OPERATION_AGRI, o.type)} du ${fmtDate(o.dateOperation)}`}
          filtres={[
            { nom: 'type', label: 'Opération', options: TYPES_OPERATION_AGRI },
            { nom: 'statut', label: 'Statut', options: STATUTS_OPERATION },
          ]}
          recherche={(o) => `${o.observations || ''} ${o.dateOperation || ''}`}
          colonnes={[
            { label: 'Date', rendu: (o) => fmtDate(o.dateOperation) },
            { label: 'Parcelle', rendu: (o) => `#${o.parcelleId}` },
            { label: 'Culture', rendu: (o) => (o.cultureId ? `#${o.cultureId}` : '—') },
            { label: 'Opération', rendu: (o) => libelle(TYPES_OPERATION_AGRI, o.type) },
            { label: 'Statut', rendu: (o) => <span className={`dash-badge ${o.statut === 'PLANIFIEE' ? 'tone-yellow' : o.statut === 'ANNULEE' ? 'tone-red' : ''}`}>{libelle(STATUTS_OPERATION, o.statut)}</span> },
            { label: 'Quantité', rendu: (o) => (o.quantite != null ? `${o.quantite} ${o.unite || ''}` : '—') },
            { label: 'Observations', rendu: (o) => valeurOuTiret(o.observations) },
          ]}
        />
      )}

      {histo && d && (
        <DashModal title={histo.titre} onClose={() => setHisto(null)} large>
          <div className="dash-detail">
            <div className="dash-detail-item"><span className="dash-detail-label">Superficie</span><span className="dash-detail-valeur">{d.parcelle?.superficie != null ? `${d.parcelle.superficie} ha` : '—'}</span></div>
            <div className="dash-detail-item"><span className="dash-detail-label">Localisation</span><span className="dash-detail-valeur">{valeurOuTiret(d.parcelle?.localisation)}</span></div>
          </div>
          <h3 className="dash-bloc-titre">Cultures ({d.cultures?.length || 0})</h3>
          {d.cultures?.length ? (
            <ul className="dash-historique-liste">
              {d.cultures.map((c) => (
                <li key={c.id}>{c.nom} — {libelle(STATUTS_CULTURE, c.statut)} — semis {fmtDate(c.dateSemis)}{c.quantiteRecoltee != null ? ` — récolte ${c.quantiteRecoltee} ${c.unite || ''}` : ''}</li>
              ))}
            </ul>
          ) : <p className="dash-empty">Aucune culture enregistrée.</p>}
          <h3 className="dash-bloc-titre">Opérations ({d.operations?.length || 0})</h3>
          {d.operations?.length ? (
            <ul className="dash-historique-liste">
              {d.operations.map((o) => (
                <li key={o.id}>{fmtDate(o.dateOperation)} — {libelle(TYPES_OPERATION_AGRI, o.type)} ({libelle(STATUTS_OPERATION, o.statut)}){o.quantite != null ? ` — ${o.quantite} ${o.unite || ''}` : ''}</li>
              ))}
            </ul>
          ) : <p className="dash-empty">Aucune opération enregistrée.</p>}
        </DashModal>
      )}

      {recolte && (
        <DashModal title={`Récolte — ${recolte.item.nom}`} onClose={() => !envoi && setRecolte(null)}>
          <form className="dash-form" onSubmit={enregistrerRecolte}>
            <div className="dash-form-grid">
              <Champ label="Quantité récoltée" name="quantiteRecoltee" type="decimal" requis value={recolte.quantiteRecoltee} onChange={(e) => setRecolte((r) => ({ ...r, quantiteRecoltee: e.target.value.replace(',', '.').replace(/[^\d.]/g, '') }))} />
              <Champ label="Unité" name="unite" value={recolte.unite} onChange={(e) => setRecolte((r) => ({ ...r, unite: e.target.value }))} maxLength={30} placeholder="kg, tonne…" />
              <Champ label="Date de récolte" name="dateRecolteReelle" type="date" value={recolte.dateRecolteReelle} onChange={(e) => setRecolte((r) => ({ ...r, dateRecolteReelle: e.target.value }))} aide="Vide = date du jour." />
              <Zone label="Observations" name="observations" value={recolte.observations} onChange={(e) => setRecolte((r) => ({ ...r, observations: e.target.value }))} rows={2} />
            </div>
            <div className="dash-form-actions">
              <button type="button" className="dash-btn secondaire" onClick={() => setRecolte(null)} disabled={envoi}>Annuler</button>
              <button type="submit" className="dash-btn" disabled={envoi}>{envoi ? 'Enregistrement…' : 'Enregistrer la récolte'}</button>
            </div>
          </form>
        </DashModal>
      )}
    </div>
  )
}
