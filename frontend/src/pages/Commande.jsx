import { useState } from 'react'
import { Link } from 'react-router-dom'
import Layout, { PageHead } from '../components/Layout'
import { useCart } from '../context/CartContext'
import { post, mediaUrl } from '../services/api'
import {
  FaArrowRight, FaTrash, FaWhatsapp, FaBasketShopping, FaMinus, FaPlus,
  FaCircleCheck, FaShieldHalved, FaClipboardList, FaLeaf,
} from 'react-icons/fa6'
import { WA } from '../data'
import { chiffres, entierBorne, emailInput } from '../utils/input'

const montant = (v) => v ? `${v.toLocaleString('fr-FR')} FCFA` : 'Sur demande'

export default function Commande() {
  const { items, majQuantite, retirer, vider, count, total } = useCart()
  const [form, setForm] = useState({ nom: '', prenom: '', telephone: '', email: '', localite: '', commentaire: '' })
  const [envoi, setEnvoi] = useState(false)
  const [confirmation, setConfirmation] = useState(null)
  const [erreur, setErreur] = useState('')
  const maj = (e) => {
    const { name, value } = e.target
    const propre = name === 'telephone' ? chiffres(value) : name === 'email' ? emailInput(value) : value
    setForm({ ...form, [name]: propre })
  }

  const valider = async (e) => {
    e.preventDefault()
    setEnvoi(true)
    setErreur('')
    try {
      const rep = await post('/commandes', { ...form, lignes: items.map((i) => ({ produitId: i.id, quantite: i.quantite })) })
      setConfirmation({ reference: rep.reference, lienSuivi: rep.lienSuivi, whatsappLien: rep.whatsappLien })
      vider()
    } catch (err) {
      setErreur(err.message || 'Impossible d’enregistrer la commande. Veuillez réessayer.')
    } finally { setEnvoi(false) }
  }

  return (
    <Layout title="Commander">
      <PageHead titre="Votre commande">Ajoutez plusieurs produits, puis validez votre demande. Aucun paiement en ligne n’est requis : l’équipe vous contacte pour confirmer les modalités.</PageHead>
      <section className="wrap split commande-page">
        {confirmation ? (
          <div className="confirmation">
            <span className="confirmation-icone"><FaCircleCheck /></span>
            <h2>Commande enregistrée</h2>
            <p>Votre référence unique est <span className="ref-badge">{confirmation.reference}</span>.</p>
            <p>L’équipe Madipafarm examinera votre demande et vous contactera par téléphone ou WhatsApp pour confirmer les produits, les modalités de paiement et la livraison ou le retrait. Aucun paiement en ligne n’est requis.</p>
            <div className="confirmation-actions">
              {confirmation.lienSuivi && <Link className="btn jaune" to={confirmation.lienSuivi}>Suivre ma commande <FaArrowRight /></Link>}
              <a className="btn contour" href={confirmation.whatsappLien || WA(`Bonjour Madipafarm, je souhaite suivre ma commande ${confirmation.reference}.`)} target="_blank" rel="noreferrer"><FaWhatsapp /> Échanger sur WhatsApp</a>
              <Link className="btn contour" to="/nos-produits">Continuer mes achats <FaArrowRight /></Link>
            </div>
          </div>
        ) : (
          <>
            <div className="panier-card reveal from-left">
              <div className="panier-card-head">
                <span className="panier-titre"><FaBasketShopping /> Votre panier</span>
                <div className="panier-head-actions">
                  <span className="panier-badge">{count} {count > 1 ? 'articles' : 'article'}</span>
                  {items.length > 0 && <button type="button" className="panier-vider" onClick={vider}>Vider</button>}
                </div>
              </div>
              {items.length === 0 ? (
                <div className="panier-vide">
                  <span className="panier-vide-icone"><FaLeaf /></span>
                  <h3>Votre panier est encore vide</h3>
                  <p>Parcourez nos produits frais issus de la ferme et ajoutez ceux qui vous intéressent.</p>
                  <Link className="btn jaune" to="/nos-produits">Découvrir nos produits <FaArrowRight /></Link>
                </div>
              ) : (
                <>
                  <div className="panier-liste">
                    {items.map((i) => (
                      <div className="panier-ligne" key={i.id}>
                        <div className="panier-photo">
                          {i.image && <img src={mediaUrl(i.image)} alt={i.nom} onError={(e) => { e.currentTarget.style.display = 'none' }} />}
                        </div>
                        <div className="panier-infos">
                          <b>{i.nom}</b>
                          <span>{montant(i.prix)} / unité</span>
                          {i.prix && <strong className="panier-sous-total">{montant(i.prix * i.quantite)}</strong>}
                        </div>
                        <div className="panier-qte" aria-label="Quantité">
                          <button type="button" disabled={i.quantite <= 1} onClick={() => majQuantite(i.id, i.quantite - 1)} aria-label="Diminuer la quantité"><FaMinus /></button>
                          <input type="text" inputMode="numeric" maxLength={2} value={i.quantite} onChange={(e) => { const v = entierBorne(e.target.value, 1, 99); if (v !== '') majQuantite(i.id, Number(v)) }} onBlur={() => majQuantite(i.id, Math.max(1, Math.min(99, Number(i.quantite) || 1)))} aria-label="Quantité" />
                          <button type="button" disabled={i.quantite >= 99} onClick={() => majQuantite(i.id, i.quantite + 1)} aria-label="Augmenter la quantité"><FaPlus /></button>
                        </div>
                        <button type="button" className="panier-suppr" onClick={() => retirer(i.id)} aria-label="Retirer du panier"><FaTrash /></button>
                      </div>
                    ))}
                  </div>
                  <div className="panier-totaux">
                    <div><span>Articles</span><b>{count}</b></div>
                    <div className="panier-total"><span>Total estimé</span><b>{montant(total)}</b></div>
                    <p className="panier-note">Les prix et la disponibilité sont confirmés par l’équipe avant validation.</p>
                  </div>
                </>
              )}
            </div>

            <form onSubmit={valider} className="commande-card reveal from-right">
              <div className="commande-card-head">
                <span><FaClipboardList /> Vos coordonnées</span>
                <p>Pour confirmer votre commande et organiser la livraison ou le retrait.</p>
              </div>
              {erreur && <p className="reservation-alerte" role="alert"><b>{erreur}</b></p>}
              <label>Nom<input name="nom" value={form.nom} onChange={maj} placeholder="Votre nom de famille" required /></label>
              <label>Prénom<input name="prenom" value={form.prenom} onChange={maj} placeholder="Votre prénom" required /></label>
              <label>Téléphone<input name="telephone" type="tel" inputMode="numeric" maxLength={15} pattern="[0-9]{9,15}" value={form.telephone} onChange={maj} placeholder="77 000 00 00" required /></label>
              <label>Adresse e-mail (facultatif)<input name="email" type="email" autoComplete="email" value={form.email} onChange={maj} placeholder="vous@exemple.com" /></label>
              <label>Localité ou adresse de livraison / retrait<input name="localite" value={form.localite} onChange={maj} placeholder="Thiès, quartier…" required /></label>
              <label>Commentaire (facultatif)<textarea name="commentaire" rows="3" value={form.commentaire} onChange={maj} placeholder="Précisions sur les produits ou le créneau souhaité" /></label>
              <button className="btn jaune commande-submit" type="submit" disabled={envoi || items.length === 0}>{envoi ? 'Envoi en cours…' : 'Valider la commande'} <FaArrowRight /></button>
              <p className="commande-reassurance"><FaShieldHalved /> Aucun paiement en ligne · confirmation par téléphone ou WhatsApp</p>
            </form>
          </>
        )}
      </section>
    </Layout>
  )
}
