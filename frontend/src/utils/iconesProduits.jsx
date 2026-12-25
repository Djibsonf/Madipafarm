import { GiCow, GiSheep, GiGoat, GiChicken, GiWheat, GiMilkCarton } from 'react-icons/gi'
import { FaDrumstickBite, FaEgg, FaFish } from 'react-icons/fa6'

export const IconesOvinCaprin = () => <span className="icones-ovins"><GiSheep /><GiGoat /></span>

const normaliser = (v) => String(v || '').toLowerCase()

/** Choisit une icône selon la catégorie ou le nom du produit. */
export function iconeProduit(produit = {}) {
  const texte = `${normaliser(produit.categorie)} ${normaliser(produit.nom)}`
  if (/lait|fromage|yaourt/.test(texte)) return GiMilkCarton
  if (/mouton|ch[eè]vre|ovin|caprin/.test(texte)) return IconesOvinCaprin
  if (/bovin|viande|boeuf|bœuf/.test(texte)) return GiCow
  if (/volaille|poulet|œuf|oeuf/.test(texte)) return produit && /poulet|volaille/.test(texte) && !/œuf|oeuf/.test(texte) ? GiChicken : FaEgg
  if (/piscic|poisson/.test(texte)) return FaFish
  if (/agricul|fruit|l[eé]gume|c[eé]r[eé]ale/.test(texte)) return GiWheat
  return FaDrumstickBite
}
