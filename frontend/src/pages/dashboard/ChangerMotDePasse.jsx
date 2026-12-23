import { useState } from 'react'
import { post } from '../../services/api'
import { useToast } from '../../components/Toast'

export default function ChangerMotDePasse() {
  const { montrer } = useToast()
  const [form, setForm] = useState({ actuel: '', password: '', confirmation: '' })
  const [afficherMdp, setAfficherMdp] = useState(false)
  const [envoi, setEnvoi] = useState(false)
  const maj = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const envoyer = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirmation) {
      montrer('Les deux nouveaux mots de passe ne correspondent pas.', 'erreur')
      return
    }
    setEnvoi(true)
    try {
      const rep = await post('/auth/change-password', {
        actuel: form.actuel,
        password: form.password,
        confirmation: form.confirmation,
      })
      montrer(rep.message || 'Votre mot de passe a été modifié.', 'succes')
      setForm({ actuel: '', password: '', confirmation: '' })
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally { setEnvoi(false) }
  }

  return (
    <div className="dash-page">
      <section className="dash-panel dash-form-panel">
        <div className="dash-panel-header">
          <h2 className="dash-panel-title">Changer le mot de passe</h2>
        </div>
        <p className="dash-empty">Mettez à jour le mot de passe de votre compte.</p>

        <form className="dash-form" onSubmit={envoyer}>
          <div className="dash-field">
            <label className="dash-label" htmlFor="change-actuel">Mot de passe actuel</label>
            <div className="dash-input">
              <i className="bi bi-lock" aria-hidden="true" />
              <input id="change-actuel" className="dash-control" name="actuel" type={afficherMdp ? 'text' : 'password'}
                autoComplete="current-password" placeholder="Votre mot de passe actuel"
                value={form.actuel} onChange={maj} required />
            </div>
          </div>
          <div className="dash-field">
            <label className="dash-label" htmlFor="change-password">Nouveau mot de passe</label>
            <div className="dash-input">
              <i className="bi bi-shield-lock" aria-hidden="true" />
              <input id="change-password" className="dash-control" name="password" type={afficherMdp ? 'text' : 'password'}
                autoComplete="new-password" placeholder="Au moins 6 caractères" minLength={6}
                value={form.password} onChange={maj} required />
              <button className="dash-toggle" type="button"
                aria-label={afficherMdp ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                aria-pressed={afficherMdp} onClick={() => setAfficherMdp((v) => !v)}>
                <i className={`bi ${afficherMdp ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true" />
              </button>
            </div>
          </div>
          <div className="dash-field">
            <label className="dash-label" htmlFor="change-confirmation">Confirmer le nouveau mot de passe</label>
            <div className="dash-input">
              <i className="bi bi-shield-check" aria-hidden="true" />
              <input id="change-confirmation" className="dash-control" name="confirmation" type={afficherMdp ? 'text' : 'password'}
                autoComplete="new-password" placeholder="Confirmez le nouveau mot de passe" minLength={6}
                value={form.confirmation} onChange={maj} required />
            </div>
          </div>
          <div className="dash-form-actions">
            <button className="dash-btn" type="submit" disabled={envoi}>
              <i className="bi bi-check2" aria-hidden="true" />
              <span>{envoi ? 'Enregistrement…' : 'Enregistrer'}</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
