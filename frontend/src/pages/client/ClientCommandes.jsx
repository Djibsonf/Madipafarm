import { useCallback, useEffect, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { get, post, mediaUrl } from '../../services/api'
import { useCart } from '../../context/CartContext'
import { useToast } from '../../components/Toast'
import DashModal from '../../components/dash/DashModal'
import ImageAgrandie from '../../components/Agrandir'
import Pagination, { usePagination } from '../../components/dash/Pagination'
import { STATUT_COMMANDE, libelle, tonStatut, fmtDateHeure } from '../../components/dash/libelles'
import { chiffres, entierBorne } from '../../utils/input'
import { FaBasketShopping, FaMinus, FaPlus, FaTrash, FaCircleCheck, FaArrowLeft } from 'react-icons/fa6'

const montant = (v) => (v == null || v === '' ? 'Sur demande' : `${Number(v).toLocaleString('fr-FR')} FCFA`)

export default function ClientCommandes() {
  const { user } = useOutletContext() || {}
  const { montrer } = useToast()
  const { items, ajouter, majQuantite, retirer, vider, count, total } = useCart()

  const [produits, setProduits] = useState([])
  const [commandes, setCommandes] = useState([])
  const [chargement, setChargement] = useState(true)
  const [modal, setModal] = useState(false)
  const [etape, setEtape] = useState('produits')
  const [envoi, setEnvoi] = useState(false)
  const [reference, setReference] = useState(null)
  const [form, setForm] = useState({ nom: '', prenom: '', telephone: '', email: '', localite: '', commentaire: '' })

  const charger = useCallback(async () => {
    setChargement(true)
    try {
      const [prods, compte] = await Promise.all([
        get('/produits'),
        get('/compte/tableau-de-bord').catch(() => null),
      ])
      setProduits(Array.isArray(prods) ? prods : [])
      setCommandes(compte?.commandes || [])
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setChargement(false)
    }
  }, [montrer])

  useEffect(() => { charger() }, [charger])

  useEffect(() => {
    if (!user) return
    setForm((courant) => ({
      ...courant,
      nom: courant.nom || user.nom || '',
      prenom: courant.prenom || user.prenom || '',
      telephone: courant.telephone || user.telephone || '',
      email: courant.email || user.email || '',
    }))
  }, [user])

  const maj = (e) => {
    const { name, value } = e.target
    const propre = name === 'telephone' ? chiffres(value).slice(0, 15) : value
    setForm({ ...form, [name]: propre })
  }

  const ajouterAuPanier = (p) => {
    if (!p.disponible) return
    ajouter({ id: p.id, nom: p.nom, prix: p.prix, image: p.images?.[0] || '' }, 1)
    montrer(`${p.nom} ajouté au panier.`)
  }

  const ouvrirCommande = () => {
    setEtape('produits')
    setModal(true)
  }

  const fermer = () => { if (!envoi) setModal(false) }
  const productsPagination = usePagination(produits)
  const ordersPagination = usePagination(commandes)

  const valider = async (e) => {
    e.preventDefault()
    if (items.length === 0) {
      montrer('Votre panier est vide.', 'erreur')
      return
    }
    setEnvoi(true)
    try {
      const rep = await post('/commandes', {
        ...form,
        lignes: items.map((i) => ({ produitId: i.id, quantite: i.quantite })),
      })
      setReference({ reference: rep?.reference || '', lienSuivi: rep?.lienSuivi })
      montrer('Commande enregistrée.')
      vider()
      setForm((courant) => ({ ...courant, localite: '', commentaire: '' }))
      setModal(false)
      await charger()
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <div className="dash-page">
      {reference && (
        <div className="compte-confirmation">
          <FaCircleCheck />
          <span>Commande enregistrée. Votre référence est <b>{reference.reference}</b>.</span>
          {reference.lienSuivi && <Link className="dash-link" to={reference.lienSuivi}>Suivre ma commande</Link>}
        </div>
      )}

      <section className="dash-panel">
        <div className="dash-panel-header">
          <h2 className="dash-panel-title">Historique de mes commandes</h2>
          <button type="button" className="dash-btn" onClick={ouvrirCommande}>
            <i className="bi bi-plus-lg" aria-hidden="true" /> Nouvelle commande
          </button>
        </div>
        {chargement ? (
          <p className="dash-empty">Chargement…</p>
        ) : commandes.length === 0 ? (
          <p className="dash-empty">Aucune commande pour le moment.</p>
        ) : (
          <>
            <div className="dash-table-wrap">
              <table className="dash-table">
                <thead><tr><th>Référence</th><th>Date</th><th>Produits</th><th>Total estimé</th><th>Statut</th></tr></thead>
                <tbody>
                  {ordersPagination.elements.map((c) => (
                    <tr key={c.id}>
                      <td className="fw">{c.reference}</td>
                      <td className="muted">{fmtDateHeure(c.createdAt)}</td>
                      <td>
                        {c.lignes?.length
                          ? c.lignes.map((l) => `${l.nomProduitSnapshot} × ${l.quantite}`).join(', ')
                          : '—'}
                      </td>
                      <td>{c.totalEstime != null ? `${Number(c.totalEstime).toLocaleString('fr-FR')} FCFA` : '—'}</td>
                      <td><span className={`dash-badge ${tonStatut(c.statut)}`}>{libelle(STATUT_COMMANDE, c.statut)}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination {...ordersPagination} />
          </>
        )}
      </section>

      {modal && (
        <DashModal title={etape === 'panier' ? 'Mon panier' : 'Nouvelle commande'} onClose={fermer} large>
          {etape === 'produits' ? (
            <div className="compte-modal-corps">
              <section>
                <h4 className="dash-bloc-titre">Produits disponibles</h4>
                {chargement ? (
                  <p className="dash-empty">Chargement…</p>
                ) : produits.length === 0 ? (
                  <p className="dash-empty">Aucun produit publié pour le moment.</p>
                ) : (
                  <>
                    <div className="compte-produits">
                      {productsPagination.elements.map((p) => (
                        <article className="compte-produit" key={p.id}>
                          <div className="compte-produit-photo">
                            {p.images?.[0]
                              ? <ImageAgrandie src={mediaUrl(p.images[0])} alt={p.nom} onError={(e) => { e.currentTarget.style.display = 'none' }} />
                              : <i className="bi bi-box-seam" aria-hidden="true" />}
                          </div>
                          <div className="compte-produit-corps">
                            <span className="dash-badge tone-grey">{p.categorie}</span>
                            <h3>{p.nom}</h3>
                            <div className="compte-produit-pied">
                              <b>{montant(p.prix)}</b>
                              <span className={`dash-badge ${p.disponible === false ? 'tone-red' : ''}`}>
                                {p.disponible === false ? 'Indisponible' : 'Disponible'}
                              </span>
                            </div>
                            <button
                              type="button"
                              className="dash-btn petit"
                              disabled={p.disponible === false}
                              onClick={() => ajouterAuPanier(p)}
                            >
                              <i className="bi bi-cart-plus" aria-hidden="true" /> Ajouter au panier
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                    <Pagination {...productsPagination} />
                  </>
                )}
              </section>
              <div className="compte-panier-barre">
                <span>{count} article{count > 1 ? 's' : ''} dans le panier{total ? ` · ${total.toLocaleString('fr-FR')} FCFA` : ''}</span>
                <button type="button" className="dash-btn" onClick={() => setEtape('panier')}>
                  <FaBasketShopping /> Voir le panier
                </button>
              </div>
            </div>
          ) : (
            <div className="compte-modal-corps">
              <button type="button" className="dash-btn secondaire petit compte-retour" onClick={() => setEtape('produits')} disabled={envoi}>
                <FaArrowLeft /> Continuer mes achats
              </button>
              <div className="compte-commande-grid">
                <section>
                  <h4 className="dash-bloc-titre compte-panier-titre">
                    <span><FaBasketShopping /> Mon panier</span>
                    {items.length > 0 && (
                      <button type="button" className="dash-btn secondaire petit" onClick={vider}>Vider</button>
                    )}
                  </h4>
                  {items.length === 0 ? (
                    <p className="dash-empty">Votre panier est vide. Ajoutez des produits depuis la liste.</p>
                  ) : (
                    <>
                      <div className="compte-panier-liste">
                        {items.map((i) => (
                          <div className="compte-panier-ligne" key={i.id}>
                            <div className="compte-panier-photo">
                              {i.image && <ImageAgrandie src={mediaUrl(i.image)} alt={i.nom} onError={(e) => { e.currentTarget.style.display = 'none' }} />}
                            </div>
                            <div className="compte-panier-infos">
                              <b>{i.nom}</b>
                              <span>{montant(i.prix)} / unité</span>
                            </div>
                            <div className="compte-panier-qte">
                              <button type="button" disabled={i.quantite <= 1} onClick={() => majQuantite(i.id, i.quantite - 1)} aria-label="Diminuer la quantité"><FaMinus /></button>
                              <input
                                type="text"
                                inputMode="numeric"
                                maxLength={2}
                                value={i.quantite}
                                aria-label="Quantité"
                                onChange={(e) => { const v = entierBorne(e.target.value, 1, 99); if (v !== '') majQuantite(i.id, Number(v)) }}
                                onBlur={() => majQuantite(i.id, Math.max(1, Math.min(99, Number(i.quantite) || 1)))}
                              />
                              <button type="button" disabled={i.quantite >= 99} onClick={() => majQuantite(i.id, i.quantite + 1)} aria-label="Augmenter la quantité"><FaPlus /></button>
                            </div>
                            <button type="button" className="dash-btn-icone danger" onClick={() => retirer(i.id)} aria-label={`Retirer ${i.nom}`}><FaTrash /></button>
                          </div>
                        ))}
                      </div>
                      <div className="compte-panier-total">
                        <span>{count} article{count > 1 ? 's' : ''}</span>
                        <b>{total ? `${total.toLocaleString('fr-FR')} FCFA` : 'Sur demande'}</b>
                      </div>
                    </>
                  )}
                </section>

                <form onSubmit={valider}>
                  <h4 className="dash-bloc-titre">Vos coordonnées</h4>
                  <div className="dash-form compte-form">
                    <div className="dash-field">
                      <label className="dash-label" htmlFor="compte-nom">Nom *</label>
                      <input id="compte-nom" name="nom" className="dash-control" value={form.nom} onChange={maj} required maxLength={150} />
                    </div>
                    <div className="dash-field">
                      <label className="dash-label" htmlFor="compte-prenom">Prénom *</label>
                      <input id="compte-prenom" name="prenom" className="dash-control" value={form.prenom} onChange={maj} required maxLength={150} />
                    </div>
                    <div className="dash-field">
                      <label className="dash-label" htmlFor="compte-tel">Téléphone *</label>
                      <input id="compte-tel" name="telephone" type="tel" inputMode="numeric" className="dash-control" pattern="[0-9]{9,15}" value={form.telephone} onChange={maj} required placeholder="77 000 00 00" />
                    </div>
                    <div className="dash-field">
                      <label className="dash-label" htmlFor="compte-email">Adresse e-mail (facultatif)</label>
                      <input id="compte-email" name="email" type="email" className="dash-control" value={form.email} onChange={maj} />
                    </div>
                    <div className="dash-field">
                      <label className="dash-label" htmlFor="compte-localite">Localité ou adresse de livraison / retrait *</label>
                      <input id="compte-localite" name="localite" className="dash-control" value={form.localite} onChange={maj} required placeholder="Thiès, quartier…" />
                    </div>
                    <div className="dash-field">
                      <label className="dash-label" htmlFor="compte-commentaire">Commentaire (facultatif)</label>
                      <textarea id="compte-commentaire" name="commentaire" className="dash-control" rows="2" value={form.commentaire} onChange={maj} />
                    </div>
                    <div className="dash-form-actions">
                      <button type="button" className="dash-btn secondaire" onClick={fermer} disabled={envoi}>Annuler</button>
                      <button type="submit" className="dash-btn" disabled={envoi || items.length === 0}>
                        {envoi ? 'Envoi en cours…' : 'Valider la commande'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          )}
        </DashModal>
      )}
    </div>
  )
}
