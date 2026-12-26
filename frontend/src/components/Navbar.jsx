import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { usePublic } from '../context/PublicContext'
import { mediaUrl } from '../services/api'
import { GiCow, GiSheep, GiGoat, GiChicken, GiWheat } from 'react-icons/gi'
import { FaFish } from 'react-icons/fa6'
import { iconeProduit, IconesOvinCaprin } from '../utils/iconesProduits'

const iconesActivites = {
  bovins: GiCow,
  'ovins-caprins': IconesOvinCaprin,
  aviculture: GiChicken,
  agriculture: GiWheat,
  pisciculture: FaFish,
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { key } = useLocation()
  const { count } = useCart()
  const { activites, produits, parametres } = usePublic()
  const Menu = ({ to, icon, titre, items }) => (
    <div className="drop">
      <NavLink to={to} onClick={() => setOpen(false)}><i className={`bi ${icon}`}></i> {titre} <i className="bi bi-chevron-down"></i></NavLink>
      <div>{items.map(([id, t, Icon], i) => (
        <Link key={`${to}-${id ?? i}`} to={`${to}#${id}`} onClick={() => setOpen(false)}>
          {Icon ? <span className="drop-icone"><Icon /></span> : <i className="bi bi-dot drop-icone"></i>}
          <span>{t}</span>
        </Link>
      ))}</div>
    </div>
  )
  return (
    <header key={key}>
      <Link className="logo" to="/"><img src={mediaUrl(parametres?.logoUrl) || '/logo.webp'} alt={parametres?.nomPlateforme || 'Madipa Farm'} /></Link>
      <button className="menu-btn" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu">
        <i className={`bi ${open ? 'bi-x-lg' : 'bi-list'}`}></i>
      </button>
      <nav className={open ? 'open' : ''}>
        <NavLink to="/" onClick={() => setOpen(false)}><i className="bi bi-house-door"></i> Accueil</NavLink>
        {Menu({ to: '/nos-activites', icon: 'bi-grid', titre: 'Nos activités', items: activites.map((a) => [a.id, a.titre, iconesActivites[a.id]]) })}
        {Menu({ to: '/nos-produits', icon: 'bi-basket', titre: 'Nos produits', items: produits.map((p) => [p.id, p.nom, iconeProduit(p)]) })}
        <NavLink to="/formations" onClick={() => setOpen(false)}><i className="bi bi-mortarboard"></i> Formations</NavLink>
        <NavLink to="/apropos" onClick={() => setOpen(false)}><i className="bi bi-info-circle"></i> À propos</NavLink>
        <NavLink to="/contact" onClick={() => setOpen(false)}><i className="bi bi-envelope"></i> Contact</NavLink>
        <NavLink to="/galerie" onClick={() => setOpen(false)}><i className="bi bi-images"></i> Galerie</NavLink>
        <NavLink to="/actualites" onClick={() => setOpen(false)}><i className="bi bi-newspaper"></i> Actualités</NavLink>
        <NavLink to="/suivi" onClick={() => setOpen(false)}><i className="bi bi-search"></i> Suivre ma demande</NavLink>
      </nav>
      <div className="nav-auth">
        <NavLink to="/commande" className="panier-link" onClick={() => setOpen(false)} aria-label="Panier">
          <i className="bi bi-cart3"></i>{count > 0 && <span className="badge-count">{count}</span>}
        </NavLink>
        <NavLink to="/connexion" onClick={() => setOpen(false)}><i className="bi bi-box-arrow-in-right"></i> Connexion</NavLink>
        <NavLink to="/inscription" className="btn-inscrire" onClick={() => setOpen(false)}><i className="bi bi-person-plus"></i> Inscription</NavLink>
      </div>
    </header>
  )
}
