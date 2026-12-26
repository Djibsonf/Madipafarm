import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { get } from '../../services/api'
import { useToast } from '../../components/Toast'
import { CarteStat, Chargement } from '../admin/AdminDashboard'
import { libelle, fmtDate, fmtDateHeure, tonNiveau, TYPES_PRODUCTION } from '../../components/dash/libelles'
import { FaCow } from 'react-icons/fa6'

export default function ResponsableDashboard() {
  const [data, setData] = useState(null)
  const [erreur, setErreur] = useState('')
  const { montrer } = useToast()

  useEffect(() => {
    get('/exploitation/tableau-de-bord')
      .then(setData)
      .catch((err) => { setErreur(err.message); montrer(err.message, 'erreur') })
  }, [montrer])

  const stocks = data?.etatStocks || {}

  return (
    <Chargement erreur={erreur}>
      {data && (
        <div className="dash-page">
          <div className="dash-stats">
            <CarteStat
              label="Animaux"
              valeur={data.animauxTotal}
              indice={`${data.bovins || 0} bovins · ${data.ovins || 0} ovins · ${data.caprins || 0} caprins · ${data.volailles || 0} volailles`}
              icone={<FaCow />}
            />
            <CarteStat label="Naissances" valeur={data.naissances} indice={`${data.naissancesMois || 0} ce mois`} icone="bi-egg-fill" />
            <CarteStat label="Animaux malades" valeur={data.animauxMalades} indice={`${data.animauxSousTraitement || 0} sous traitement`} icone="bi-bandaid-fill" ton="tone-red" />
            <CarteStat label="Décès enregistrés" valeur={data.deces} icone="bi-heartbreak-fill" />
            <CarteStat label="Vaccinations à faire" valeur={data.vaccinationsAFaire} indice={`${data.vaccinationsEnRetard || 0} en retard`} icone="bi-shield-plus" ton={data.vaccinationsEnRetard > 0 ? 'tone-red' : 'tone-yellow'} />
            <CarteStat label="Traitements à renouveler" valeur={data.traitementsARenouveler} indice={`${data.traitementsEnRetard || 0} en retard`} icone="bi-capsule" ton={data.traitementsEnRetard > 0 ? 'tone-red' : 'tone-yellow'} />
            <CarteStat label="Tâches en cours" valeur={data.tachesEnCours} indice={`${data.tachesEnRetard || 0} en retard · ${data.tachesAFaire || 0} à faire`} icone="bi-list-check" ton={data.tachesEnRetard > 0 ? 'tone-red' : ''} />
            <CarteStat label="Alertes" valeur={data.alertes?.length || 0} indice={`${stocks.articlesSousSeuil || 0} article(s) sous seuil`} icone="bi-bell-fill" ton="tone-red" />
          </div>

          <div className="dash-grid-2">
            <section className="dash-panel">
              <div className="dash-panel-header">
                <h2 className="dash-panel-title">Alertes et interventions</h2>
                <Link className="dash-link" to="/responsable/alertes">Tout voir</Link>
              </div>
              {data.alertes?.length ? (
                <div className="dash-alert-list">
                  {data.alertes.slice(0, 6).map((a, i) => (
                    <div key={`${a.entite}-${a.entiteId}-${i}`} className={`dash-alert-item ${a.niveau}`}>
                      <div className="dash-alert-titre">
                        <span className={`dash-badge ${tonNiveau(a.niveau)}`}>{a.niveau === 'CRITIQUE' ? 'Critique' : a.niveau === 'AVERTISSEMENT' ? 'Avertissement' : 'Info'}</span>
                        {a.titre}
                      </div>
                      <p className="dash-alert-msg">{a.message}</p>
                    </div>
                  ))}
                </div>
              ) : <p className="dash-empty">Aucune alerte. Tout est à jour.</p>}
            </section>

            <section className="dash-panel">
              <div className="dash-panel-header"><h2 className="dash-panel-title">État des stocks</h2></div>
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <tbody>
                    <tr><td className="muted">Articles suivis</td><td className="fw">{stocks.articlesTotal ?? 0}</td></tr>
                    <tr><td className="muted">Articles sous seuil d’alerte</td><td className="fw">{stocks.articlesSousSeuil ?? 0}</td></tr>
                    <tr><td className="muted">Produits proches de la péremption</td><td className="fw">{stocks.peremptionProche ?? 0}</td></tr>
                    <tr><td className="muted">Aliments sous seuil</td><td className="fw">{stocks.alimentsSousSeuil ?? 0}</td></tr>
                    <tr><td className="muted">Tâches terminées</td><td className="fw">{data.tachesTerminees ?? 0}</td></tr>
                  </tbody>
                </table>
              </div>
              <h3 className="dash-bloc-titre">Interventions à venir</h3>
              {data.interventionsAVenir?.length ? (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead><tr><th>Intervention</th><th>Date</th></tr></thead>
                    <tbody>
                      {data.interventionsAVenir.slice(0, 5).map((i, idx) => (
                        <tr key={`${i.type}-${i.id}-${idx}`}>
                          <td>{i.libelle}</td>
                          <td className="muted">{fmtDate(i.date)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : <p className="dash-empty">Aucune intervention programmée.</p>}
            </section>

            <section className="dash-panel">
              <div className="dash-panel-header"><h2 className="dash-panel-title">Productions récentes</h2></div>
              {data.productionsRecentes?.length ? (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead><tr><th>Date</th><th>Type</th><th>Quantité</th><th>Activité</th></tr></thead>
                    <tbody>
                      {data.productionsRecentes.map((p) => (
                        <tr key={p.id}>
                          <td className="muted">{fmtDate(p.dateProduction)}</td>
                          <td className="fw">{libelle(TYPES_PRODUCTION, p.type)}</td>
                          <td>{p.quantite} {p.unite || ''}</td>
                          <td>{p.activite || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : <p className="dash-empty">Aucune production enregistrée.</p>}
            </section>

            <section className="dash-panel">
              <div className="dash-panel-header">
                <h2 className="dash-panel-title">Dernières opérations</h2>
                <Link className="dash-link" to="/responsable/historique">Historique</Link>
              </div>
              {data.dernieresOperations?.length ? (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead><tr><th>Date</th><th>Utilisateur</th><th>Opération</th></tr></thead>
                    <tbody>
                      {data.dernieresOperations.slice(0, 7).map((o) => (
                        <tr key={o.id}>
                          <td className="muted">{fmtDateHeure(o.date)}</td>
                          <td>{o.acteur}</td>
                          <td><span className="fw">{o.action}</span> {o.entite}{o.entiteId ? ` #${o.entiteId}` : ''}<div className="muted">{o.details}</div></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : <p className="dash-empty">Aucune opération pour le moment.</p>}
            </section>
          </div>
        </div>
      )}
    </Chargement>
  )
}
