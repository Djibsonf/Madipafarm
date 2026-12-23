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
