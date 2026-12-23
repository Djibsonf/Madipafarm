import { Link } from 'react-router-dom'
import { FaArrowRight, FaPhone, FaCalendarCheck } from 'react-icons/fa6'
import Layout from '../components/Layout'
import { Bienvenue, Activites, SelectionProduits, BandeProduits, BandeFormations, Galerie, ActualitesBloc } from '../components/Blocs'
import { usePublic } from '../context/PublicContext'

const TitreHero = ({ texte }) => {
  const t = (texte || '').trim()
  const defaut = /^L[’']élevage de demain\s+commence\s+aujourd[’']hui\.?$/i.test(t)
  if (!t || defaut) {
    return <h1><span className="nowrap">L’élevage de demain</span><br /><span className="nowrap">commence <em>aujourd’hui.</em></span></h1>
  }
  const parties = t.split(/\s+commence\s+/i)
  if (parties.length === 2) {
    const suite = /^aujourd[’']hui\.?$/i.test(parties[1]) ? <em>{parties[1]}</em> : parties[1]
    return (
      <h1>
        <span className="nowrap">{parties[0]}</span><br />
        <span className="nowrap">commence {suite}</span>
      </h1>
    )
  }
  return <h1>{t}</h1>
}

export default function Home() {
  const { pages } = usePublic()
  const page = pages?.accueil
  return (
    <Layout title="Accueil">
      <section className="hero reveal from-top">
        <div>
          <TitreHero texte={page?.titre} />
          <p>{page?.sousTitre || 'Une ferme intégrée au service de l’agriculture et de l’élevage.'}</p>
          <Link className="btn" to="/nos-activites">Découvrir nos activités <FaArrowRight /></Link>
          <Link className="btn contour" to="/contact"><FaPhone /> Nous contacter</Link>
          <Link className="btn contour" to="/formations#reserver"><FaCalendarCheck /> Réserver</Link>
        </div>
      </section>
      <Bienvenue /><Activites /><SelectionProduits /><BandeProduits /><BandeFormations /><Galerie /><ActualitesBloc />
    </Layout>
  )
}
