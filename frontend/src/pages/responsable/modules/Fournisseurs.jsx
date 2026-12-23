import { useState } from 'react'
import { get } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import DashModal from '../../../components/dash/DashModal'
import ModuleCrud, { Onglets } from '../../../components/dash/ModuleCrud'
import { STATUTS_BESOIN, libelle, fmtDate, valeurOuTiret } from '../../../components/dash/libelles'

const REF_FOURNISSEURS = '/fournisseurs'
const optFournisseur = (f) => f.raisonSociale

const CHAMPS_FOURNISSEUR = [
  { nom: 'raisonSociale', label: 'Nom ou raison sociale', requis: true, maxLength: 180 },
  { nom: 'nomContact', label: 'Nom du contact', maxLength: 150 },
  { nom: 'telephone', label: 'Téléphone', type: 'tel', icone: 'bi-telephone', placeholder: 'Ex : 771234567', maxLength: 20 },
  { nom: 'adresse', label: 'Adresse', maxLength: 200 },
  { nom: 'typeProduits', label: 'Produits ou services proposés', maxLength: 200, placeholder: 'Ex : aliments, vaccins, matériel…' },
  { nom: 'observations', label: 'Observations', type: 'zone', rows: 2 },
]

const CHAMPS_BESOIN = [
  { nom: 'article', label: 'Article demandé', requis: true, maxLength: 180, placeholder: 'Ex : 20 sacs de provende' },
  { nom: 'fournisseurId', label: 'Fournisseur', type: 'ref', endpoint: REF_FOURNISSEURS, optionLabel: optFournisseur },
  { nom: 'quantite', label: 'Quantité', type: 'decimal' },
  { nom: 'unite', label: 'Unité', maxLength: 30, placeholder: 'Ex : sac, dose, kg…' },
  { nom: 'dateBesoin', label: 'Date du besoin', type: 'date' },
  { nom: 'statut', label: 'Statut', type: 'select', options: STATUTS_BESOIN, defaut: 'EN_ATTENTE' },
  { nom: 'observations', label: 'Observations', type: 'zone', rows: 2 },
]

export default function Fournisseurs() {
  const { montrer } = useToast()
  const [onglet, setOnglet] = useState('fournisseurs')
  const [histo, setHisto] = useState(null)

  const ouvrirHistorique = async (f) => {
    try {
      setHisto({ titre: `Historique — ${f.raisonSociale}`, data: await get(`/fournisseurs/${f.id}/historique`) })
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
          { id: 'fournisseurs', label: 'Fournisseurs' },
          { id: 'besoins', label: 'Besoins d’approvisionnement' },
        ]}
      />

      {onglet === 'fournisseurs' && (
        <ModuleCrud
          titre="Fournisseurs"
          endpoint="/fournisseurs"
          champs={CHAMPS_FOURNISSEUR}
          intituleBouton="Nouveau fournisseur"
          titreModale="fournisseur"
          libelleElement={(f) => f.raisonSociale}
          recherche={(f) => `${f.raisonSociale || ''} ${f.nomContact || ''} ${f.typeProduits || ''} ${f.telephone || ''}`}
          actionsLigne={(f) => (
            <button type="button" className="dash-btn-icone" title="Historique des approvisionnements" aria-label={`Historique de ${f.raisonSociale}`} onClick={() => ouvrirHistorique(f)}>
              <i className="bi bi-clock-history" aria-hidden="true" />
            </button>
          )}
          colonnes={[
            { label: 'Fournisseur', rendu: (f) => <div className="fw">{f.raisonSociale}</div> },
            { label: 'Contact', rendu: (f) => valeurOuTiret(f.nomContact) },
            { label: 'Téléphone', rendu: (f) => valeurOuTiret(f.telephone) },
            { label: 'Adresse', rendu: (f) => valeurOuTiret(f.adresse) },
            { label: 'Produits / services', rendu: (f) => valeurOuTiret(f.typeProduits) },
          ]}
        />
      )}

      {onglet === 'besoins' && (
        <ModuleCrud
          titre="Besoins d’approvisionnement"
          endpoint="/fournisseurs/besoins"
          champs={CHAMPS_BESOIN}
          intituleBouton="Nouveau besoin"
          titreModale="besoin d’approvisionnement"
          libelleElement={(b) => b.article}
          filtres={[{ nom: 'statut', label: 'Statut', options: STATUTS_BESOIN }]}
          recherche={(b) => `${b.article || ''} ${b.observations || ''}`}
          colonnes={[
            { label: 'Article', rendu: (b) => <div className="fw">{b.article}</div> },
            { label: 'Fournisseur', rendu: (b) => (b.fournisseurId ? `#${b.fournisseurId}` : '—') },
            { label: 'Quantité', rendu: (b) => (b.quantite != null ? `${b.quantite} ${b.unite || ''}` : '—') },
            { label: 'Date du besoin', rendu: (b) => fmtDate(b.dateBesoin) },
            { label: 'Statut', rendu: (b) => <span className={`dash-badge ${b.statut === 'RECU' ? '' : b.statut === 'ANNULE' ? 'tone-red' : 'tone-yellow'}`}>{libelle(STATUTS_BESOIN, b.statut)}</span> },
            { label: 'Observations', rendu: (b) => valeurOuTiret(b.observations) },
          ]}
        />
      )}

      {histo && d && (
        <DashModal title={histo.titre} onClose={() => setHisto(null)} large>
          <h3 className="dash-bloc-titre">Approvisionnements ({d.approvisionnements?.length || 0})</h3>
          {d.approvisionnements?.length ? (
            <ul className="dash-historique-liste">
              {d.approvisionnements.map((m) => (
                <li key={m.id}>{fmtDate(m.dateMouvement)} — {libelle([{ value: 'ENTREE', label: 'Entrée' }, { value: 'SORTIE', label: 'Sortie' }], m.type)} — article #{m.articleId} : {m.quantite}{m.motif ? ` — ${m.motif}` : ''}</li>
              ))}
            </ul>
          ) : <p className="dash-empty">Aucun approvisionnement enregistré.</p>}
          <h3 className="dash-bloc-titre">Besoins ({d.besoins?.length || 0})</h3>
          {d.besoins?.length ? (
            <ul className="dash-historique-liste">
              {d.besoins.map((b) => (
                <li key={b.id}>{b.article} — {b.quantite != null ? `${b.quantite} ${b.unite || ''}` : '—'} — {libelle(STATUTS_BESOIN, b.statut)}{b.dateBesoin ? ` — pour le ${fmtDate(b.dateBesoin)}` : ''}</li>
              ))}
            </ul>
          ) : <p className="dash-empty">Aucun besoin enregistré.</p>}
        </DashModal>
      )}
    </div>
  )
}
