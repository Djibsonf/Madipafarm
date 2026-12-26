/** Libellés et formats partagés des espaces connectés. */

export const ETAT_PUBLICATION = [
  { value: 'BROUILLON', label: 'Brouillon' },
  { value: 'PUBLIE', label: 'Publié' },
  { value: 'MASQUE', label: 'Masqué' },
]

export const STATUT_COMMANDE = [
  { value: 'NOUVELLE', label: 'Nouvelle' },
  { value: 'CONFIRMEE', label: 'Confirmée' },
  { value: 'LIVREE_RETIREE', label: 'Livrée / Retirée' },
  { value: 'ANNULEE', label: 'Annulée' },
]

export const STATUT_INSCRIPTION = [
  { value: 'EN_ATTENTE', label: 'En attente' },
  { value: 'CONFIRMEE', label: 'Confirmée' },
  { value: 'REFUSEE', label: 'Refusée' },
  { value: 'TERMINEE', label: 'Terminée' },
  { value: 'ANNULEE', label: 'Annulée' },
]

export const STATUT_FORMATION = [
  { value: 'BROUILLON', label: 'Brouillon' },
  { value: 'PUBLIE', label: 'Publiée' },
  { value: 'DEPUBLIE', label: 'Dépubliée' },
  { value: 'CLOTUREE', label: 'Clôturée' },
  { value: 'ANNULEE', label: 'Annulée' },
]

export const ROLES = [
  { value: 'ADMINISTRATEUR', label: 'Administrateur' },
  { value: 'RESPONSABLE', label: 'Responsable' },
  { value: 'CLIENT', label: 'Client' },
]

export const ROLES_CREATION = ROLES.filter((r) => r.value !== 'CLIENT')

export const ORIGINES_CLIENT = [
  { value: 'SITE_WEB', label: 'Site web' },
  { value: 'MANUEL', label: 'Ajout manuel' },
  { value: 'COMPTE', label: 'Compte client' },
]

export const CATEGORIES_ACTUALITE = [
  { value: 'Actualité', label: 'Actualité' },
  { value: 'Formation', label: 'Formation' },
  { value: 'Engagement', label: 'Engagement' },
  { value: 'Événement', label: 'Événement' },
]

export const MODES_FORMATION = [
  { value: 'PRESENTIEL', label: 'Présentiel' },
  { value: 'EN_LIGNE', label: 'En ligne' },
]

export const CATEGORIES_GALERIE = [
  { value: 'ELEVAGE', label: 'Élevage' },
  { value: 'AGRICULTURE', label: 'Agriculture' },
  { value: 'AVICULTURE', label: 'Aviculture' },
  { value: 'PISCICULTURE', label: 'Pisciculture' },
  { value: 'FORMATIONS', label: 'Formations' },
  { value: 'EVENEMENTS', label: 'Événements' },
  { value: 'INSTALLATIONS', label: 'Installations' },
]

const labelDe = (liste, valeur) => liste.find((o) => o.value === valeur)?.label || (valeur ? String(valeur).replace(/_/g, ' ') : '—')

export const libelle = (liste, valeur) => labelDe(liste, valeur)

export const tonStatut = (valeur) => {
  if (['ANNULEE', 'REFUSEE', 'MASQUE', 'DEPUBLIE', 'CLOTUREE'].includes(valeur)) return 'tone-red'
  if (['NOUVELLE', 'EN_ATTENTE', 'BROUILLON'].includes(valeur)) return 'tone-yellow'
  return ''
}

export const fmtMontant = (v) => (v == null || v === '' ? '—' : `${Number(v).toLocaleString('fr-FR')} FCFA`)

export const fmtDate = (v) => (v ? new Date(v).toLocaleDateString('fr-FR') : '—')

export const fmtDateHeure = (v) => (v ? new Date(v).toLocaleString('fr-FR') : '—')

export const valeurOuTiret = (v) => (v === null || v === undefined || v === '' ? '—' : v)

/* Libellés de l'exploitation (espace Responsable) */

export const ESPECES_ANIMAL = [
  { value: 'BOVIN', label: 'Bovin' },
  { value: 'OVIN', label: 'Ovin' },
  { value: 'CAPRIN', label: 'Caprin' },
  { value: 'VOLAILLE', label: 'Volaille' },
  { value: 'PORCIN', label: 'Porcin' },
  { value: 'EQUIN', label: 'Équin' },
  { value: 'PISCICOLE', label: 'Piscicole' },
  { value: 'AUTRE', label: 'Autre' },
]

export const SEXES = [
  { value: 'MALE', label: 'Mâle' },
  { value: 'FEMELLE', label: 'Femelle' },
]

export const ETATS_ANIMAL = [
  { value: 'VIVANT', label: 'Vivant' },
  { value: 'VENDU', label: 'Vendu' },
  { value: 'DECEDE', label: 'Décédé' },
  { value: 'TRANSFERE', label: 'Transféré' },
]

export const MODES_ACQUISITION = [
  { value: 'NAISSANCE', label: 'Naissance' },
  { value: 'ACHAT', label: 'Achat' },
  { value: 'DON', label: 'Don' },
  { value: 'TRANSFERT', label: 'Transfert' },
  { value: 'AUTRE', label: 'Autre' },
]

export const TYPES_SANTE = [
  { value: 'MALADIE', label: 'Maladie' },
  { value: 'CONSULTATION', label: 'Consultation vétérinaire' },
  { value: 'VACCINATION', label: 'Vaccination' },
  { value: 'TRAITEMENT', label: 'Traitement' },
  { value: 'AUTRE', label: 'Autre' },
]

export const STATUTS_GESTATION = [
  { value: 'EN_COURS', label: 'En cours' },
  { value: 'TERMINEE', label: 'Terminée' },
  { value: 'AVORTEE', label: 'Avortée' },
]

export const TYPES_ALIMENT = [
  { value: 'FOURRAGE', label: 'Fourrage' },
  { value: 'CONCENTRE', label: 'Concentré' },
  { value: 'CEREALE', label: 'Céréale' },
  { value: 'PROVENDE', label: 'Provende' },
  { value: 'COMPLEMENT', label: 'Complément alimentaire' },
  { value: 'AUTRE', label: 'Autre' },
]

export const TYPES_PRODUCTION = [
  { value: 'LAIT', label: 'Lait' },
  { value: 'OEUFS', label: 'Œufs' },
  { value: 'VIANDE', label: 'Viande' },
  { value: 'PRODUITS_AGRICOLES', label: 'Produits agricoles' },
  { value: 'PISCICULTURE', label: 'Pisciculture' },
  { value: 'AUTRE', label: 'Autre' },
]

export const STATUTS_TACHE = [
  { value: 'A_FAIRE', label: 'À faire' },
  { value: 'EN_COURS', label: 'En cours' },
  { value: 'TERMINEE', label: 'Terminée' },
]

export const FILTRES_TACHE = [
  { value: 'A_FAIRE', label: 'À faire' },
  { value: 'EN_COURS', label: 'En cours' },
  { value: 'TERMINEE', label: 'Terminée' },
  { value: 'EN_RETARD', label: 'En retard' },
]

export const PRIORITES_TACHE = [
  { value: 'BASSE', label: 'Basse' },
  { value: 'MOYENNE', label: 'Moyenne' },
  { value: 'HAUTE', label: 'Haute' },
  { value: 'URGENTE', label: 'Urgente' },
]

export const CATEGORIES_STOCK = [
  { value: 'ALIMENT', label: 'Aliment' },
  { value: 'VACCIN', label: 'Vaccin' },
  { value: 'MEDICAMENT', label: 'Médicament' },
  { value: 'SEMENCE', label: 'Semence' },
  { value: 'ENGRAIS', label: 'Engrais' },
  { value: 'PHYTOSANITAIRE', label: 'Produit phytosanitaire' },
  { value: 'MATERIEL_AGRICOLE', label: 'Matériel agricole' },
  { value: 'MATERIEL_ELEVAGE', label: 'Matériel d’élevage' },
  { value: 'AUTRE', label: 'Autre' },
]

export const TYPES_MOUVEMENT = [
  { value: 'ENTREE', label: 'Entrée' },
  { value: 'SORTIE', label: 'Sortie' },
]

export const STATUTS_VALIDATION = [
  { value: 'EN_ATTENTE', label: 'En attente' },
  { value: 'VALIDEE', label: 'Validée' },
  { value: 'REJETEE', label: 'Rejetée' },
]

export const TYPES_OPERATION_AGRI = [
  { value: 'SEMIS', label: 'Semis' },
  { value: 'PLANTATION', label: 'Plantation' },
  { value: 'IRRIGATION', label: 'Irrigation' },
  { value: 'FERTILISATION', label: 'Fertilisation' },
  { value: 'TRAITEMENT_PHYTOSANITAIRE', label: 'Traitement phytosanitaire' },
  { value: 'RECOLTE', label: 'Récolte' },
  { value: 'AUTRE', label: 'Autre' },
]

export const STATUTS_OPERATION = [
  { value: 'PLANIFIEE', label: 'Planifiée' },
  { value: 'REALISEE', label: 'Réalisée' },
  { value: 'ANNULEE', label: 'Annulée' },
]

export const STATUTS_CULTURE = [
  { value: 'EN_COURS', label: 'En cours' },
  { value: 'RECOLTEE', label: 'Récoltée' },
  { value: 'ABANDONNEE', label: 'Abandonnée' },
]

export const TYPES_OPERATION_BASSIN = [
  { value: 'EMPOISSONNEMENT', label: 'Empoissonnement' },
  { value: 'ALIMENTATION', label: 'Distribution d’aliments' },
  { value: 'QUALITE_EAU', label: 'Qualité de l’eau' },
  { value: 'CROISSANCE', label: 'Croissance' },
  { value: 'MORTALITE', label: 'Mortalité' },
  { value: 'RECOLTE', label: 'Récolte' },
  { value: 'AUTRE', label: 'Autre' },
]

export const STATUTS_BESOIN = [
  { value: 'EN_ATTENTE', label: 'En attente' },
  { value: 'COMMANDE', label: 'Commandé' },
  { value: 'RECU', label: 'Reçu' },
  { value: 'ANNULE', label: 'Annulé' },
]

export const RAPPORTS_EXPLOITATION = [
  { value: 'cheptel', label: 'Évolution du cheptel' },
  { value: 'naissances', label: 'Naissances' },
  { value: 'mortalites', label: 'Mortalités' },
  { value: 'sante', label: 'Suivi sanitaire' },
  { value: 'vaccinations', label: 'Vaccinations' },
  { value: 'maladies', label: 'Maladies enregistrées' },
  { value: 'reproduction', label: 'Reproduction' },
  { value: 'alimentation', label: 'Consommation alimentaire' },
  { value: 'productions', label: 'Productions' },
  { value: 'agriculture', label: 'Activités agricoles' },
  { value: 'recoltes', label: 'Récoltes' },
  { value: 'stocks', label: 'Stocks' },
  { value: 'depenses', label: 'Dépenses' },
  { value: 'taches', label: 'Tâches et interventions' },
]

export const ENTITES_EXPLOITATION = [
  'Animal', 'EvenementSanitaire', 'Accouplement', 'Gestation', 'Naissance', 'Mortalite',
  'Aliment', 'Ration', 'DistributionAliment', 'Production', 'Parcelle', 'Culture',
  'OperationAgricole', 'Bassin', 'OperationBassin', 'Tache', 'ArticleStock', 'MouvementStock',
  'Fournisseur', 'BesoinApprovisionnement', 'Depense',
].map((e) => ({ value: e, label: e }))

/** Texte de badge pour un niveau d'alerte. */
export const tonNiveau = (niveau) => {
  if (niveau === 'CRITIQUE') return 'tone-red'
  if (niveau === 'AVERTISSEMENT') return 'tone-yellow'
  return 'tone-grey'
}
