import { useEffect, useState } from 'react'
import { get } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import ModuleCrud from '../../../components/dash/ModuleCrud'
import { TYPES_PRODUCTION, libelle, fmtDate, valeurOuTiret } from '../../../components/dash/libelles'

const CHAMPS = [
  { nom: 'type', label: 'Type de production', type: 'select', options: TYPES_PRODUCTION, requis: true },
  { nom: 'dateProduction', label: 'Date', type: 'date', requis: true },
  { nom: 'quantite', label: 'Quantité produite', type: 'decimal', requis: true },
  { nom: 'unite', label: 'Unité de mesure', maxLength: 30, placeholder: 'Ex : litre, œuf, kg…' },
  { nom: 'activite', label: 'Activité ou groupe concerné', maxLength: 150, placeholder: 'Ex : vaches laitières, bassin 1…' },
  { nom: 'observations', label: 'Observations', type: 'zone', rows: 2 },
]

export default function Productions() {
  const { montrer } = useToast()
  const [evolution, setEvolution] = useState([])

  useEffect(() => {
    get('/productions/evolution')
      .then((data) => setEvolution(data?.evolutionMensuelle || []))
      .catch((err) => montrer(err.message, 'erreur'))
  }, [montrer])

  return (
    <div className="dash-page">
      <ModuleCrud
        titre="Productions"
        endpoint="/productions"
        champs={CHAMPS}
        intituleBouton="Nouvelle production"
        titreModale="production"
        libelleElement={(p) => `${libelle(TYPES_PRODUCTION, p.type)} du ${fmtDate(p.dateProduction)}`}
        filtres={[{ nom: 'type', label: 'Type', options: TYPES_PRODUCTION }]}
        recherche={(p) => `${p.activite || ''} ${p.unite || ''} ${p.observations || ''}`}
        colonnes={[
          { label: 'Date', rendu: (p) => fmtDate(p.dateProduction) },
          { label: 'Type', rendu: (p) => libelle(TYPES_PRODUCTION, p.type) },
          { label: 'Quantité', rendu: (p) => `${p.quantite} ${p.unite || ''}` },
          { label: 'Activité / groupe', rendu: (p) => valeurOuTiret(p.activite) },
          { label: 'Observations', rendu: (p) => valeurOuTiret(p.observations) },
        ]}
      />

      <section className="dash-panel">
        <div className="dash-panel-header"><h2 className="dash-panel-title">Évolution mensuelle (6 derniers mois)</h2></div>
        {evolution.length === 0 ? <p className="dash-empty">Aucune donnée de production.</p> : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead><tr><th>Mois</th><th>Productions</th></tr></thead>
              <tbody>
                {evolution.map((m) => {
                  const entrees = Object.entries(m.valeurs || {})
                  return (
                    <tr key={m.mois}>
                      <td className="fw">{m.mois}</td>
                      <td>{entrees.length === 0 ? '—' : entrees.map(([type, val]) => `${libelle(TYPES_PRODUCTION, type)} : ${val}`).join(' · ')}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
