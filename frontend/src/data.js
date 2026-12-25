// Données de secours uniquement. Les vrais contenus viennent de l'administration via /api/public/home.
let waNumero = '221788642332'

export const setWhatsapp = (numero) => {
  const propre = String(numero || '').replace(/\D/g, '')
  if (propre) waNumero = propre
}

export const WA = (t = 'Bonjour Madipa Farm, je souhaite des informations.') => `https://wa.me/${waNumero}?text=` + encodeURIComponent(t)

export const CONTACT = {
  telephone: '+221 78 864 23 32',
  telHref: 'tel:+221788642332',
  email: 'Madipaa17@gmail.com',
  adresse: 'Thiès, Sénégal',
  facebook: 'https://www.facebook.com/p/Madipafarm-61580768814438/',
  tiktok: 'https://www.tiktok.com/@madip_farm',
  instagram: 'https://www.instagram.com/madipamadipa/',
}

export const CATEGORIES_GALERIE = {
  ELEVAGE: 'Élevage',
  AGRICULTURE: 'Agriculture',
  AVICULTURE: 'Aviculture',
  PISCICULTURE: 'Pisciculture',
  FORMATIONS: 'Formations',
  EVENEMENTS: 'Événements',
  INSTALLATIONS: 'Installations',
}

export const formatDate = (date) => {
  if (!date) return ''
  const d = new Date(`${date}T00:00:00`)
  return Number.isNaN(d.getTime()) ? date : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
}

// Aperçu immédiat pendant le chargement de /api/public/home (remplacé dès la réponse du backend).
export const ACTIVITES_FALLBACK = [
  { id: 'bovins', titre: 'Élevage bovin', descriptionCourte: 'Élevage et embouche bovine.', image: '/photos/activite-bovins.webp' },
  { id: 'ovins-caprins', titre: 'Élevage ovin et caprin', descriptionCourte: 'Conduite de troupeaux de moutons et de chèvres.', image: '/photos/activite-ovins-caprins.webp' },
  { id: 'aviculture', titre: 'Aviculture', descriptionCourte: 'Production avicole de la ferme.', image: '/photos/activite-aviculture.webp' },
  { id: 'agriculture', titre: 'Agriculture et horticulture', descriptionCourte: 'Cultures horticoles et fruitières.', image: '/photos/activite-agriculture.webp' },
  { id: 'pisciculture', titre: 'Pisciculture', descriptionCourte: 'Élevage en bassins piscicoles.', image: '/photos/activite-pisciculture.webp' },
].map((a) => ({ ...a, description: a.descriptionCourte, objectifs: [], particularites: [], infos: '' }))

export const FORMATIONS_FALLBACK = [
  { titre: 'Embouche bovine', description: 'Comprendre les bases de l’embouche, le choix des animaux, l’alimentation et la commercialisation.', image: '/photos/formations.webp', placesMax: 20 },
  { titre: 'Conduite d’un élevage laitier', description: 'Alimentation, hygiène, traite et organisation de la production laitière.', image: '/photos/vie-1.webp', placesMax: 15 },
  { titre: 'Embouche ovine et caprine', description: 'Élevage des moutons et chèvres, alimentation, entretien et vente.', image: '/photos/vie-3.webp', placesMax: 20 },
  { titre: 'Pisciculture', description: 'Bassins piscicoles, qualité de l’eau, alimentation et cycle de production.', image: '/photos/activite-pisciculture.webp', placesMax: 15 },
  { titre: 'Agriculture et horticulture', description: 'Préparation des parcelles, cultures et suivi des plants.', image: '/photos/activite-agriculture.webp', placesMax: 20 },
  { titre: 'Gestion d’une ferme intégrée', description: 'Articuler plusieurs filières et organiser un projet agricole viable.', image: '/photos/vie-2.webp', placesMax: 15 },
].map((f, i) => ({
  ...f, id: `apercu-${i}`, objectifs: [], programme: [], duree: 'À définir avec l’équipe',
  dateDebut: null, dateFin: null, lieu: 'Madipafarm, Thiès', prix: null,
  placesRestantes: f.placesMax, dateLimite: null, conditions: '', statut: 'PUBLIE', reservable: false,
}))
