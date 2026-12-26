import { waLien } from '../../utils/whatsapp'

/** Bouton WhatsApp classique : ouvre wa.me avec message prérempli ; l'envoi est manuel. */
export default function LienWhatsapp({ telephone, message, libelle = 'WhatsApp', petit = false, titre }) {
  const href = waLien(telephone, message)
  if (!href) return <span className="muted">—</span>
  return (
    <a
      className={`dash-btn-wa${petit ? ' petit' : ''}`}
      href={href}
      target="_blank"
      rel="noreferrer"
      title={titre || 'Ouvrir WhatsApp avec un message prérempli (envoi manuel)'}
    >
      <i className="bi bi-whatsapp" aria-hidden="true" /> {libelle}
    </a>
  )
}
