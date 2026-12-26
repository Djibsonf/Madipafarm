import { useState } from 'react'
import { post } from '../../../services/api'
import DashModal from '../../../components/dash/DashModal'
import { Champ } from '../../../components/dash/DashForm'
import { useFormulaire } from '../../../components/dash/useFormulaire'
import { fmtMontant } from '../../../components/dash/libelles'
import { entierPositif } from '../../../utils/input'

const VIDE = { nom: '', prenom: '', telephone: '', email: '', localite: '' }

export default function CommandesCreation({ produits, onClose, onCree, montrer }) {
  const { form, set } = useFormulaire(VIDE)
  const [lignes, setLignes] = useState([])
  const [produitChoisi, setProduitChoisi] = useState('')
  const [quantite, setQuantite] = useState('1')
  const [envoi, setEnvoi] = useState(false)
  const total = lignes.reduce((somme, l) => somme + l.prix * l.quantite, 0)

  const ajouterLigne = () => {
    const produit = produits.find((p) => String(p.id) === produitChoisi)
    if (!produit) { montrer('Sélectionnez un produit.', 'erreur'); return }
    const q = Math.max(1, Number(entierPositif(quantite) || 1))
    setLignes((courant) => {
      const existante = courant.find((l) => l.produitId === produit.id)
      if (existante) return courant.map((l) => (l.produitId === produit.id ? { ...l, quantite: l.quantite + q } : l))
      return [...courant, { produitId: produit.id, nom: produit.nom, prix: Number(produit.prix || 0), quantite: q }]
    })
    setProduitChoisi('')
    setQuantite('1')
  }

  const creer = async (e) => {
    e.preventDefault()
    if (!form.nom.trim() || !form.prenom.trim()) { montrer('Le nom et le prénom du client sont obligatoires.', 'erreur'); return }
    if (form.telephone.length < 9) { montrer('Le numéro de téléphone est invalide.', 'erreur'); return }
    if (lignes.length === 0) { montrer('Ajoutez au moins un produit.', 'erreur'); return }
    setEnvoi(true)
    try {
      await post('/commandes/manuelle', {
        nom: form.nom.trim(), prenom: form.prenom.trim(), telephone: form.telephone,
        email: form.email.trim() || null, localite: form.localite.trim() || null,
        manuelle: true, lignes: lignes.map((l) => ({ produitId: l.produitId, quantite: l.quantite })),
      })
      montrer('Commande créée.')
      onCree()
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally { setEnvoi(false) }
  }

  return (
    <DashModal title="Nouvelle commande" onClose={() => !envoi && onClose()} large>
      <form className="dash-form" onSubmit={creer}>
        <div className="dash-form-grid">
          <Champ label="Nom" name="nom" value={form.nom} onChange={set('nom')} requis maxLength={150} />
          <Champ label="Prénom" name="prenom" value={form.prenom} onChange={set('prenom')} requis maxLength={150} />
          <Champ label="Téléphone" name="telephone" value={form.telephone} onChange={set('telephone', 'tel')} type="tel" requis icone="bi-telephone" maxLength={15} placeholder="Ex : 771234567" />
          <Champ label="E-mail" name="email" value={form.email} onChange={set('email', 'email')} type="email" icone="bi-envelope" />
          <Champ label="Localité" name="localite" value={form.localite} onChange={set('localite')} maxLength={120} />
          <div className="dash-field span-2">
            <span className="dash-label">Produits *</span>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <select className="dash-select" style={{ flex: '1 1 220px' }} value={produitChoisi} onChange={(e) => setProduitChoisi(e.target.value)} aria-label="Produit">
                <option value="">Choisir un produit…</option>
                {produits.map((p) => <option key={p.id} value={String(p.id)}>{p.nom}</option>)}
              </select>
              <div className="dash-input" style={{ width: 96, flex: 'none' }}>
                <input className="dash-control" inputMode="numeric" placeholder="Qté" value={quantite} onChange={(e) => setQuantite(entierPositif(e.target.value))} aria-label="Quantité" />
              </div>
              <button type="button" className="dash-btn secondaire" onClick={ajouterLigne}><i className="bi bi-plus-lg" aria-hidden="true" />Ajouter</button>
            </div>
          </div>
          {lignes.length > 0 && (
            <div className="span-2">
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead><tr><th>Produit</th><th>Prix</th><th>Quantité</th><th>Sous-total</th><th /></tr></thead>
                  <tbody>
                    {lignes.map((l) => (
                      <tr key={l.produitId}>
                        <td className="fw">{l.nom}</td><td>{fmtMontant(l.prix)}</td><td>{l.quantite}</td><td>{fmtMontant(l.prix * l.quantite)}</td>
                        <td className="text-end"><button type="button" className="dash-btn-icone danger" aria-label={`Retirer ${l.nom}`} onClick={() => setLignes((c) => c.filter((x) => x.produitId !== l.produitId))}><i className="bi bi-x-lg" aria-hidden="true" /></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="dash-ligne-total">Total : {fmtMontant(total)}</div>
            </div>
          )}
        </div>
        <div className="dash-form-actions">
          <button type="button" className="dash-btn secondaire" onClick={onClose} disabled={envoi}>Annuler</button>
          <button type="submit" className="dash-btn" disabled={envoi}>{envoi ? 'Enregistrement…' : 'Créer la commande'}</button>
        </div>
      </form>
    </DashModal>
  )
}
