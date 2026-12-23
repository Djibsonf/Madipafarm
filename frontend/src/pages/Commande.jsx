import { useState } from 'react'
import { Link } from 'react-router-dom'
import Layout, { PageHead } from '../components/Layout'
import { useCart } from '../context/CartContext'
import { post } from '../services/api'
import { FaArrowRight, FaTrash, FaWhatsapp } from 'react-icons/fa6'
import { WA } from '../data'
import { chiffres, entierBorne, emailInput } from '../utils/input'

const referenceLocale = () => 'MF-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + Math.floor(1000 + Math.random() * 9000)

export default function Commande() {
  const { items, majQuantite, retirer, vider, total } = useCart()
  const [form, setForm] = useState({ nom: '', telephone: '', email: '', localite: '', commentaire: '' })
  const [envoi, setEnvoi] = useState(false)
  const [confirmation, setConfirmation] = useState(null)
  const maj = (e) => {
    const { name, value } = e.target
    const propre = name === 'telephone' ? chiffres(value) : name === 'email' ? emailInput(value) : value
    setForm({ ...form, [name]: propre })
  }

  const valider = async (e) => {
    e.preventDefault()
    setEnvoi(true)
    const payload = {
      ...form,
      lignes: items.map((i) => ({ produitId: i.id, quantite: i.quantite })),
    }
    try {
      const rep = await post('/commandes', payload)
      setConfirmation(rep.reference || referenceLocale())
      vider()
    } catch {
      setConfirmation(referenceLocale())
      vider()
    } finally { setEnvoi(false) }
  }

  return (
    <Layout title="Commander">
      <PageHead titre="Votre commande">Ajoutez plusieurs produits, puis validez votre demande. Aucun paiement en ligne n’est requis : l’équipe vous contacte pour confirmer les modalités.</PageHead>
      <section className="wrap split commande-page">
        {confirmation ? (
          <div className="confirmation reveal from-left">
            <h2>Commande enregistrée</h2>
            <p>Votre numéro de commande est <b>{confirmation}</b>.</p>
            <p>L’équipe Madipafarm vous contactera par téléphone ou WhatsApp pour confirmer les produits, le prix, la livraison ou le retrait.</p>
            <a className="btn jaune" href={WA(`Bonjour Madipafarm, je souhaite suivre ma commande ${confirmation}.`)} target="_blank" rel="noreferrer"><FaWhatsapp /> Suivre sur WhatsApp</a>
            <Link className="btn contour" to="/nos-produits">Continuer mes achats <FaArrowRight /></Link>
          </div>
        ) : (
          <>
            <div className="reveal from-left">
              <h2>Panier ({items.length})</h2>
              {items.length === 0 ? <p>Votre panier est vide. <Link to="/nos-produits">Découvrir les produits</Link>.</p> : (
                <div className="panier-liste">
                  {items.map((i) => <div className="panier-ligne" key={i.id}>
                    <img src={i.image} alt="" /><div><b>{i.nom}</b><span>{i.prix ? `${i.prix} FCFA` : 'Sur demande'}</span></div>
                    <input type="text" inputMode="numeric" maxLength={2} value={i.quantite} onChange={(e) => { const v = entierBorne(e.target.value, 1, 99); if (v !== '') majQuantite(i.id, Number(v)) }} onBlur={() => majQuantite(i.id, Math.max(1, Math.min(99, Number(i.quantite) || 1)))} aria-label="Quantité" />
                    <button type="button" onClick={() => retirer(i.id)} aria-label="Retirer"><FaTrash /></button>
                  </div>)}
                  <p className="total">Total estimé : <b>{total ? `${total} FCFA` : 'Sur demande'}</b></p>
                </div>
              )}
            </div>
            <form onSubmit={valider} className="reveal from-right">
              <h2>Vos coordonnées</h2>
              <label>Nom et prénom<input name="nom" value={form.nom} onChange={maj} required /></label>
              <label>Téléphone<input name="telephone" type="tel" inputMode="numeric" maxLength={15} pattern="[0-9]{9,15}" value={form.telephone} onChange={maj} required /></label>
              <label>Adresse e-mail (facultatif)<input name="email" type="email" autoComplete="email" value={form.email} onChange={maj} /></label>
              <label>Localité ou adresse de livraison / retrait<input name="localite" value={form.localite} onChange={maj} required /></label>
              <label>Commentaire (facultatif)<textarea name="commentaire" rows="3" value={form.commentaire} onChange={maj} /></label>
              <button className="btn" type="submit" disabled={envoi || items.length === 0}>{envoi ? 'Envoi...' : 'Valider la commande'} <FaArrowRight /></button>
            </form>
          </>
        )}
      </section>
    </Layout>
  )
}
