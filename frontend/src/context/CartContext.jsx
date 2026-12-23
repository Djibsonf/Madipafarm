import { createContext, useContext, useEffect, useState } from 'react'

const CartContext = createContext(null)
const CLE = 'madipafarm_panier'

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem(CLE)) || [] } catch { return [] }
  })
  useEffect(() => { localStorage.setItem(CLE, JSON.stringify(items)) }, [items])

  const ajouter = (produit, quantite = 1) => setItems((prev) => {
    const found = prev.find((i) => i.id === produit.id)
    if (found) return prev.map((i) => i.id === produit.id ? { ...i, quantite: i.quantite + quantite } : i)
    return [...prev, { id: produit.id, nom: produit.nom, prix: produit.prix, image: produit.image, quantite }]
  })
  const majQuantite = (id, quantite) => setItems((prev) => prev.map((i) => i.id === id ? { ...i, quantite } : i))
  const retirer = (id) => setItems((prev) => prev.filter((i) => i.id !== id))
  const vider = () => setItems([])
  const count = items.reduce((s, i) => s + i.quantite, 0)
  const total = items.reduce((s, i) => s + (i.prix || 0) * i.quantite, 0)

  return <CartContext.Provider value={{ items, ajouter, majQuantite, retirer, vider, count, total }}>
    {children}
  </CartContext.Provider>
}

export const useCart = () => useContext(CartContext)
