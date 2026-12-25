import { useState } from 'react'
import Layout, { PageHead, Titre } from '../components/Layout'
import { usePublic } from '../context/PublicContext'
import { mediaUrl } from '../services/api'
import { formatDate } from '../data'
import ImageAgrandie from '../components/Agrandir'

export default function Actualites() {
  const { actualites, pret } = usePublic()
  const [cat, setCat] = useState('Toutes')
  const cats = ['Toutes', ...new Set(actualites.map((a) => a.categorie).filter(Boolean))]
  const liste = actualites.filter((a) => cat === 'Toutes' || a.categorie === cat)
  return (
    <Layout title="Actualités et événements">
      <PageHead titre="Actualités et événements">Événements organisés par Madipafarm, nouvelles activités, annonces et actualités de la ferme.</PageHead>
      <section className="wrap actualites-page">
        <Titre sous="Ce qui se passe à la ferme.">Nos publications</Titre>
        {cats.length > 1 && <div className="chips centre"><button type="button" className={cat === 'Toutes' ? 'actif' : ''} onClick={() => setCat('Toutes')}>Toutes</button>{cats.slice(1).map((c) => <button key={c} type="button" className={cat === c ? 'actif' : ''} onClick={() => setCat(c)}>{c}</button>)}</div>}
        {pret && liste.length === 0
          ? <p className="centre">Aucune publication pour le moment.</p>
          : <div className="cartes actualites-grid">
            {liste.map((a, i) => <article className={`carte-actu reveal ${i % 2 ? 'from-right' : 'from-left'}`} key={a.id}>
              {a.image && <ImageAgrandie src={mediaUrl(a.image)} alt={a.titre} />}
              <div><span className="cat">{a.categorie}{a.date ? ` · ${formatDate(a.date)}` : ''}</span><h3>{a.titre}</h3><p>{a.description}</p></div>
            </article>)}
          </div>}
      </section>
    </Layout>
  )
}
