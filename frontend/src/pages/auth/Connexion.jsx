import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { post, mediaUrl } from '../../services/api'
import { enregistrerUtilisateur } from '../../services/session'
import { usePublic } from '../../context/PublicContext'
import { emailInput } from '../../utils/input'
import { useToast } from '../../components/Toast'
import { homePathFor } from '../../utils/roles'
import '../../styles/auth.css'

export default function Connexion() {
  const { parametres } = usePublic()
  const { montrer } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const logo = mediaUrl(parametres?.logoUrl) || '/logo.webp'
  const nom = parametres?.nomPlateforme || 'Madipa Farm'
  const [form, setForm] = useState({ email: '', password: '' })
  const [afficherMdp, setAfficherMdp] = useState(false)
  const [envoi, setEnvoi] = useState(false)
  const maj = (e) => {
    const { name, value } = e.target
    setForm({ ...form, [name]: name === 'email' ? emailInput(value) : value })
  }

  useEffect(() => {
    document.title = 'Connexion — Madipa Farm'
  }, [])

  const envoyer = async (e) => {
    e.preventDefault()
    setEnvoi(true)
    try {
      const rep = await post('/auth/login', form)
      enregistrerUtilisateur(rep)
      window.dispatchEvent(new Event('madipafarm:session'))
      montrer('Connexion réussie.', 'succes')
      const role = String(rep.role || 'CLIENT')
      const destination = location.state?.from || homePathFor({ role })
      navigate(destination, { replace: true })
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally { setEnvoi(false) }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <div className="auth-accent" aria-hidden="true" />
        <div className="auth-body">
          <div className="auth-brand">
            <div className="auth-logo-wrap">
              <img className="auth-logo" src={logo} alt={nom} />
            </div>
            <h1 id="auth-title" className="auth-title">Bienvenue dans votre espace</h1>
            <p className="auth-subtitle">Connectez-vous pour accéder à votre compte {nom}. La création d’un compte reste facultative pour commander ou réserver.</p>
          </div>

          <div className="auth-content">
            <form className="auth-form" onSubmit={envoyer}>
              <div className="auth-field">
                <label className="form-label" htmlFor="login-email">Adresse e-mail</label>
                <div className="auth-input">
                  <i className="bi bi-envelope" aria-hidden="true" />
                  <input id="login-email" className="form-control" name="email" type="email" autoComplete="username"
                    placeholder="votre@email.com" value={form.email} onChange={maj} required />
                </div>
              </div>

              <div className="auth-field">
                <div className="auth-label-row">
                  <label className="form-label" htmlFor="login-password">Mot de passe</label>
                  <Link className="auth-forgot" to="/mot-de-passe-oublie">Mot de passe oublié ?</Link>
                </div>
                <div className="auth-input">
                  <i className="bi bi-lock" aria-hidden="true" />
                  <input id="login-password" className="form-control" name="password" type={afficherMdp ? 'text' : 'password'}
                    autoComplete="current-password" placeholder="Votre mot de passe" value={form.password} onChange={maj} required />
                  <button className="auth-toggle" type="button"
                    aria-label={afficherMdp ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                    aria-pressed={afficherMdp} onClick={() => setAfficherMdp((v) => !v)}>
                    <i className={`bi ${afficherMdp ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <button className="auth-submit" type="submit" disabled={envoi}>
                <span>{envoi ? 'Connexion…' : 'Se connecter'}</span>
                {!envoi && <i className="bi bi-arrow-right" aria-hidden="true" />}
              </button>
            </form>

            <p className="auth-signup">Pas encore de compte ? <Link to="/inscription">Créer un compte</Link></p>

            <div className="auth-divider" aria-hidden="true"><span>ou</span></div>
            <button className="auth-google-btn" type="button">
              <svg className="auth-google-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path fill="#4285F4" d="M21.805 10.023h-9.79v3.955h5.627c-.243 1.36-.984 2.512-2.097 3.285v2.73h3.39c1.984-1.827 3.13-4.52 3.13-7.722 0-.745-.067-1.462-.19-2.148Z" />
                <path fill="#34A853" d="M12.015 22c2.835 0 5.213-.94 6.95-2.544l-3.39-2.73c-.94.63-2.143 1.002-3.56 1.002-2.739 0-5.058-1.85-5.886-4.338H2.623v2.82A9.996 9.996 0 0 0 12.015 22Z" />
                <path fill="#FBBC05" d="M6.129 13.39A6.01 6.01 0 0 1 5.816 11.5c0-.656.113-1.292.313-1.89V6.79H2.623A9.996 9.996 0 0 0 1.56 11.5c0 1.614.386 3.141 1.063 4.49l3.506-2.6Z" />
                <path fill="#EA4335" d="M12.015 5.958c1.542 0 2.927.53 4.016 1.57l3.013-3.013C17.223 2.787 14.845 1.75 12.015 1.75A9.996 9.996 0 0 0 2.623 6.79l3.506 2.82c.828-2.488 3.147-4.338 5.886-4.338Z" />
              </svg>
              <span>Continuer avec Google</span>
            </button>
          </div>
        </div>

        <div className="auth-footer">
          <Link to="/"><i className="bi bi-arrow-left" aria-hidden="true" />Retour au site</Link>
        </div>
      </section>
    </main>
  )
}
