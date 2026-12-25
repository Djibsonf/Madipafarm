import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Layout, { PageHead } from '../components/Layout'
import { WA, formatDate } from '../data'
import { mediaUrl, post } from '../services/api'
import { usePublic } from '../context/PublicContext'
import { chiffres, emailInput } from '../utils/input'
import ImageAgrandie from '../components/Agrandir'
import {
  FaArrowRight, FaWhatsapp, FaCircleCheck, FaClipboardList, FaShieldHalved,
  FaBookOpen, FaCalendarDays, FaLocationDot, FaUsers,
} from 'react-icons/fa6'

const refLocale = () => 'INS-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + Math.floor(1000 + Math.random() * 9000)

export default function Reservation() {
  const { id } = useParams()
  const { formations, pret } = usePublic()
  const formation = formations.find((f) => String(f.id) === id)
  const client = (() => { try { return JSON.parse(localStorage.getItem('madipafarm_client')) || {} } catch { return {} } })()
  const [form, setForm] = useState({ nom: client.nom || '', telephone: client.telephone || '', email: client.email || '', localite: '', informations: '' })
  const [envoi, setEnvoi] = useState(false)
  const [reference, setReference] = useState(null)
  const [erreur, setErreur] = useState('')
  const maintenant = new Date()
  const jour = `${maintenant.getFullYear()}-${String(maintenant.getMonth() + 1).padStart(2, '0')}-${String(maintenant.getDate()).padStart(2, '0')}`
  const dateExpiree = !!formation?.dateLimite && formation.dateLimite < jour
  const maj = (e) => {
    const { name, value } = e.target
    const propre = name === 'telephone' ? chiffres(value) : name === 'email' ? emailInput(value) : value
    setForm({ ...form, [name]: propre })
  }

  const valider = async (e) => {
    e.preventDefault()
    if (!formation || dateExpiree) return
    setEnvoi(true)
    setErreur('')
    try {
      const rep = await post('/inscriptions', { ...form, formationId: formation.id })
      setReference(rep.reference || rep.numero || refLocale())
    } catch (err) {
      setErreur(err.message || 'Une erreur est survenue.')
    }
    finally { setEnvoi(false) }
  }

  if (!formation) {
    if (!pret) return <Layout title="Réservation"><PageHead titre="Chargement...">Chargement de la formation.</PageHead></Layout>
    return <Layout title="Réservation"><PageHead titre="Formation introuvable">Cette formation n’est pas disponible.</PageHead><div className="wrap centre"><Link className="btn" to="/formations">Retour aux formations</Link></div></Layout>
  }

  return (
    <Layout title={`Réserver — ${formation.titre}`}>
      <PageHead titre={`Réserver : ${formation.titre}`}>Réservation sans création de compte obligatoire. Statut initial : en attente de confirmation par l’équipe.</PageHead>
      <section className="wrap split reservation-page">
        {reference ? (
          <div className="confirmation reveal from-left">
            <span className="confirmation-icone"><FaCircleCheck /></span>
            <h2>Inscription enregistrée</h2>
            <p>Votre référence est <span className="ref-badge">{reference}</span>.</p>
            <p>Statut : <b>en attente de confirmation</b>. L’équipe Madipafarm vous contactera pour confirmer votre place.</p>
            <div className="confirmation-actions">
              <a className="btn jaune" href={WA(`Bonjour Madipafarm, je souhaite confirmer mon inscription ${reference} à la formation ${formation.titre}.`)} target="_blank" rel="noreferrer"><FaWhatsapp /> Contacter sur WhatsApp</a>
              <Link className="btn contour" to="/formations">Voir les formations <FaArrowRight /></Link>
            </div>
          </div>
        ) : (
          <>
            <div className="panier-card reveal from-left">
              <div className="panier-card-head">
                <span className="panier-titre"><FaBookOpen /> La formation</span>
                <span className="panier-badge">{formation.placesRestantes} places restantes</span>
              </div>
              <div className="reservation-card-corps">
                {formation.image && <ImageAgrandie className="reservation-photo" src={mediaUrl(formation.image)} alt={formation.titre} />}
                <h3>{formation.titre}</h3>
                <p>{formation.description}</p>
                {formation.objectifs.length > 0 && <ul>{formation.objectifs.map((o) => <li key={o}>{o}</li>)}</ul>}
                <div className="reservation-infos">
                  <span><FaUsers /> {formation.placesRestantes} / {formation.placesMax} places</span>
                  {formation.duree && <span><FaBookOpen /> {formation.duree}</span>}
                  {formation.dateDebut && formation.dateFin && <span><FaCalendarDays /> {formatDate(formation.dateDebut)} → {formatDate(formation.dateFin)}</span>}
                  {formation.lieu && <span><FaLocationDot /> {formation.lieu}</span>}
                  {formation.dateLimite && <span><FaCalendarDays /> Limite : {formatDate(formation.dateLimite)}</span>}
                </div>
              </div>
            </div>

            <form onSubmit={valider} className="commande-card reveal from-right">
              <div className="commande-card-head">
                <span><FaClipboardList /> Vos informations</span>
                <p>Pour enregistrer votre inscription et vous contacter.</p>
              </div>
              {dateExpiree && <p className="reservation-alerte" role="alert"><b>La date limite d’inscription est dépassée. Il n’est plus possible de s’inscrire à cette formation.</b></p>}
              {erreur && <p className="reservation-alerte" role="alert"><b>{erreur}</b></p>}
              <label>Nom et prénom<input name="nom" value={form.nom} onChange={maj} placeholder="Votre nom complet" required /></label>
              <label>Téléphone<input name="telephone" type="tel" inputMode="numeric" maxLength={15} pattern="[0-9]{9,15}" value={form.telephone} onChange={maj} placeholder="77 000 00 00" required /></label>
              <label>Adresse e-mail (facultatif)<input name="email" type="email" autoComplete="email" value={form.email} onChange={maj} placeholder="vous@exemple.com" /></label>
              <label>Localité<input name="localite" value={form.localite} onChange={maj} placeholder="Thiès, quartier…" required /></label>
              <label>Informations complémentaires (facultatif)<textarea name="informations" rows="3" value={form.informations} onChange={maj} placeholder="Précisions sur votre projet ou votre disponibilité" /></label>
              <button className="btn jaune commande-submit" type="submit" disabled={envoi || dateExpiree}>{envoi ? 'Envoi en cours…' : 'Confirmer l’inscription'} <FaArrowRight /></button>
              <p className="commande-reassurance"><FaShieldHalved /> Aucun paiement en ligne · confirmation par téléphone ou WhatsApp</p>
            </form>
          </>
        )}
      </section>
    </Layout>
  )
}
