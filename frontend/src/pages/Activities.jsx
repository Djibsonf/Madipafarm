import Layout, { PageHead, Titre } from '../components/Layout'
import { WA } from '../data'
import { mediaUrl } from '../services/api'
import { usePublic } from '../context/PublicContext'
import { FaArrowRight } from 'react-icons/fa6'
import ImageAgrandie from '../components/Agrandir'

export default function Activities() {
  const { activites, pret } = usePublic()
  return (
    <Layout title="Nos activités">
      <PageHead titre="Nos activités">Plusieurs filières complémentaires réunies au sein d’une même exploitation : élevage, agriculture et pisciculture.</PageHead>
      <section className="wrap activites-detail">
        {pret && activites.length === 0
          ? <p className="centre">Aucune activité publiée pour le moment.</p>
          : activites.map((a, i) => (
            <article className={`activite-detail reveal ${i % 2 ? 'reverse from-right' : 'from-left'}`} id={a.id} key={a.id}>
              {a.image && <ImageAgrandie src={mediaUrl(a.image)} alt={a.titre} onError={(e) => { e.currentTarget.style.display = 'none' }} />}
              <div>
                <span className="sur-titre">Filière {String(i + 1).padStart(2, '0')}</span>
                <h2>{a.titre}</h2>
                {a.descriptionCourte && <p>{a.descriptionCourte}</p>}
                {a.description && a.description !== a.descriptionCourte && <p>{a.description}</p>}
                {a.objectifs.length > 0 && <><h3>Objectifs</h3><ul>{a.objectifs.map((o) => <li key={o}>{o}</li>)}</ul></>}
                {a.particularites.length > 0 && <><h3>Particularités</h3><ul>{a.particularites.map((o) => <li key={o}>{o}</li>)}</ul></>}
                {a.infos && <p>{a.infos}</p>}
                <a className="lien-action" href={WA(`Bonjour Madipafarm, je souhaite en savoir plus sur votre activité : ${a.titre}.`)} target="_blank" rel="noreferrer">En savoir plus sur cette activité <FaArrowRight /></a>
              </div>
            </article>
          ))}
      </section>
      <section className="bande-texte reveal from-left"><div className="wrap"><h2>Vous souhaitez vous lancer dans une activité agricole ?</h2><p>Découvrez les formations et contactez Madipafarm pour échanger sur votre projet.</p><a className="btn jaune" href={WA('Bonjour, je souhaite échanger sur un projet agricole avec Madipafarm.')} target="_blank" rel="noreferrer">Parler de mon projet <FaArrowRight /></a></div></section>
    </Layout>
  )
}
