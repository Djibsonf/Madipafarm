import { useState } from 'react'
import Layout, { PageHead } from '../components/Layout'
import { CATEGORIES_GALERIE } from '../data'
import { mediaUrl } from '../services/api'
import { usePublic } from '../context/PublicContext'
import ImageAgrandie from '../components/Agrandir'

const categories = ['Toutes', ...Object.values(CATEGORIES_GALERIE)]

export default function Galerie() {
  const { galerie, pret } = usePublic()
  const [cat, setCat] = useState('Toutes')
  const liste = galerie.filter((p) => cat === 'Toutes' || p.categorie === cat)
  return (
    <Layout title="Galerie">
      <PageHead titre="Galerie">Découvrez la vie à Madipa Farm en images : élevage, agriculture, aviculture, pisciculture, formations et événements.</PageHead>
      <section className="wrap galerie-page">
        <div className="chips centre">{categories.map((c) => <button key={c} type="button" className={cat === c ? 'actif' : ''} onClick={() => setCat(c)}>{c}</button>)}</div>
        {pret && liste.length === 0
          ? <p className="centre">Aucune photo publiée pour le moment.</p>
          : <div className="cartes">
            {liste.map((p, i) => <div key={p.id} className={`reveal ${i % 2 ? 'from-right' : 'from-left'}`}>
              <ImageAgrandie src={mediaUrl(p.src || p.miniature)} alt={p.titre} /><span className="legende">{p.titre}{p.categorie ? ` · ${p.categorie}` : ''}</span>
            </div>)}
          </div>}
      </section>
    </Layout>
  )
}
