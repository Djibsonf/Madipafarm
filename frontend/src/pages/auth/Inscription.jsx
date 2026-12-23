import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { post, mediaUrl } from '../../services/api'
import { enregistrerUtilisateur } from '../../services/session'
import { usePublic } from '../../context/PublicContext'
import { chiffres, emailInput } from '../../utils/input'
import { useToast } from '../../components/Toast'
import '../../styles/auth.css'

export default function Inscription() {
  const { parametres } = usePublic()
  const { montrer } = useToast()
  const logo = mediaUrl(parametres?.logoUrl) || '/logo.webp'
  const nom = parametres?.nomPlateforme || 'Madipa Farm'
  const [params] = useSearchParams()
  const [form, setForm] = useState({ prenom: '', nom: '', telephone: '', email: '', password: '', confirmation: '' })
  const [etape, setEtape] = useState(params.get('code') ? 'code' : 'form')
  const [verification, setVerification] = useState({
    email: params.get('email') || '',
    code: params.get('code') || '',
  })
  const [afficherMdp, setAfficherMdp] = useState(false)
  const [envoi, setEnvoi] = useState(false)
  const maj = (e) => {
    const { name, value } = e.target
    const propre = name === 'telephone' ? chiffres(value) : name === 'email' ? emailInput(value) : value
    setForm({ ...form, [name]: propre })
  }
  const majCode = (e) => setVerification({ ...verification, [e.target.name]: chiffres(e.target.value).slice(0, 6) })

  useEffect(() => {
    document.title = 'Inscription — Madipa Farm'
  }, [])

  const envoyer = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirmation) {
      montrer('Les deux mots de passe ne correspondent pas.', 'erreur')
      return
    }
    setEnvoi(true)
    try {
      await post('/auth/register', {
        nom: `${form.prenom} ${form.nom}`.trim(),
        telephone: form.telephone,
        email: form.email,
        password: form.password,
        confirmation: form.confirmation,
      })
      setVerification((v) => ({ ...v, email: form.email }))
      setEtape('code')
      montrer('Un code de vérification à 6 chiffres vient d’être envoyé à votre adresse e-mail.', 'succes')
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally { setEnvoi(false) }
  }

  const verifier = async (e) => {
    e.preventDefault()
    setEnvoi(true)
    try {
      const rep = await post('/auth/verify-code', verification)
      enregistrerUtilisateur(rep)
      setEtape('ok')
      montrer('Votre compte est activé. Vous pouvez maintenant commander et réserver.', 'succes')
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally { setEnvoi(false) }
  }

  const renvoyer = async () => {
    try {
      const rep = await post('/auth/resend-code', { email: verification.email })
      montrer(rep.message || 'Nouveau code envoyé.', 'succes')
    } catch (err) { montrer(err.message, 'erreur') }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="register-title">
        <div className="auth-accent" aria-hidden="true" />
        <div className="auth-body">
          <div className="auth-brand">
            <div className="auth-logo-wrap">
              <img className="auth-logo" src={logo} alt={nom} />
            </div>
            <h1 id="register-title" className="auth-title">Créer votre compte</h1>
            <p className="auth-subtitle">Rejoignez {nom} pour retrouver vos commandes et réservations. La création d’un compte reste facultative.</p>
          </div>

          <div className="auth-content">
            {etape === 'form' && (
              <form className="auth-form" onSubmit={envoyer}>
                <div className="auth-row">
                  <div className="auth-field">
                    <label className="form-label" htmlFor="register-prenom">Prénom</label>
                    <div className="auth-input">
                      <i className="bi bi-person" aria-hidden="true" />
                      <input id="register-prenom" className="form-control" name="prenom" type="text" autoComplete="given-name"
                        placeholder="Votre prénom" value={form.prenom} onChange={maj} required />
                    </div>
                  </div>
                  <div className="auth-field">
                    <label className="form-label" htmlFor="register-nom">Nom</label>
                    <div className="auth-input">
                      <i className="bi bi-person" aria-hidden="true" />
                      <input id="register-nom" className="form-control" name="nom" type="text" autoComplete="family-name"
                        placeholder="Votre nom" value={form.nom} onChange={maj} required />
                    </div>
                  </div>
                </div>
                <div className="auth-field">
                  <label className="form-label" htmlFor="register-telephone">Téléphone</label>
                  <div className="auth-input">
                    <i className="bi bi-telephone" aria-hidden="true" />
                    <input id="register-telephone" className="form-control" name="telephone" type="tel" autoComplete="tel"
                      inputMode="numeric" maxLength={15} pattern="[0-9]{9,15}"
                      placeholder="770000000" value={form.telephone} onChange={maj} required />
                  </div>
                </div>
                <div className="auth-field">
                  <label className="form-label" htmlFor="register-email">Adresse e-mail</label>
                  <div className="auth-input">
                    <i className="bi bi-envelope" aria-hidden="true" />
                    <input id="register-email" className="form-control" name="email" type="email" autoComplete="username"
                      placeholder="votre@email.com" value={form.email} onChange={maj} required />
                  </div>
                </div>
                <div className="auth-field">
                  <label className="form-label" htmlFor="register-password">Mot de passe</label>
                  <div className="auth-input">
                    <i className="bi bi-lock" aria-hidden="true" />
                    <input id="register-password" className="form-control" name="password" type={afficherMdp ? 'text' : 'password'}
                      autoComplete="new-password" placeholder="Au moins 6 caractères" minLength={6}
                      value={form.password} onChange={maj} required />
                    <button className="auth-toggle" type="button"
                      aria-label={afficherMdp ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                      aria-pressed={afficherMdp} onClick={() => setAfficherMdp((v) => !v)}>
                      <i className={`bi ${afficherMdp ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <div className="auth-field">
                  <label className="form-label" htmlFor="register-confirmation">Confirmer le mot de passe</label>
                  <div className="auth-input">
                    <i className="bi bi-shield-check" aria-hidden="true" />
                    <input id="register-confirmation" className="form-control" name="confirmation" type={afficherMdp ? 'text' : 'password'}
                      autoComplete="new-password" placeholder="Confirmez le mot de passe" minLength={6}
                      value={form.confirmation} onChange={maj} required />
                  </div>
                </div>
                <button className="auth-submit" type="submit" disabled={envoi}>
                  <span>{envoi ? 'Envoi en cours…' : 'Créer mon compte'}</span>
                  {!envoi && <i className="bi bi-arrow-right" aria-hidden="true" />}
                </button>
              </form>
            )}
            {etape === 'code' && (
              <form className="auth-form" onSubmit={verifier}>
                <p className="auth-note">Saisissez le code à 6 chiffres envoyé à <b>{verification.email}</b>.</p>
                <div className="auth-field">
                  <label className="form-label" htmlFor="register-code">Code de vérification</label>
                  <div className="auth-input">
                    <i className="bi bi-shield-lock" aria-hidden="true" />
                    <input id="register-code" className="form-control" name="code" inputMode="numeric" maxLength={6}
                      pattern="[0-9]{6}" value={verification.code} onChange={majCode} placeholder="123456" required />
                  </div>
                </div>
                <button className="auth-submit" type="submit" disabled={envoi}>
                  <span>{envoi ? 'Vérification…' : 'Activer mon compte'}</span>
                  {!envoi && <i className="bi bi-arrow-right" aria-hidden="true" />}
                </button>
                <button className="auth-submit secondaire" type="button" onClick={renvoyer}>Renvoyer le code</button>
              </form>
            )}
            {etape === 'ok' && (
              <div className="auth-success" role="status" aria-live="polite">
                <div className="auth-success-icon" aria-hidden="true">
                  <i className="bi bi-check-circle" />
                </div>
                <p>Votre compte est activé. Vous pouvez maintenant commander et réserver.</p>
                <Link className="auth-submit" to="/connexion">
                  <span>Se connecter</span>
                  <i className="bi bi-arrow-right" aria-hidden="true" />
                </Link>
              </div>
            )}
            <p className="auth-signup">Déjà inscrit ? <Link to="/connexion">Se connecter</Link></p>
          </div>
        </div>

        <div className="auth-footer">
          <Link to="/"><i className="bi bi-arrow-left" aria-hidden="true" />Retour au site</Link>
        </div>
      </section>
    </main>
  )
}
