import { useCallback, useEffect, useState } from 'react'
import { api, get, put, mediaUrl } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import { Champ, Zone, Bascule } from '../../../components/dash/DashForm'
import { useFormulaire } from '../../../components/dash/useFormulaire'

const VIDE = {
  nomPlateforme: '', telephone: '', whatsapp: '', email: '', adresse: '',
  facebook: '', tiktok: '', instagram: '', texteFooter: '', notificationsActives: true,
}

export default function Parametres() {
  const { montrer } = useToast()
  const { form, set, remplir } = useFormulaire(VIDE)
  const [chargement, setChargement] = useState(true)
  const [envoi, setEnvoi] = useState(false)
  const [logo, setLogo] = useState('')
  const [envoiLogo, setEnvoiLogo] = useState(false)

  const charger = useCallback(async () => {
    setChargement(true)
    try {
      const p = await get('/parametres')
      remplir({
        nomPlateforme: p.nomPlateforme || '', telephone: p.telephone || '', whatsapp: p.whatsapp || '',
        email: p.email || '', adresse: p.adresse || '', facebook: p.facebook || '', tiktok: p.tiktok || '',
        instagram: p.instagram || '', texteFooter: p.texteFooter || '', notificationsActives: !!p.notificationsActives,
      })
      setLogo(p.logoUrl || '')
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setChargement(false)
    }
  }, [montrer, remplir])

  useEffect(() => { charger() }, [charger])

  const enregistrer = async (e) => {
    e.preventDefault()
    if (!form.nomPlateforme.trim()) { montrer('Le nom de la plateforme est obligatoire.', 'erreur'); return }
    if (form.email && !form.email.includes('@')) { montrer('L’adresse e-mail est invalide.', 'erreur'); return }
    setEnvoi(true)
    try {
      await put('/parametres', {
        nomPlateforme: form.nomPlateforme.trim(),
        telephone: form.telephone,
        whatsapp: form.whatsapp,
        email: form.email.trim() || null,
        adresse: form.adresse.trim() || null,
        facebook: form.facebook.trim() || null,
        tiktok: form.tiktok.trim() || null,
        instagram: form.instagram.trim() || null,
        texteFooter: form.texteFooter.trim() || null,
        notificationsActives: !!form.notificationsActives,
      })
      montrer('Paramètres enregistrés.')
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setEnvoi(false)
    }
  }

  const changerLogo = async (e) => {
    const fichier = e.target.files?.[0]
    e.target.value = ''
    if (!fichier) return
    setEnvoiLogo(true)
    try {
      const fd = new FormData()
      fd.append('file', fichier)
      const p = await api.patch('/parametres/logo', fd)
      setLogo(p.logoUrl || '')
      montrer('Logo mis à jour.')
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setEnvoiLogo(false)
    }
  }

  if (chargement) return <div className="dash-page"><section className="dash-panel"><p className="dash-empty">Chargement…</p></section></div>

  return (
    <div className="dash-page">
      <section className="dash-panel">
        <div className="dash-panel-header">
          <h2 className="dash-panel-title">Logo de la plateforme</h2>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
          <img src={mediaUrl(logo) || '/logo.webp'} alt="Logo" style={{ height: 64, width: 'auto', objectFit: 'contain' }} />
          <div className="dash-file" style={{ flex: '1 1 240px' }}>
            <input type="file" accept=".jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif" onChange={changerLogo} disabled={envoiLogo} aria-label="Changer le logo" />
            <small className="dash-aide">{envoiLogo ? 'Téléchargement…' : 'Formats acceptés : JPG, PNG, WEBP, GIF (10 Mo max).'}</small>
          </div>
        </div>
      </section>

      <section className="dash-panel">
        <div className="dash-panel-header">
          <h2 className="dash-panel-title">Informations générales</h2>
        </div>
        <form className="dash-form" onSubmit={enregistrer}>
          <div className="dash-form-grid">
            <Champ label="Nom de la plateforme" name="nomPlateforme" value={form.nomPlateforme} onChange={set('nomPlateforme')} requis maxLength={120} />
            <Champ label="Adresse" name="adresse" value={form.adresse} onChange={set('adresse')} maxLength={200} />
            <Champ label="Téléphone" name="telephone" value={form.telephone} onChange={set('telephone', 'tel')} type="tel" icone="bi-telephone" maxLength={15} />
            <Champ label="WhatsApp" name="whatsapp" value={form.whatsapp} onChange={set('whatsapp', 'tel')} type="tel" icone="bi-whatsapp" maxLength={15} />
            <Champ label="E-mail" name="email" value={form.email} onChange={set('email', 'email')} type="email" icone="bi-envelope" />
            <div className="dash-field span-2">
              <Bascule label="Activer les notifications" name="notificationsActives" checked={form.notificationsActives} onChange={set('notificationsActives')} />
            </div>
            <Champ label="Facebook (URL)" name="facebook" value={form.facebook} onChange={set('facebook', 'url')} type="url" icone="bi-facebook" />
            <Champ label="TikTok (URL)" name="tiktok" value={form.tiktok} onChange={set('tiktok', 'url')} type="url" icone="bi-tiktok" />
            <Champ label="Instagram (URL)" name="instagram" value={form.instagram} onChange={set('instagram', 'url')} type="url" icone="bi-instagram" span />
            <Zone label="Texte du pied de page" name="texteFooter" value={form.texteFooter} onChange={set('texteFooter')} rows={3} />
          </div>
          <div className="dash-form-actions">
            <button type="submit" className="dash-btn" disabled={envoi}>{envoi ? 'Enregistrement…' : 'Enregistrer les paramètres'}</button>
          </div>
        </form>
      </section>
    </div>
  )
}
