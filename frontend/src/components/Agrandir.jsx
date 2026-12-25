import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

/** Image de la vitrine qui s'agrandit en plein écran quand on clique dessus. */
export default function ImageAgrandie({ src, alt = '', ...rest }) {
  const [ouvert, setOuvert] = useState(false)

  useEffect(() => {
    if (!ouvert) return
    const fermer = (e) => { if (e.key === 'Escape') setOuvert(false) }
    window.addEventListener('keydown', fermer)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', fermer)
      document.body.style.overflow = ''
    }
  }, [ouvert])

  if (!src) return null
  return (
    <>
      <img src={src} alt={alt} {...rest} onClick={() => setOuvert(true)} />
      {ouvert && createPortal(
        <div className="image-agrandie" role="dialog" aria-modal="true" aria-label={alt || 'Image agrandie'} onClick={() => setOuvert(false)}>
          <button type="button" className="image-agrandie-fermer" aria-label="Fermer" onClick={() => setOuvert(false)}>
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
          <img src={src} alt={alt} onClick={(e) => e.stopPropagation()} />
        </div>,
        document.body,
      )}
    </>
  )
}
