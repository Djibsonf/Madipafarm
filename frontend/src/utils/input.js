/** Normalisation des saisies de formulaire. */

/** Chiffres uniquement (téléphone, code, quantité…). */
export const chiffres = (valeur) => String(valeur ?? '').replace(/\D/g, '')

/** Chiffres uniquement, limités à une longueur maximale (téléphone). */
export const chiffresLimites = (valeur, max = 15) => chiffres(valeur).slice(0, max)

/** Entier positif (1, 2, 3…) sans zéros en tête. */
export const entierPositif = (valeur) => chiffres(valeur).replace(/^0+(?=\d)/, '')

/** Entier signé (négatif, zéro, positif). */
export const entier = (valeur) => {
  const brut = String(valeur ?? '').replace(/[^\d-]/g, '')
  const negatif = brut.startsWith('-')
  const nombre = brut.replace(/-/g, '')
  return `${negatif ? '-' : ''}${nombre}`
}

/** Entier positif borné entre min et max (vide si saisie vide). */
export const entierBorne = (valeur, min = 1, max = 99) => {
  const n = entierPositif(valeur)
  if (n === '') return ''
  const nombre = Number(n)
  if (nombre < min) return String(min)
  if (nombre > max) return String(max)
  return n
}

/** Décimal positif (prix…), point décimal, deux décimales au maximum. */
export const decimalPositif = (valeur) => {
  const brut = String(valeur ?? '').replace(',', '.').replace(/[^\d.]/g, '')
  const [entierPartie, ...reste] = brut.split('.')
  const decimale = reste.join('').slice(0, 2)
  const debut = entierPartie.replace(/^0+(?=\d)/, '')
  return reste.length ? `${debut || '0'}.${decimale}` : debut
}

/** Texte sans espace (e-mail, URL, identifiant…). */
export const sansEspaces = (valeur) => String(valeur ?? '').replace(/\s+/g, '')

/** Adresse e-mail : pas d'espaces. */
export const emailInput = sansEspaces

/** Slug : minuscules, tirets, sans accents ni espaces. */
export const slugInput = (valeur) => String(valeur ?? '')
  .toLowerCase()
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')

/** Normalise une valeur selon le type du champ. */
export function normaliser(valeur, type = 'texte') {
  switch (type) {
    case 'chiffres': return chiffres(valeur)
    case 'tel': return chiffresLimites(valeur)
    case 'entier': return entier(valeur)
    case 'entierPositif': return entierPositif(valeur)
    case 'decimal': return decimalPositif(valeur)
    case 'email': return emailInput(valeur)
    case 'url': return sansEspaces(valeur)
    case 'slug': return slugInput(valeur)
    case 'texte': return String(valeur ?? '').replace(/\s{2,}/g, ' ')
    default: return valeur
  }
}

/** Indique si le champ attend une saisie numérique. */
export const estNumerique = (type) => ['chiffres', 'tel', 'entier', 'entierPositif', 'decimal'].includes(type)
