import { Link } from 'react-router-dom'
import Layout from '../components/Layout'
import { FaArrowLeft, FaArrowRight, FaBasketShopping, FaBookOpen, FaEnvelope, FaHouse, FaLeaf } from 'react-icons/fa6'

const LIENS = [
  { to: '/', titre: 'Accueil', desc: 'Découvrir la ferme et nos activités', Icon: FaHouse },
  { to: '/nos-produits', titre: 'Nos produits', desc: 'Parcourir le catalogue de la ferme', Icon: FaBasketShopping },
  { to: '/formations', titre: 'Formations', desc: 'Réserver une formation pratique', Icon: FaBookOpen },
  { to: '/contact', titre: 'Contact', desc: 'Échanger avec l’équipe Madipafarm', Icon: FaEnvelope },
]

export default function NotFound() {
  return (
    <Layout title="Page introuvable — 404">
      <section className="notfound-page">
        <div className="wrap notfound-inner">
          <span className="notfound-badge"><FaLeaf /> Erreur 404</span>
          <div className="notfound-code" aria-hidden="true">404</div>
          <h1>Cette page n’existe pas</h1>
          <p className="notfound-texte">
            Le lien que vous avez suivi est peut-être erroné ou la page a été déplacée.
            Retrouvez ci-dessous les principales sections du site.
          </p>
          <div className="notfound-actions">
            <Link className="btn jaune" to="/"><FaArrowLeft /> Retour à l’accueil</Link>
            <Link className="btn contour" to="/contact">Nous contacter <FaArrowRight /></Link>
          </div>
          <div className="notfound-liens">
            {LIENS.map(({ to, titre, desc, Icon }) => (
              <Link key={to} to={to} className="notfound-lien">
                <span className="notfound-lien-icone"><Icon /></span>
                <span><b>{titre}</b><small>{desc}</small></span>
                <FaArrowRight className="notfound-lien-fleche" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  )
}
