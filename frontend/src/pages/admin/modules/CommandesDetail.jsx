import { useEffect, useState } from 'react'
import { get } from '../../../services/api'
import DashModal from '../../../components/dash/DashModal'
import LienWhatsapp from '../../../components/dash/LienWhatsapp'
import { STATUT_COMMANDE, fmtDateHeure, fmtMontant, valeurOuTiret } from '../../../components/dash/libelles'
import { messageCommande } from '../../../utils/whatsapp'

export default function CommandesDetail({ commande, onClose, onStatut }) {
  const [lien, setLien] = useState('')

  useEffect(() => {
    get(`/commandes/${commande.id}/lien-suivi`)
      .then((r) => setLien(r?.lien || ''))
      .catch(() => setLien(''))
  }, [commande.id])

  const coordonnees = [
    'Nom', commande.nomComplet || commande.nomClient,
    'Téléphone', commande.telephoneClient,
    'E-mail', valeurOuTiret(commande.emailClient),
    'Localité', valeurOuTiret(commande.localite),
    'Date', fmtDateHeure(commande.createdAt),
  ]

  return (
    <DashModal title={`Commande ${commande.reference}`} onClose={onClose} large>
      <div className="dash-detail">
        {Array.from({ length: coordonnees.length / 2 }, (_, i) => (
          <div className="dash-detail-item" key={coordonnees[i * 2]}>
            <span className="dash-detail-label">{coordonnees[i * 2]}</span>
            <span className="dash-detail-valeur">{coordonnees[i * 2 + 1]}</span>
          </div>
        ))}
        <div className="dash-detail-item">
          <span className="dash-detail-label">Statut</span>
          <span className="dash-detail-valeur">
            <select className="dash-select" style={{ minWidth: 170, minHeight: 36, padding: '4px 8px', fontSize: '.8rem' }}
              value={commande.statut} aria-label="Statut de la commande"
              onChange={(e) => onStatut(commande, e.target.value)}>
              {STATUT_COMMANDE.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </span>
        </div>
      </div>

      <h4 className="dash-bloc-titre">Produits commandés</h4>
      {commande.lignes?.length ? (
        <div className="dash-table-wrap">
          <table className="dash-table">
            <thead><tr><th>Produit</th><th>Prix unitaire</th><th>Quantité</th><th>Sous-total</th></tr></thead>
            <tbody>
              {commande.lignes.map((l) => (
                <tr key={l.id}>
                  <td className="fw">{l.nomProduitSnapshot}</td>
                  <td>{fmtMontant(l.prixUnitaireSnapshot)}</td>
                  <td>{l.quantite}</td>
                  <td>{fmtMontant(l.sousTotal)}</td>
                </tr>
              ))}
              <tr><td className="fw" colSpan={3}>Total estimé</td><td className="fw">{fmtMontant(commande.totalEstime)}</td></tr>
            </tbody>
          </table>
        </div>
      ) : <p className="dash-empty">Aucune ligne.</p>}

      <div className="dash-form-actions">
        <LienWhatsapp telephone={commande.telephoneClient} message={messageCommande(commande)} />
        {lien && <a className="dash-btn secondaire" href={lien} target="_blank" rel="noreferrer"><i className="bi bi-box-arrow-up-right" aria-hidden="true" /> Lien de suivi</a>}
        <button type="button" className="dash-btn" onClick={onClose}>Fermer</button>
      </div>
    </DashModal>
  )
}
