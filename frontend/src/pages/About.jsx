import Layout, { PageHead, Titre } from '../components/Layout'
import { Bienvenue } from '../components/Blocs'
import { FaBullseye, FaEye, FaHandshake, FaSeedling, FaPeopleGroup } from 'react-icons/fa6'
import { usePublic } from '../context/PublicContext'

export default function About() {
  const { pages } = usePublic()
  const page = pages?.apropos
  return (
    <Layout title="À propos de Madipafarm">
      <PageHead titre={page?.titre || 'À propos de Madipafarm'}>
        {page?.sousTitre || 'Une ferme intégrée qui associe production animale, agriculture, pisciculture, transmission des savoir-faire et engagement social.'}
      </PageHead>

      <Bienvenue />

      <section className="wrap contenu-page reveal from-right">
        <Titre sous="Une aventure entrepreneuriale née de la passion du terrain.">L’histoire de Madipafarm</Titre>
        <div className="texte-large">
          <p>Madipafarm est portée par Khadija Diaw, connue sous le nom de Madipa. Son parcours l’a conduite à faire de l’entrepreneuriat agricole le cœur de son activité. Partie d’une petite expérience d’élevage, elle a progressivement développé une exploitation qui rassemble plusieurs métiers complémentaires.</p>
          <p>Installée dans la région de Thiès, la ferme s’est construite autour d’une idée simple : montrer que l’agriculture et l’élevage peuvent être organisés comme de véritables activités économiques, avec des méthodes de travail, une gestion rigoureuse et une volonté constante d’apprendre.</p>
        </div>
      </section>

      <section className="wrap contenu-page reveal from-left">
        <Titre sous="Une fondatrice, une équipe, un savoir-faire de terrain.">La fondatrice et l’équipe</Titre>
        <div className="texte-large">
          <p><b>Khadija Diaw (« Madipa »)</b> a initié Madipafarm à partir d’une première expérience d’élevage. Elle pilote aujourd’hui le développement de l’exploitation et la transmission des pratiques agricoles.</p>
          <p>Autour d’elle, une équipe assure la conduite des animaux, l’entretien des cultures, la gestion des installations et l’accueil des visiteurs et stagiaires. Les formations s’appuient sur ce travail quotidien et sur l’expérience concrète du terrain.</p>
        </div>
      </section>

      <section className="valeurs reveal from-left">
        <div className="wrap">
          <Titre sous="Les principes qui orientent nos actions au quotidien.">Notre vision, notre mission et nos valeurs</Titre>
          <div className="valeurs-grid">
            <article className="reveal from-left"><FaEye /><h3>Notre vision</h3><p>Contribuer à une agriculture sénégalaise moderne, productive et accessible, dans laquelle les exploitations locales peuvent créer de la valeur et participer à la souveraineté alimentaire.</p></article>
            <article className="reveal from-bottom"><FaBullseye /><h3>Notre mission</h3><p>Développer des activités agricoles et d’élevage complémentaires, partager les pratiques acquises sur le terrain et accompagner celles et ceux qui souhaitent entreprendre dans ces secteurs.</p></article>
            <article className="reveal from-right"><FaHandshake /><h3>Nos valeurs</h3><p>Le travail, la persévérance, l’apprentissage par la pratique, l’innovation adaptée aux réalités locales et la transmission des compétences.</p></article>
          </div>
        </div>
      </section>

      <section className="wrap contenu-page reveal from-right">
        <Titre sous="Produire, apprendre et transmettre : trois dimensions complémentaires.">Une ferme intégrée</Titre>
        <div className="texte-large">
          <p>À Madipafarm, les activités ne se limitent pas à un seul type de production. L’exploitation associe l’embouche bovine, ovine et caprine, l’aviculture, la production laitière, l’horticulture, les cultures fruitières et la pisciculture.</p>
          <p>Cette diversité permet d’aborder les réalités d’une ferme dans leur ensemble : choix des animaux, alimentation, suivi de l’élevage, organisation des cultures, entretien des installations et gestion d’une activité agricole. Les contenus de formation s’appuient notamment sur cette expérience de terrain.</p>
        </div>
      </section>

      <section className="wrap contenu-page reveal from-right">
        <Titre sous="Développer la ferme et partager ses pratiques.">Nos objectifs</Titre>
        <div className="texte-large"><ul>
          <li>Développer des filières agricoles et animales complémentaires et durables.</li>
          <li>Proposer des produits de qualité et des services de proximité aux clients.</li>
          <li>Former et accompagner les porteurs de projets agricoles.</li>
          <li>Promouvoir l’engagement social par l’initiative « Un Daara, une ferme ».</li>
        </ul></div>
      </section>

      <section className="engagement reveal from-left">
        <div className="wrap engagement-inner">
          <div><FaPeopleGroup className="engagement-icon" /><span className="sur-titre">Notre engagement social</span><h2>« Un Daara, une ferme »</h2>
            <p>À travers le concept « Un Daara, une ferme », Madipafarm porte une initiative qui vise à familiariser des jeunes talibés avec les techniques modernes d’agriculture et d’élevage. L’objectif est de leur transmettre des compétences pratiques et de leur ouvrir des perspectives d’autonomie et d’insertion.</p>
            <p>Ce projet traduit une conviction : les savoir-faire agricoles peuvent aussi être des outils de formation, de dignité et d’avenir.</p>
          </div>
          <div className="engagement-note reveal from-right"><FaSeedling /><strong>Transmettre les compétences</strong><span>Apprendre par la pratique, découvrir les métiers de la ferme et développer progressivement son autonomie.</span></div>
        </div>
      </section>
    </Layout>
  )
}
