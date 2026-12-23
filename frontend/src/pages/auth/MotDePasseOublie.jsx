import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { post, mediaUrl } from '../../services/api'
import { usePublic } from '../../context/PublicContext'
import { chiffres, emailInput } from '../../utils/input'
import { useToast } from '../../components/Toast'
import '../../styles/auth.css'

export default function MotDePasseOublie() {
  const { parametres } = usePublic()
  const { montrer } = useToast()
  const logo = mediaUrl(parametres?.logoUrl) || '/logo.webp'
  const nom = parametres?.nomPlateforme || 'Madipa Farm'
  const [params] = useSearchParams()
  const [email, setEmail] = useState(params.get('email') || '')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [afficherMdp, setAfficherMdp] = useState(false)
  const [etape, setEtape] = useState(params.get('email') ? 'code' : 'email')
  const [envoi, setEnvoi] = useState(false)

  useEffect(() => {
    document.title = 'Mot de passe oublié — Madipa Farm'
  }, [])

  const demander = async (e) => {
    if (e?.preventDefault) e.preventDefault()
    setEnvoi(true)
    try {
      const rep = await post('/auth/forgot-password', { email })
      montrer(rep.message || 'Si un compte existe pour cette adresse, un code de réinitialisation a été envoyé.', 'succes')
      setEtape('code')
    } catch (err) { montrer(err.message, 'erreur') }
    finally { setEnvoi(false) }
  }

  const reinitialiser = async (e) => {
    e.preventDefault()
    setEnvoi(true)
    try {
      const rep = await post('/auth/reset-password', { code, password })
      montrer(rep.message || 'Votre mot de passe a été modifié avec succès.', 'succes')
      setEtape('ok')
    } catch (err) { montrer(err.message, 'erreur') }
    finally { setEnvoi(false) }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="forgot-title">
        <div className="auth-accent" aria-hidden="true" />
        <div className="auth-body">
          <div className="auth-brand">
            <div className="auth-logo-wrap">
              <img className="auth-logo" src={logo} alt={nom} />
            </div>
            <h1 id="forgot-title" className="auth-title">Mot de passe oublié</h1>
            <p className="auth-subtitle">Recevez un code de réinitialisation par e-mail et choisissez un nouveau mot de passe.</p>
          </div>

          <div className="auth-content">
            {etape === 'email' && (
              <form className="auth-form" onSubmit={demander}>
                <div className="auth-field">
                  <label className="form-label" htmlFor="forgot-email">Votre adresse e-mail</label>
                  <div className="auth-input">
                    <i className="bi bi-envelope" aria-hidden="true" />
                    <input id="forgot-email" className="form-control" name="email" type="email" autoComplete="username"
                      placeholder="votre@email.com" value={email} onChange={(e) => setEmail(emailInput(e.target.value))} required />
                  </div>
                </div>
                <button className="auth-submit" type="submit" disabled={envoi}>
                  <span>{envoi ? 'Envoi…' : 'Recevoir le code'}</span>
                  {!envoi && <i className="bi bi-arrow-right" aria-hidden="true" />}
                </button>
              </form>
            )}
            {etape === 'code' && (
              <form className="auth-form" onSubmit={reinitialiser}>
                <p className="auth-note">Un code à 6 chiffres a été envoyé à <b>{email}</b> (valable 15 minutes).</p>
                <div className="auth-field">
                  <label className="form-label" htmlFor="forgot-code">Code reçu par e-mail</label>
                  <div className="auth-input">
                    <i className="bi bi-shield-lock" aria-hidden="true" />
                    <input id="forgot-code" className="form-control" name="code" inputMode="numeric" maxLength={6}
                      pattern="[0-9]{6}" value={code} onChange={(e) => setCode(chiffres(e.target.value).slice(0, 6))} placeholder="123456" required />
                  </div>
                </div>
                <div className="auth-field">
                  <label className="form-label" htmlFor="forgot-password">Nouveau mot de passe</label>
                  <div className="auth-input">
                    <i className="bi bi-lock" aria-hidden="true" />
                    <input id="forgot-password" className="form-control" name="password" type={afficherMdp ? 'text' : 'password'}
                      autoComplete="new-password" placeholder="Au moins 6 caractères" minLength={6}
                      value={password} onChange={(e) => setPassword(e.target.value)} required />
                    <button className="auth-toggle" type="button"
                      aria-label={afficherMdp ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                      aria-pressed={afficherMdp} onClick={() => setAfficherMdp((v) => !v)}>
                      <i className={`bi ${afficherMdp ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <button className="auth-submit" type="submit" disabled={envoi}>
                  <span>{envoi ? 'Enregistrement…' : 'Enregistrer'}</span>
                  {!envoi && <i className="bi bi-arrow-right" aria-hidden="true" />}
                </button>
                <button className="auth-submit secondaire" type="button" onClick={demander}>Renvoyer le code</button>
              </form>
            )}
            {etape === 'ok' && (
              <div className="auth-success" role="status" aria-live="polite">
                <div className="auth-success-icon" aria-hidden="true">
                  <i className="bi bi-check-circle" />
                </div>
                <p>Votre mot de passe a été modifié. Vous pouvez maintenant vous connecter.</p>
                <Link className="auth-submit" to="/connexion">
                  <span>Se connecter</span>
                  <i className="bi bi-arrow-right" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="auth-footer">
          <Link to="/connexion"><i className="bi bi-arrow-left" aria-hidden="true" />Retour à la connexion</Link>
        </div>
      </section>
    </main>
  )
}
