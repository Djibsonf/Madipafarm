import { Link, useOutletContext } from 'react-router-dom'
import { homePathFor, roleLabel } from '../../utils/roles'

export default function Profil() {
  const { user } = useOutletContext() || {}
  const mdpPath = `${homePathFor(user)}/changer-mot-de-passe`
  const lignes = [
    { label: 'Prénom', valeur: user?.prenom || '—' },
    { label: 'Nom', valeur: user?.nom || '—' },
    { label: 'Adresse e-mail', valeur: user?.email || '—' },
    { label: 'Téléphone', valeur: user?.telephone || '—' },
    { label: 'Rôle', valeur: roleLabel(user) || '—' },
  ]

  return (
    <div className="dash-page">
      <section className="dash-panel">
        <div className="dash-panel-header">
          <h2 className="dash-panel-title">Informations du compte</h2>
          <Link className="dash-link" to={mdpPath}>Changer mot de passe</Link>
        </div>
        <div className="dash-table-wrap">
          <table className="dash-table">
            <tbody>
              {lignes.map((l) => (
                <tr key={l.label}>
                  <td className="muted" style={{ width: '220px' }}>{l.label}</td>
                  <td className="fw">{l.valeur}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
