import { createContext, useContext, useEffect, useState } from 'react'
import { get } from '../services/api'
import { CATEGORIES_GALERIE, setWhatsapp } from '../data'

const PublicContext = createContext(null)

const enListe = (v) => (Array.isArray(v) ? v : String(v || '').split(/\r?\n|;/).map((s) => s.trim()).filter(Boolean))

export function PublicProvider({ children }) {
  const [data, setData] = useState(null)

  useEffect(() => {
    let actif = true
    get('/public/home')
      .then((d) => {
        if (!actif || !d) return
        if (d.parametres?.whatsapp) setWhatsapp(d.parametres.whatsapp)
        setData(d)
      })
      .catch(() => {})
    return () => { actif = false }
  }, [])

  const parametres = data?.parametres || null
  const pages = Object.fromEntries((data?.pages || []).map((p) => [p.cle, p]))

  const activites = (data?.activites || []).map((a) => ({
    id: a.slug,
    titre: a.titre,
    descriptionCourte: a.descriptionCourte || '',
    description: a.descriptionDetaillee || a.descriptionCourte || '',
    objectifs: enListe(a.objectifs),
    particularites: enListe(a.particularites),
    infos: a.informationsComplementaires || '',
    image: a.imageUrl || '',
  }))

  const produits = (data?.produits || []).map((p) => ({
    id: p.id,
    nom: p.nom,
    description: p.description || '',
    categorie: p.categorie || '',
    prix: p.prix ?? null,
    disponible: p.disponible !== false,
    enVedette: !!p.enVedette,
    image: p.images?.[0] || '',
    infos: p.informationsComplementaires || '',
  }))

  const formations = (data?.formations || []).map((f) => ({
    id: f.id,
    titre: f.titre,
    description: f.description || '',
    objectifs: enListe(f.objectifs),
    programme: enListe(f.programme),
    image: f.imageCouverture || '',
    duree: f.duree || '',
    dateDebut: f.dateDebut,
    dateFin: f.dateFin,
    lieu: f.lieu || '',
    prix: f.prix ?? null,
    placesMax: f.placesMax,
    placesRestantes: f.placesRestantes ?? 0,
    dateLimite: f.dateLimiteInscription,
    conditions: f.conditionsParticipation || '',
    statut: f.statut,
    reservable: !!f.reservable,
  }))

  const galerie = (data?.galerie || []).map((p) => ({
    id: p.id,
    src: p.url,
    miniature: p.miniatureUrl || p.url,
    titre: p.titre || '',
    description: p.description || '',
    categorie: CATEGORIES_GALERIE[p.categorie] || p.categorie || '',
  }))

  const actualites = (data?.actualites || []).map((a) => ({
    id: a.id,
    titre: a.titre,
    description: a.description || '',
    categorie: a.categorie || '',
    image: a.imageUrl || '',
    date: a.datePublication,
  }))

  const temoignages = (data?.temoignages || []).map((t) => ({
    id: t.id,
    nom: t.nom,
    role: t.role || '',
    texte: t.texte,
    image: t.imageUrl || '',
  }))

  const categoriesProduits = ['Tous', ...new Set(produits.map((p) => p.categorie).filter(Boolean))]

  return (
    <PublicContext.Provider value={{
      pret: !!data, parametres, pages, activites, produits, categoriesProduits,
      formations, galerie, actualites, temoignages,
    }}>
      {children}
    </PublicContext.Provider>
  )
}

export const usePublic = () => useContext(PublicContext) || {}
