import { Link } from 'react-router-dom'
import { FaArrowRight, FaLeaf, FaFish } from 'react-icons/fa6'
import { GiCow, GiSheep, GiGoat, GiChicken, GiWheat } from 'react-icons/gi'
import { Wave, Titre } from './Layout'
import { formatDate } from '../data'
import { mediaUrl } from '../services/api'
import { usePublic } from '../context/PublicContext'
import produitsImg from '../assets/produits.webp'

const IconesOvinCaprin = () => <><GiSheep /><GiGoat /></>
const icones = { bovins: GiCow, 'ovins-caprins': IconesOvinCaprin, aviculture: GiChicken, agriculture: GiWheat, pisciculture: FaFish }
const Bouton = ({ to, children, c = '' }) => <Link className={'btn ' + c} to={to}>{children} <FaArrowRight /></Link>

export const Bienvenue = () => (
  <section className="bienvenue reveal from-left">
    <Wave c="#fff" />
    <img src="/photos/presentation.webp" alt="Éleveuse devant le troupeau" />
    <div>
      <Titre>Bienvenue chez Madipafarm</Titre>
      <p>Madipafarm est une ferme agricole intégrée qui allie élevage, agriculture, pisciculture et formation, pour <b>une agriculture durable et prospère.</b></p>
      <Bouton to="/apropos">En savoir plus</Bouton>
    </div>
  </section>
)
export const Activites = () => {
  const { activites } = usePublic()
  if (!activites.length) return null
  return (
    <section className="activites reveal from-right">
      <Wave c="#f8f6ec" />
      <Titre sous="Une ferme, plusieurs expertises.">Nos activités</Titre>
      <div className="wrap cartes">
        {activites.map((a) => { const I = icones[a.id] || FaLeaf; return (
          <Link key={a.id} id={a.id} to={`/nos-activites#${a.id}`}><img src={mediaUrl(a.image) || `/photos/activite-${a.id}.webp`} alt="" /><span><I /> {a.titre}</span></Link>
        ) })}
      </div>
    </section>
  )
}
export const SelectionProduits = () => {
  const { produits } = usePublic()
  if (!produits.length) return null
  const vedettes = produits.filter((p) => p.enVedette)
  const liste = (vedettes.length ? vedettes : produits).slice(0, 3)
  return (
    <section className="selection reveal from-right">
      <Wave c="#fdfaf0" />
      <Titre sous="Des produits issus de nos filières, sur demande ou sur commande.">Une sélection de nos produits</Titre>
      <div className="wrap cartes">
        {liste.map((p) => (
          <article key={p.id} className="carte-produit"><img src={mediaUrl(p.image)} alt={p.nom} />
            <div><span className="cat">{p.categorie}</span><h3>{p.nom}</h3><p>{p.description}</p>
              <b>{p.prix != null ? `${p.prix} FCFA` : 'Sur demande'}</b><span className="dispo">{p.disponible ? 'Disponible' : 'Indisponible'}</span>
              <Link to={`/nos-produits#${p.id}`}>Commander <FaArrowRight /></Link>
            </div>
          </article>
        ))}
      </div>
      <div className="wrap centre"><Bouton to="/nos-produits" c="jaune">Voir tous les produits</Bouton></div>
    </section>
  )
}
export const BandeProduits = () => (
  <section className="bande reveal from-left" style={{ backgroundImage: `linear-gradient(90deg,var(--color-vert-fonce) 40%,#14532d00 68%),url(${produitsImg})` }}>
    <Wave c="var(--color-vert-fonce)" />
    <div><h2><FaLeaf /> Nos produits</h2><p>Des produits de qualité, issus de notre ferme.</p><Bouton to="/nos-produits" c="jaune">Voir tous les produits</Bouton></div>
  </section>
)
export const BandeFormations = () => (
  <section className="formations reveal from-right">
    <Wave c="#fff" />
    <img src="/photos/formations.webp" alt="Séance de formation" />
    <div><Titre sous="Apprendre, entreprendre et réussir.">Nos formations</Titre><Bouton to="/formations">Voir nos formations</Bouton> <Bouton to="/formations#reserver" c="contour">Réserver une place</Bouton></div>
  </section>
)
export const Galerie = () => {
  const { galerie } = usePublic()
  const photos = galerie.slice(0, 5)
  if (!photos.length) return null
  return (
    <section className="galerie reveal from-left">
      <Titre>La vie à Madipafarm</Titre>
      <div className="wrap cartes">{photos.map((p) => <img key={p.id} src={mediaUrl(p.miniature || p.src)} alt={p.titre || 'La vie à la ferme'} />)}</div>
    </section>
  )
}
export const ActualitesBloc = () => {
  const { actualites } = usePublic()
  if (!actualites.length) return null
  return (
    <section className="actualites-bloc reveal from-right">
      <Wave c="#f8f6ec" />
      <Titre sous="Événements, annonces et vie de la ferme.">Actualités et événements</Titre>
      <div className="wrap cartes">
        {actualites.slice(0, 3).map((a) => (
          <article key={a.id} className="carte-actu"><img src={mediaUrl(a.image)} alt={a.titre} />
            <div><span className="cat">{a.categorie}{a.date ? ` · ${formatDate(a.date)}` : ''}</span><h3>{a.titre}</h3><p>{a.description}</p></div>
          </article>
        ))}
      </div>
      <div className="wrap centre"><Bouton to="/actualites">Toutes les actualités</Bouton></div>
    </section>
  )
}
