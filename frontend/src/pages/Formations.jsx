import Layout, { PageHead, Titre } from '../components/Layout'
import { WA, formatDate } from '../data'
import { mediaUrl } from '../services/api'
import { usePublic } from '../context/PublicContext'
import { Link } from 'react-router-dom'
import { FaArrowRight, FaBookOpen, FaCalendarDays, FaLaptop, FaLocationDot, FaPeopleGroup, FaTractor, FaUsers, FaSeedling, FaFish, FaCow } from 'react-icons/fa6'
import { GiSheep } from 'react-icons/gi'
import ImageAgrandie from '../components/Agrandir'

const icones = [FaCow, FaCow, GiSheep, FaFish, FaSeedling, FaTractor]

export default function Formations() {
  const { formations, pret } = usePublic()
  return (
    <Layout title="Formations">
      <PageHead titre="Formations et accompagnement">Apprendre, entreprendre et progresser grâce à des contenus pratiques inspirés de l’expérience de Madipafarm.</PageHead>
      <section className="wrap formations-page" id="reserver">
        <div className="texte-large intro-activites reveal from-right"><Titre sous="Des connaissances accessibles aux porteurs de projets et aux passionnés du monde agricole.">Se former aux métiers de la ferme</Titre><p>Madipafarm propose des formations pratiques liées à ses activités. Seules les formations publiées et ouvertes aux inscriptions sont réservables, dans la limite des places disponibles et de la date limite.</p></div>
        {pret && formations.length === 0
          ? <p className="centre">Aucune formation publiée pour le moment.</p>
          : <div className="formations-grid">
            {formations.map((f, i) => {
              const Icon = icones[i % icones.length] || FaSeedling
              return <article className={`formation-card reveal ${i % 2 ? 'from-right' : 'from-left'}`} key={f.id} id={f.id}>
                {f.image && <div className="formation-photo"><ImageAgrandie src={mediaUrl(f.image)} alt={f.titre} /></div>}
                <Icon className="formation-icon" /><span className="cat">{f.chargement ? 'Chargement…' : 'Inscriptions ouvertes'}</span>
                <h2>{f.titre}</h2><p>{f.description}</p>
                <div className="infos-formation">
                  {f.duree && <span><FaBookOpen /> {f.duree}</span>}
                  <span><FaCalendarDays /> {f.dateDebut && f.dateFin ? `${formatDate(f.dateDebut)} → ${formatDate(f.dateFin)}` : 'Dates à confirmer'}</span>
                  {f.lieu && <span><FaLocationDot /> {f.lieu}</span>}
                  <span><FaUsers /> {f.placesRestantes} places restantes / {f.placesMax}</span>
                  <span><b>{f.prix != null ? `${f.prix} FCFA` : 'Gratuit / sur demande'}</b>{f.dateLimite ? ` · Limite : ${formatDate(f.dateLimite)}` : ''}</span>
                </div>
                {(f.objectifs.length > 0 || f.programme.length > 0 || f.conditions) && <details><summary>Objectifs et programme</summary>
                  {f.objectifs.length > 0 && <ul>{f.objectifs.map((o) => <li key={o}>{o}</li>)}</ul>}
                  {f.programme.length > 0 && <p>Programme : {f.programme.join(' · ')}</p>}
                  {f.conditions && <p>Conditions : {f.conditions}</p>}
                </details>}
                <div className="actions">
                  {f.chargement ? <button className="btn" disabled>Chargement…</button>
                    : <Link className="btn" to={`/reservation/${f.id}`}>Inscrire <FaArrowRight /></Link>}
                  <a href={WA(`Bonjour Madipafarm, je souhaite des informations sur la formation : ${f.titre}.`)} target="_blank" rel="noreferrer">WhatsApp</a>
                </div>
              </article>
            })}
          </div>}
      </section>
      <section className="parcours-formation reveal from-left"><div className="wrap"><Titre sous="Un accompagnement adapté à votre besoin.">Comment participer ?</Titre><div className="parcours-grid"><article className="reveal from-left"><span>01</span><FaLaptop /><h3>Choisir un thème</h3><p>Indiquez le domaine qui vous intéresse et votre objectif.</p></article><article className="reveal from-bottom"><span>02</span><FaBookOpen /><h3>Recevoir les informations</h3><p>Demandez le programme, le format, les dates et les conditions de participation.</p></article><article className="reveal from-right"><span>03</span><FaPeopleGroup /><h3>Confirmer l’inscription</h3><p>L’équipe vous communiquera les modalités d’inscription et de suivi.</p></article></div></div></section>
      <section className="bande-texte reveal from-right"><div className="wrap"><h2>Vous avez un projet agricole ?</h2><p>Présentez votre idée à Madipafarm pour être orienté vers la thématique la plus adaptée.</p><a className="btn jaune" href={WA('Bonjour, j’ai un projet agricole et je souhaite être orienté vers une formation.')} target="_blank" rel="noreferrer">Échanger avec Madipafarm <FaArrowRight /></a></div></section>
    </Layout>
  )
}
