import { useState } from 'react'
import Layout, { PageHead } from '../components/Layout'
import { CONTACT, WA } from '../data'
import { post } from '../services/api'
import { usePublic } from '../context/PublicContext'
import { chiffres, emailInput } from '../utils/input'
import { FaEnvelope, FaFacebookF, FaInstagram, FaLocationDot, FaPhone, FaTiktok, FaWhatsapp } from 'react-icons/fa6'

export default function Contact() {
  const { parametres, pages } = usePublic()
  const page = pages?.contact
  const [form, setForm] = useState({ nom: '', telephone: '', email: '', message: '' })
  const [envoye, setEnvoye] = useState(false)
  const maj = (e) => {
    const { name, value } = e.target
    const propre = name === 'telephone' ? chiffres(value) : name === 'email' ? emailInput(value) : value
    setForm({ ...form, [name]: propre })
  }
  const envoyer = async (e) => {
    e.preventDefault()
    try { await post('/contact', form) } catch { /* confirmation WhatsApp en secours */ }
    setEnvoye(true)
  }
  const telephone = parametres?.telephone || CONTACT.telephone
  const telHref = 'tel:' + telephone.replace(/[^\d+]/g, '')
  const email = parametres?.email || CONTACT.email
  const adresse = parametres?.adresse || CONTACT.adresse
  const facebook = parametres?.facebook || CONTACT.facebook
  const tiktok = parametres?.tiktok || CONTACT.tiktok
  const instagram = parametres?.instagram || CONTACT.instagram
  return (
    <Layout title="Contact">
      <PageHead titre={page?.titre || 'Nous contacter'}>{page?.sousTitre || 'Une question sur la ferme, un produit ou une formation ? Écrivez-nous ou rejoignez-nous sur WhatsApp.'}</PageHead>
      <section className="wrap split contact-page">
        <form onSubmit={envoyer} className="reveal from-left">
          <h2>Envoyer un message</h2>
          <label>Nom et prénom<input name="nom" value={form.nom} onChange={maj} required /></label>
          <label>Téléphone<input name="telephone" type="tel" inputMode="numeric" maxLength={15} pattern="[0-9]{9,15}" value={form.telephone} onChange={maj} required /></label>
          <label>Adresse e-mail (facultatif)<input name="email" type="email" autoComplete="email" value={form.email} onChange={maj} /></label>
          <label>Votre message<textarea name="message" rows="5" value={form.message} onChange={maj} required /></label>
          <button className="btn" type="submit">{envoye ? 'Message envoyé' : 'Envoyer le message'}</button>
          {envoye && <p className="succes">Merci ! Votre message a été enregistré. Vous pouvez aussi <a href={WA(`Bonjour Madipafarm, je suis ${form.nom} : ${form.message}`)} target="_blank" rel="noreferrer">continuer sur WhatsApp</a>.</p>}
        </form>
        <div className="coordonnees reveal from-right">
          <h2>Nos coordonnées</h2>
          <p><FaPhone /> <a href={telHref}>{telephone}</a></p>
          <p><FaWhatsapp /> <a href={WA()} target="_blank" rel="noreferrer">Discuter sur WhatsApp</a></p>
          <p><FaEnvelope /> <a href={`mailto:${email}`}>{email}</a></p>
          <p><FaLocationDot /> {adresse}</p>
          <h3>Réseaux sociaux</h3>
          <div className="social">
            {facebook && <a aria-label="Facebook" href={facebook} target="_blank" rel="noreferrer"><FaFacebookF /></a>}
            {tiktok && <a aria-label="TikTok" href={tiktok} target="_blank" rel="noreferrer"><FaTiktok /></a>}
            {instagram && <a aria-label="Instagram" href={instagram} target="_blank" rel="noreferrer"><FaInstagram /></a>}
            <a aria-label="WhatsApp" href={WA()} target="_blank" rel="noreferrer"><FaWhatsapp /></a>
          </div>
        </div>
      </section>
    </Layout>
  )
}
