import { useState } from 'react'
import ModuleCrud, { Onglets } from '../../../components/dash/ModuleCrud'
import {
  CATEGORIES_STOCK, TYPES_MOUVEMENT, libelle, fmtDate, valeurOuTiret,
} from '../../../components/dash/libelles'

const REF_ARTICLES = '/stocks'
const REF_FOURNISSEURS = '/fournisseurs'
const optArticle = (a) => `${a.nom} (${a.quantite ?? 0} ${a.unite || ''})`
const optFournisseur = (f) => f.raisonSociale

const CHAMPS_ARTICLE = [
  { nom: 'nom', label: 'Nom de l’article', requis: true, maxLength: 150, placeholder: 'Ex : Vaccin Newcastle' },
  { nom: 'categorie', label: 'Catégorie', type: 'select', options: CATEGORIES_STOCK, requis: true },
  { nom: 'unite', label: 'Unité', maxLength: 30, placeholder: 'Ex : dose, kg, sac…' },
  { nom: 'quantite', label: 'Quantité disponible', type: 'decimal' },
  { nom: 'seuilAlerte', label: 'Seuil d’alerte', type: 'decimal', aide: 'Une alerte est créée quand la quantité atteint ce seuil.' },
  { nom: 'datePeremption', label: 'Date de péremption', type: 'date', aide: 'Une alerte est créée 30 jours avant la date.' },
  { nom: 'fournisseurId', label: 'Fournisseur', type: 'ref', endpoint: REF_FOURNISSEURS, optionLabel: optFournisseur },
  { nom: 'observations', label: 'Observations', type: 'zone', rows: 2 },
]

const CHAMPS_MOUVEMENT = [
  { nom: 'articleId', label: 'Article', type: 'ref', endpoint: REF_ARTICLES, optionLabel: optArticle, requis: true },
  { nom: 'type', label: 'Type de mouvement', type: 'select', options: TYPES_MOUVEMENT, requis: true, defaut: 'ENTREE' },
  { nom: 'quantite', label: 'Quantité', type: 'decimal', requis: true },
  { nom: 'dateMouvement', label: 'Date du mouvement', type: 'date', requis: true },
  { nom: 'fournisseurId', label: 'Fournisseur (entrée)', type: 'ref', endpoint: REF_FOURNISSEURS, optionLabel: optFournisseur },
  { nom: 'motif', label: 'Motif', maxLength: 200, placeholder: 'Ex : achat, consommation, soins…' },
  { nom: 'observations', label: 'Observations', type: 'zone', rows: 2 },
]

export default function Stocks() {
  const [onglet, setOnglet] = useState('articles')

  return (
    <div className="dash-page">
      <Onglets
        actif={onglet}
        onChange={setOnglet}
        onglets={[
          { id: 'articles', label: 'Articles en stock' },
          { id: 'mouvements', label: 'Entrées / sorties' },
        ]}
      />

      {onglet === 'articles' && (
        <ModuleCrud
          titre="Stocks de l’exploitation"
          endpoint="/stocks"
          champs={CHAMPS_ARTICLE}
          intituleBouton="Nouvel article"
          titreModale="article"
          libelleElement={(a) => a.nom}
          filtres={[{ nom: 'categorie', label: 'Catégorie', options: CATEGORIES_STOCK }]}
          recherche={(a) => `${a.nom || ''} ${a.observations || ''}`}
          colonnes={[
            { label: 'Article', rendu: (a) => <div className="fw">{a.nom}</div> },
            { label: 'Catégorie', rendu: (a) => libelle(CATEGORIES_STOCK, a.categorie) },
            { label: 'Quantité', rendu: (a) => `${a.quantite ?? 0} ${a.unite || ''}` },
            { label: 'Seuil d’alerte', rendu: (a) => (a.seuilAlerte ? `${a.seuilAlerte} ${a.unite || ''}` : '—') },
            { label: 'Péremption', rendu: (a) => fmtDate(a.datePeremption) },
            { label: 'Statut', rendu: (a) => {
              const q = Number(a.quantite || 0)
              const seuil = Number(a.seuilAlerte || 0)
              const jours = a.datePeremption ? Math.ceil((new Date(a.datePeremption).getTime() - Date.now()) / 86400000) : null
              if (seuil > 0 && q <= seuil) return <span className="dash-badge tone-red">Stock faible</span>
              if (jours != null && jours < 0) return <span className="dash-badge tone-red">Périmé</span>
              if (jours != null && jours <= 30) return <span className="dash-badge tone-yellow">Péremption proche</span>
              return <span className="dash-badge">OK</span>
            } },
          ]}
        />
      )}

      {onglet === 'mouvements' && (
        <ModuleCrud
          titre="Mouvements de stock"
          endpoint="/stocks/mouvements"
          champs={CHAMPS_MOUVEMENT}
          edition={false}
          suppression={false}
          intituleBouton="Nouveau mouvement"
          titreModale="mouvement"
          aideFormulaire="Une entrée augmente le stock de l’article, une sortie le diminue. Le stock disponible est contrôlé."
          libelleElement={(m) => `${m.type} du ${fmtDate(m.dateMouvement)}`}
          filtres={[{ nom: 'type', label: 'Type', options: TYPES_MOUVEMENT }]}
          recherche={(m) => `${m.motif || ''} ${m.observations || ''}`}
          colonnes={[
            { label: 'Date', rendu: (m) => fmtDate(m.dateMouvement) },
            { label: 'Article', rendu: (m) => `#${m.articleId}` },
            { label: 'Type', rendu: (m) => <span className={`dash-badge ${m.type === 'ENTREE' ? '' : 'tone-yellow'}`}>{libelle(TYPES_MOUVEMENT, m.type)}</span> },
            { label: 'Quantité', rendu: (m) => m.quantite },
            { label: 'Fournisseur', rendu: (m) => (m.fournisseurId ? `#${m.fournisseurId}` : '—') },
            { label: 'Motif', rendu: (m) => valeurOuTiret(m.motif) },
          ]}
        />
      )}
    </div>
  )
}
