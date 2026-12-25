import { useEffect, useMemo, useState } from 'react'

export const TAILLE_PAGE = 10

/** Découpe une liste en pages de 10 éléments et renvoie la tranche courante. */
export function usePagination(liste = [], taille = TAILLE_PAGE) {
  const [page, setPage] = useState(1)
  const total = liste.length
  const totalPages = Math.max(1, Math.ceil(total / taille))

  useEffect(() => {
    if (page > totalPages) setPage(totalPages)
  }, [page, totalPages])

  const pageCourante = Math.min(page, totalPages)
  const elements = useMemo(
    () => liste.slice((pageCourante - 1) * taille, pageCourante * taille),
    [liste, pageCourante, taille],
  )

  return {
    elements,
    page: pageCourante,
    setPage,
    totalPages,
    total,
    debut: total === 0 ? 0 : (pageCourante - 1) * taille + 1,
    fin: Math.min(pageCourante * taille, total),
  }
}

function numerosPages(page, totalPages) {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1)
  const pages = new Set([1, totalPages, page - 1, page, page + 1])
  if (page <= 3) [2, 3, 4].forEach((n) => pages.add(n))
  if (page >= totalPages - 2) [totalPages - 3, totalPages - 2, totalPages - 1].forEach((n) => pages.add(n))
  const tries = [...pages].filter((n) => n >= 1 && n <= totalPages).sort((a, b) => a - b)
  const resultat = []
  let precedent = 0
  for (const n of tries) {
    if (precedent && n - precedent > 1) resultat.push(`ellipse-${precedent}`)
    resultat.push(n)
    precedent = n
  }
  return resultat
}

/** Barre de pagination (10 éléments par page). */
export default function Pagination({ page, totalPages, setPage, total, debut, fin }) {
  if (!total) return null
  return (
    <div className="dash-pagination">
      <span className="dash-pagination-info">Affichage de {debut} à {fin} sur {total}</span>
      <div className="dash-pagination-boutons">
        <button type="button" className="dash-page-btn" onClick={() => setPage(page - 1)} disabled={page <= 1} aria-label="Page précédente">
          <i className="bi bi-chevron-left" aria-hidden="true" />
        </button>
        {numerosPages(page, totalPages).map((n) => (
          typeof n === 'number'
            ? (
              <button
                key={n}
                type="button"
                className={`dash-page-btn ${n === page ? 'active' : ''}`}
                onClick={() => setPage(n)}
                aria-label={`Page ${n}`}
                aria-current={n === page ? 'page' : undefined}
              >
                {n}
              </button>
            )
            : <span key={n} className="dash-pagination-info">…</span>
        ))}
        <button type="button" className="dash-page-btn" onClick={() => setPage(page + 1)} disabled={page >= totalPages} aria-label="Page suivante">
          <i className="bi bi-chevron-right" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
