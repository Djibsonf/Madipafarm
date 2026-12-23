import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Layout, { PageHead } from '../components/Layout'
import { WA } from '../data'
import { mediaUrl } from '../services/api'
import { usePublic } from '../context/PublicContext'
import { useCart } from '../context/CartContext'
import { FaArrowRight, FaEgg, FaFish } from 'react-icons/fa6'
import { GiMilkCarton, GiCow, GiSheep, GiGoat, GiWheat } from 'react-icons/gi'

const IconesOvinCaprin = () => <><GiSheep /><GiGoat /></>
const iconesProduits = { lait: GiMilkCarton, bovins: GiCow, 'ovins-caprins': IconesOvinCaprin, volaille: FaEgg, agricoles: GiWheat, poissons: FaFish }

export default function Products() {
  const { produits, categoriesProduits, pret } = usePublic()
  const [categorie, setCategorie] = useState('Tous')
  const [recherche, setRecherche] = useState('')
  const navigate = useNavigate()
  const { ajouter } = useCart()
  const liste = produits.filter((p) =>
    (categorie === 'Tous' || p.categorie === categorie) &&
    `${p.nom} ${p.description} ${p.categorie}`.toLowerCase().includes(recherche.toLowerCase())
  )
  const commander = (p) => {
    ajouter({ id: p.id, nom: p.nom, prix: p.prix, image: mediaUrl(p.image) }, 1)
    navigate('/commande')
  }

  return (
    <Layout title="Nos produits">
      <PageHead titre="Nos produits">Découvrez les différentes productions liées aux activités de Madipafarm et commandez en ligne sans paiement obligatoire.</PageHead>
      <section className="wrap produits-page">
        <div className="filtres reveal from-right">
          <label className="search"><i className="bi bi-search"></i> <input type="search" placeholder="Rechercher un produit..." value={recherche} onChange={(e) => setRecherche(e.target.value)} /></label>
          <div className="chips">{categoriesProduits.map((c) => <button key={c} type="button" className={categorie === c ? 'actif' : ''} onClick={() => setCategorie(c)}>{c}</button>)}</div>
        </div>
        {pret && liste.length === 0
          ? <p className="centre">Aucun produit publié pour le moment.</p>
          : <div className="produits-grid">
            {liste.map((p, i) => {
              const Icon = iconesProduits[p.id] || GiWheat
              return <article className={`produit-card reveal ${i % 2 ? 'from-right' : 'from-left'}`} id={p.id} key={p.id}>
                {p.image && <div className="produit-photo"><img src={mediaUrl(p.image)} alt={p.nom} /></div>}
                <div className="produit-num">{String(i + 1).padStart(2, '0')}</div>
                <Icon className="produit-icon" /><span className="cat">{p.categorie}</span><h2>{p.nom}</h2>
                <p>{p.description}</p>{p.infos && <p className="infos">{p.infos}</p>}
                <div className="prix"><b>{p.prix != null ? `${p.prix} FCFA` : 'Sur demande'}</b><span className="dispo">{p.disponible ? 'Disponible' : 'Indisponible'}</span></div>
                <div className="actions">
                  <button className="btn" type="button" disabled={!p.disponible} onClick={() => commander(p)}>Commander <FaArrowRight /></button>
                  <a href={WA(`Bonjour Madipafarm, je souhaite des informations sur : ${p.nom}.`)} target="_blank" rel="noreferrer">WhatsApp</a>
                </div>
              </article>
            })}
          </div>}
        <div className="panier-rappel reveal from-left"><span>Vous pouvez ajouter plusieurs produits à votre panier avant de valider.</span><Link className="btn jaune" to="/commande">Voir mon panier <FaArrowRight /></Link></div>
      </section>
      <section className="bande-texte reveal from-right"><div className="wrap"><h2>Une commande ou une demande de renseignements ?</h2><p>Écrivez-nous pour connaître les produits disponibles, les prix et les conditions de retrait ou de livraison.</p><a className="btn jaune" href={WA('Bonjour Madipafarm, je souhaite obtenir des informations sur vos produits.')} target="_blank" rel="noreferrer">Contacter la ferme <FaArrowRight /></a></div></section>
    </Layout>
  )
}
