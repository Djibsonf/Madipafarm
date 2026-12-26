import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Layout, { PageHead } from '../components/Layout'
import { WA, formatDate } from '../data'
import { mediaUrl, post } from '../services/api'
import { usePublic } from '../context/PublicContext'
import { chiffres, emailInput } from '../utils/input'
import ImageAgrandie from '../components/Agrandir'
import {
  FaArrowLeft, FaArrowRight, FaWhatsapp, FaCircleCheck, FaClipboardList, FaShieldHalved,
  FaBookOpen, FaCalendarDays, FaCheck, FaClock, FaLaptop, FaLocationDot, FaUsers,
} from 'react-icons/fa6'

export default function Reservation() {
  const { id } = useParams()
  const { formations, pret } = usePublic()
  const formation = formations.find((f) => String(f.id) === id)
  const client = (() => { try { return JSON.parse(localStorage.getItem('madipafarm_client')) || {} } catch { return {} } })()
  const [form, setForm] = useState({
    nom: client.nom || '', prenom: client.prenom || '', telephone: client.telephone || '',
    email: client.email || '', localite: '', informations: '',
  })
  const [envoi, setEnvoi] = useState(false)
  const [confirmation, setConfirmation] = useState(null)
  const [erreur, setErreur] = useState('')
  const maintenant = new Date()
  const jour = `${maintenant.getFullYear()}-${String(maintenant.getMonth() + 1).padStart(2, '0')}-${String(maintenant.getDate()).padStart(2, '0')}`
  const dateExpiree = !!formation?.dateLimite && formation.dateLimite < jour
  const enLigne = formation?.modeFormation === 'EN_LIGNE'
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
      setConfirmation({ reference: rep.reference, lienSuivi: rep.lienSuivi, whatsappLien: rep.whatsappLien })
    } catch (err) {
      setErreur(err.message || 'Une erreur est survenue.')
    }
    finally { setEnvoi(false) }
  }

  if (!formation) {
    if (!pret) return <Layout title="Réservation"><PageHead titre="Chargement...">Chargement de la formation.</PageHead></Layout>
    return (
      <Layout title="Formation introuvable">
        <PageHead titre="Formation introuvable">Cette formation n’est pas disponible ou n’est plus ouverte aux inscriptions.</PageHead>
        <div className="wrap centre"><Link className="btn" to="/formations"><FaArrowLeft /> Retour aux formations</Link></div>
      </Layout>
    )
  }

  return (
    <Layout title={`Réserver — ${formation.titre}`}>
      <PageHead titre={`Réserver : ${formation.titre}`}>Réservation sans création de compte obligatoire. Statut initial : en attente de confirmation par l’équipe.</PageHead>
      <section className="wrap split reservation-page">
        {confirmation ? (
          <div className="confirmation">
            <span className="confirmation-icone"><FaCircleCheck /></span>
            <h2>Inscription enregistrée</h2>
            <p>Votre référence unique est <span className="ref-badge">{confirmation.reference}</span>.</p>
            <p>Statut : <b>en attente d’examen</b>. L’équipe Madipafarm vous contactera pour confirmer ou refuser votre place à la formation <b>{formation.titre}</b>, puis pour vous communiquer les modalités. Aucun paiement en ligne n’est requis.</p>
            <div className="confirmation-actions">
              {confirmation.lienSuivi && <Link className="btn jaune" to={confirmation.lienSuivi}>Suivre mon inscription <FaArrowRight /></Link>}
              <a className="btn contour" href={confirmation.whatsappLien || WA(`Bonjour Madipafarm, je souhaite suivre mon inscription ${confirmation.reference} à la formation ${formation.titre}.`)} target="_blank" rel="noreferrer"><FaWhatsapp /> Échanger sur WhatsApp</a>
              <Link className="btn contour" to="/formations">Voir les formations <FaArrowRight /></Link>
            </div>
          </div>
        ) : (
          <>
            <div className="panier-card reservation-fiche">
              <div className="panier-card-head">
                <span className="panier-titre"><FaBookOpen /> La formation</span>
                <span className="panier-badge">{formation.placesRestantes} places restantes</span>
              </div>
              <div className="reservation-card-corps">
                {formation.image && <ImageAgrandie className="reservation-photo" src={mediaUrl(formation.image)} alt={formation.titre} />}
                <div className="reservation-badges">
                  <span className="reservation-badge">{enLigne ? <FaLaptop /> : <FaLocationDot />} {enLigne ? 'En ligne' : 'Présentiel'}</span>
                  <span className="reservation-badge jaune">{formation.prix != null ? `${formation.prix} FCFA` : 'Gratuit / sur demande'}</span>
                  {(formation.duree || formation.nombreJours) && <span className="reservation-badge"><FaClock /> {formation.duree || `${formation.nombreJours} jour${formation.nombreJours > 1 ? 's' : ''}`}</span>}
                </div>
                <h3 className="reservation-titre">{formation.titre}</h3>
                {formation.description && <p className="reservation-description">{formation.description}</p>}
                <div className="reservation-infos">
                  <span><FaUsers /> {formation.placesRestantes} / {formation.placesMax} places disponibles</span>
                  {formation.dateDebut && formation.dateFin && <span><FaCalendarDays /> Du {formatDate(formation.dateDebut)} au {formatDate(formation.dateFin)}</span>}
                  {!enLigne && formation.lieu && <span><FaLocationDot /> Lieu : {formation.lieu}</span>}
                  {enLigne && <span><FaLaptop /> Session en ligne, lien transmis après confirmation</span>}
                  {formation.dateLimite && <span><FaCalendarDays /> Limite d’inscription : {formatDate(formation.dateLimite)}</span>}
                </div>
                {formation.objectifs.length > 0 && (
                  <div className="reservation-objectifs">
                    <h4>Objectifs de la formation</h4>
                    <ul>{formation.objectifs.map((o) => <li key={o}><FaCheck /> {o}</li>)}</ul>
                  </div>
                )}
                {formation.conditions && <p className="reservation-conditions"><b>Conditions :</b> {formation.conditions}</p>}
              </div>
            </div>

            <form onSubmit={valider} className="commande-card reservation-form">
              <div className="commande-card-head">
                <span><FaClipboardList /> Vos informations</span>
                <p>Pour enregistrer votre inscription et vous contacter.</p>
              </div>
              {dateExpiree && <p className="reservation-alerte" role="alert"><b>La date limite d’inscription est dépassée. Il n’est plus possible de s’inscrire à cette formation.</b></p>}
              {erreur && <p className="reservation-alerte" role="alert"><b>{erreur}</b></p>}
              <label>Nom<input name="nom" value={form.nom} onChange={maj} placeholder="Votre nom de famille" required /></label>
              <label>Prénom<input name="prenom" value={form.prenom} onChange={maj} placeholder="Votre prénom" required /></label>
              <label>Téléphone<input name="telephone" type="tel" inputMode="numeric" maxLength={15} pattern="[0-9]{9,15}" value={form.telephone} onChange={maj} placeholder="77 000 00 00" required /></label>
              <label>Adresse e-mail (facultatif)<input name="email" type="email" autoComplete="email" value={form.email} onChange={maj} placeholder="vous@exemple.com" /></label>
              <label>{enLigne ? 'Localité' : 'Localité / lieu de rattachement'}<input name="localite" value={form.localite} onChange={maj} placeholder="Thiès, quartier…" required /></label>
              <label>Informations complémentaires (facultatif)<textarea name="informations" rows="3" value={form.informations} onChange={maj} placeholder="Précisions sur votre projet ou votre disponibilité" /></label>
              <button className="btn jaune commande-submit" type="submit" disabled={envoi || dateExpiree}>{envoi ? 'Envoi en cours…' : 'Confirmer l’inscription'} <FaArrowRight /></button>
              <p className="commande-reassurance"><FaShieldHalved /> Aucun paiement en ligne · confirmation par téléphone ou WhatsApp</p>
              <Link className="reservation-retour" to="/formations"><FaArrowLeft /> Retour aux formations</Link>
            </form>
          </>
        )}
      </section>
    </Layout>
  )
}
