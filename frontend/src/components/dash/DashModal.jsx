import { useEffect } from 'react'

/** Fenêtre modale des espaces connectés. */
export default function DashModal({ title, onClose, children, large = false }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && onClose) onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="dash-modal-overlay"
      role="presentation"
      onMouseDown={(e) => { if (e.target === e.currentTarget && onClose) onClose() }}
    >
      <div className={`dash-modal ${large ? 'large' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="dash-modal-head">
          <h3 className="dash-modal-title">{title}</h3>
          <button type="button" className="dash-modal-close" aria-label="Fermer" onClick={onClose}>
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </div>
        <div className="dash-modal-body">{children}</div>
      </div>
    </div>
  )
}

/** Boîte de confirmation (suppression…). */
export function Confirmation({ titre, message, onConfirm, onCancel, enCours = false, libelle = 'Supprimer', danger = true }) {
  return (
    <DashModal title={titre} onClose={enCours ? undefined : onCancel}>
      <p className="dash-empty">{message}</p>
      <div className="dash-form-actions">
        <button type="button" className="dash-btn secondaire" onClick={onCancel} disabled={enCours}>Annuler</button>
        <button type="button" className={`dash-btn ${danger ? 'danger' : ''}`} onClick={onConfirm} disabled={enCours}>
          {enCours ? 'Traitement…' : libelle}
        </button>
      </div>
    </DashModal>
  )
}
