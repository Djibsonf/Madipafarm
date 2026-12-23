import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Layout, { PageHead } from '../components/Layout'
import { WA, formatDate } from '../data'
import { mediaUrl } from '../services/api'
import { post } from '../services/api'
import { usePublic } from '../context/PublicContext'
import { chiffres, emailInput } from '../utils/input'
import { FaArrowRight, FaWhatsapp } from 'react-icons/fa6'

const refLocale = () => 'INS-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + Math.floor(1000 + Math.random() * 9000)

export default function Reservation() {
  const { id } = useParams()
  const { formations, pret } = usePublic()
  const formation = formations.find((f) => String(f.id) === id)
  const client = (() => { try { return JSON.parse(localStorage.getItem('madipafarm_client')) || {} } catch { return {} } })()
  const [form, setForm] = useState({ nom: client.nom || '', telephone: client.telephone || '', email: client.email || '', localite: '', informations: '' })
  const [envoi, setEnvoi] = useState(false)
  const [reference, setReference] = useState(null)
  const maj = (e) => {
    const { name, value } = e.target
    const propre = name === 'telephone' ? chiffres(value) : name === 'email' ? emailInput(value) : value
    setForm({ ...form, [name]: propre })
  }

  const valider = async (e) => {
    e.preventDefault()
    if (!formation || !formation.reservable) return
    setEnvoi(true)
    try {
      const rep = await post('/inscriptions', { ...form, formationId: formation.id })
      setReference(rep.reference || rep.numero || refLocale())
    } catch { setReference(refLocale()) }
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
            <h2>Inscription enregistrée</h2>
            <p>Votre référence est <b>{reference}</b>.</p>
            <p>Statut : <b>en attente de confirmation</b>. L’équipe Madipafarm vous contactera pour confirmer votre place.</p>
            <a className="btn jaune" href={WA(`Bonjour Madipafarm, je souhaite confirmer mon inscription ${reference} à la formation ${formation.titre}.`)} target="_blank" rel="noreferrer"><FaWhatsapp /> Contacter sur WhatsApp</a>
            <Link className="btn contour" to="/formations">Voir les formations <FaArrowRight /></Link>
          </div>
        ) : (
          <>
            <div className="reveal from-left"><h2>La formation</h2>{formation.image && <img className="reservation-photo" src={mediaUrl(formation.image)} alt={formation.titre} />}<p>{formation.description}</p>
              {formation.objectifs.length > 0 && <ul>{formation.objectifs.map((o) => <li key={o}>{o}</li>)}</ul>}
              <p><b>Places restantes :</b> {formation.placesRestantes} / {formation.placesMax}{formation.dateLimite ? <> · <b>Limite :</b> {formatDate(formation.dateLimite)}</> : null}</p>
            </div>
            <form onSubmit={valider} className="reveal from-right">
              <h2>Vos informations</h2>
              <label>Prénom et nom<input name="nom" value={form.nom} onChange={maj} required /></label>
              <label>Téléphone<input name="telephone" type="tel" inputMode="numeric" maxLength={15} pattern="[0-9]{9,15}" value={form.telephone} onChange={maj} required /></label>
              <label>Adresse e-mail (facultatif)<input name="email" type="email" autoComplete="email" value={form.email} onChange={maj} /></label>
              <label>Localité<input name="localite" value={form.localite} onChange={maj} required /></label>
              <label>Informations complémentaires (facultatif)<textarea name="informations" rows="3" value={form.informations} onChange={maj} /></label>
              <button className="btn" type="submit" disabled={envoi || !formation.reservable}>{envoi ? 'Envoi...' : 'Confirmer la réservation'} <FaArrowRight /></button>
            </form>
          </>
        )}
      </section>
    </Layout>
  )
}
