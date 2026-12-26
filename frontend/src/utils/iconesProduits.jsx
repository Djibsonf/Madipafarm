import { GiCow, GiSheep, GiGoat, GiChicken, GiWheat, GiMilkCarton } from 'react-icons/gi'
import { FaDrumstickBite, FaEgg, FaFish } from 'react-icons/fa6'

export const IconesOvinCaprin = () => <span className="icones-ovins"><GiSheep key="mouton" /><GiGoat key="chevre" /></span>
export const IconesVolailles = () => <span className="icones-ovins"><GiChicken key="volaille" /><FaEgg key="oeuf" /></span>

const normaliser = (v) => String(v || '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '')

const choisir = (texte) => {
  if (!texte) return null
  if (/lait|fromage|yaourt|laitier/.test(texte)) return GiMilkCarton
  if (/\bmouton|\bchevre|\bovin|\bcaprin/.test(texte)) return IconesOvinCaprin
  const volaille = /volaille|poulet|dinde|coq/.test(texte)
  const oeuf = /oeuf/.test(texte)
  if (volaille && oeuf) return IconesVolailles
  if (oeuf) return FaEgg
  if (volaille) return GiChicken
  if (/piscic|poisson/.test(texte)) return FaFish
  if (/agricul|legume|fruit|cereale|horti/.test(texte)) return GiWheat
  if (/\bbovin|viande|boeuf|embouche/.test(texte)) return GiCow
  return null
}

/** Choisit une icône selon le nom du produit, puis sa catégorie. */
export function iconeProduit(produit = {}) {
  return choisir(normaliser(produit.nom)) || choisir(normaliser(produit.categorie)) || FaDrumstickBite
}
