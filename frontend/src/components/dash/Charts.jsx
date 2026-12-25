/** Petits diagrammes SVG/CSS pour les tableaux de bord. */

export const PALETTE_GRAPHIQUES = ['#2f7d32', '#66a84a', '#f5c518', '#4f8fbf', '#dc3545', '#8a9a90']

/** Diagramme circulaire (anneau) avec légende. */
export function Donut({ donnees = [], legendeCentre = 'Total', titre = '' }) {
  const total = donnees.reduce((somme, d) => somme + Number(d.valeur || 0), 0)
  const rayon = 54
  const circonference = 2 * Math.PI * rayon
  let cumul = 0
  const segments = donnees
    .filter((d) => Number(d.valeur || 0) > 0)
    .map((d, i) => {
      const part = Number(d.valeur) / total
      const segment = {
        label: d.label,
        valeur: Number(d.valeur),
        couleur: d.couleur || PALETTE_GRAPHIQUES[i % PALETTE_GRAPHIQUES.length],
        longueur: part * circonference,
        decalage: -cumul * circonference,
      }
      cumul += part
      return segment
    })

  return (
    <div className="dash-chart">
      <div className="dash-chart-donut">
        <svg viewBox="0 0 140 140" role="img" aria-label={titre || 'Diagramme circulaire'}>
          <circle cx="70" cy="70" r={rayon} fill="none" stroke="#eef3eb" strokeWidth="18" />
          {segments.map((s) => (
            <circle
              key={s.label}
              cx="70"
              cy="70"
              r={rayon}
              fill="none"
              stroke={s.couleur}
              strokeWidth="18"
              strokeDasharray={`${s.longueur} ${circonference - s.longueur}`}
              strokeDashoffset={s.decalage}
              transform="rotate(-90 70 70)"
            >
              <title>{`${s.label} : ${s.valeur}`}</title>
            </circle>
          ))}
        </svg>
        <div className="dash-chart-centre">
          <strong>{total}</strong>
          <span>{legendeCentre}</span>
        </div>
      </div>
      <ul className="dash-chart-legende">
        {donnees.map((d, i) => (
          <li key={d.label}>
            <span
              className="dash-chart-puce"
              style={{ background: d.couleur || PALETTE_GRAPHIQUES[i % PALETTE_GRAPHIQUES.length] }}
            />
            <span className="dash-chart-legende-label">{d.label}</span>
            <span className="dash-chart-legende-val">
              {d.valeur}{total > 0 ? ` · ${Math.round((Number(d.valeur) / total) * 100)} %` : ''}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Diagramme en barres verticales. */
export function Barres({ donnees = [], couleur = '#2f7d32', titre = '' }) {
  const max = Math.max(1, ...donnees.map((d) => Number(d.valeur || 0)))
  return (
    <div className="dash-chart-barres" role="img" aria-label={titre || 'Diagramme en barres'}>
      {donnees.map((d) => (
        <div key={d.label} className="dash-chart-barre-col" title={`${d.label} : ${d.valeur}`}>
          <span className="dash-chart-barre-val">{d.valeur}</span>
          <div className="dash-chart-barre-piste">
            <div
              className="dash-chart-barre"
              style={{ height: `${(Number(d.valeur || 0) / max) * 100}%`, background: d.couleur || couleur }}
            />
          </div>
          <span className="dash-chart-barre-label">{d.label}</span>
        </div>
      ))}
    </div>
  )
}
