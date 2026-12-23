import { useCallback, useEffect, useState } from 'react'
import { get, post, put, patch, del } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import DashModal, { Confirmation } from '../../../components/dash/DashModal'
import { Champ, Select, Bascule } from '../../../components/dash/DashForm'
import { useFormulaire } from '../../../components/dash/useFormulaire'
import { ROLES, libelle, fmtDateHeure, valeurOuTiret } from '../../../components/dash/libelles'

const VIDE_CREATION = { nom: '', prenom: '', email: '', telephone: '', password: '', confirmation: '', role: 'CLIENT' }
const VIDE_EDITION = { nom: '', prenom: '', telephone: '', role: 'CLIENT', actif: true }
const VIDE_MDP = { password: '', confirmation: '' }

export default function Utilisateurs() {
  const { montrer } = useToast()
  const creation = useFormulaire(VIDE_CREATION)
  const edition = useFormulaire(VIDE_EDITION)
  const mdp = useFormulaire(VIDE_MDP)
  const [liste, setListe] = useState([])
  const [chargement, setChargement] = useState(true)
  const [modal, setModal] = useState(null)
  const [cible, setCible] = useState(null)
  const [aSupprimer, setASupprimer] = useState(null)
  const [envoi, setEnvoi] = useState(false)

  const charger = useCallback(async () => {
    setChargement(true)
    try {
      setListe(await get('/utilisateurs'))
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setChargement(false)
    }
  }, [montrer])

  useEffect(() => { charger() }, [charger])

  const ouvrirCreation = () => { creation.vider(); setModal('creation') }
  const ouvrirEdition = (u) => {
    setCible(u)
    edition.remplir({ nom: u.nom || '', prenom: u.prenom || '', telephone: u.telephone || '', role: u.role || 'CLIENT', actif: !!u.actif })
    setModal('edition')
  }
  const ouvrirMdp = (u) => { setCible(u); mdp.vider(); setModal('mdp') }

  const creer = async (e) => {
    e.preventDefault()
    const f = creation.form
    if (!f.nom.trim() || !f.prenom.trim()) { montrer('Le nom et le prénom sont obligatoires.', 'erreur'); return }
    if (!f.email.includes('@')) { montrer('L’adresse e-mail est invalide.', 'erreur'); return }
    if (f.password.length < 6) { montrer('Le mot de passe doit contenir au moins 6 caractères.', 'erreur'); return }
    if (f.password !== f.confirmation) { montrer('Les deux mots de passe ne correspondent pas.', 'erreur'); return }
    setEnvoi(true)
    try {
      await post('/utilisateurs', {
        nom: f.nom.trim(), prenom: f.prenom.trim(), email: f.email.trim(), telephone: f.telephone,
        password: f.password, role: f.role,
      })
      montrer('Utilisateur créé.')
      setModal(null)
      await charger()
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setEnvoi(false)
    }
  }

  const modifier = async (e) => {
    e.preventDefault()
    const f = edition.form
    if (!f.nom.trim() || !f.prenom.trim()) { montrer('Le nom et le prénom sont obligatoires.', 'erreur'); return }
    setEnvoi(true)
    try {
      await put(`/utilisateurs/${cible.id}`, {
        nom: f.nom.trim(), prenom: f.prenom.trim(), telephone: f.telephone, role: f.role, actif: !!f.actif,
      })
      montrer('Utilisateur modifié.')
      setModal(null)
      await charger()
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setEnvoi(false)
    }
  }

  const reinitialiser = async (e) => {
    e.preventDefault()
    const f = mdp.form
    if (f.password.length < 6) { montrer('Le mot de passe doit contenir au moins 6 caractères.', 'erreur'); return }
    if (f.password !== f.confirmation) { montrer('Les deux mots de passe ne correspondent pas.', 'erreur'); return }
    setEnvoi(true)
    try {
      await patch(`/utilisateurs/${cible.id}/mot-de-passe`, { password: f.password })
      montrer('Mot de passe réinitialisé.')
      setModal(null)
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setEnvoi(false)
    }
  }

  const supprimer = async () => {
    if (!aSupprimer) return
    setEnvoi(true)
    try {
      await del(`/utilisateurs/${aSupprimer.id}`)
      montrer('Utilisateur supprimé.')
      setASupprimer(null)
      await charger()
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <div className="dash-page">
      <section className="dash-panel">
        <div className="dash-panel-header">
          <h2 className="dash-panel-title">Utilisateurs</h2>
          <button type="button" className="dash-btn" onClick={ouvrirCreation}>
            <i className="bi bi-plus-lg" aria-hidden="true" />Nouvel utilisateur
          </button>
        </div>
        {chargement ? <p className="dash-empty">Chargement…</p> : liste.length === 0 ? <p className="dash-empty">Aucun utilisateur.</p> : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead><tr><th>Nom</th><th>E-mail</th><th>Téléphone</th><th>Rôle</th><th>État</th><th>Dernière connexion</th><th className="text-end">Actions</th></tr></thead>
              <tbody>
                {liste.map((u) => (
                  <tr key={u.id}>
                    <td className="fw">{[u.prenom, u.nom].filter(Boolean).join(' ')}</td>
                    <td>{u.email}</td>
                    <td>{valeurOuTiret(u.telephone)}</td>
                    <td><span className="dash-badge">{libelle(ROLES, u.role)}</span></td>
                    <td><span className={`dash-badge ${u.actif ? '' : 'tone-red'}`}>{u.actif ? 'Actif' : 'Inactif'}</span></td>
                    <td className="muted">{u.derniereConnexion ? fmtDateHeure(u.derniereConnexion) : '—'}</td>
                    <td>
                      <div className="dash-actions">
                        <button type="button" className="dash-btn-icone" title="Réinitialiser le mot de passe" aria-label={`Réinitialiser le mot de passe de ${u.email}`} onClick={() => ouvrirMdp(u)}><i className="bi bi-key" aria-hidden="true" /></button>
                        <button type="button" className="dash-btn-icone" title="Modifier" aria-label={`Modifier ${u.email}`} onClick={() => ouvrirEdition(u)}><i className="bi bi-pencil-square" aria-hidden="true" /></button>
                        <button type="button" className="dash-btn-icone danger" title="Supprimer" aria-label={`Supprimer ${u.email}`} onClick={() => setASupprimer(u)}><i className="bi bi-trash" aria-hidden="true" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {modal === 'creation' && (
        <DashModal title="Nouvel utilisateur" onClose={() => !envoi && setModal(null)} large>
          <form className="dash-form" onSubmit={creer}>
            <div className="dash-form-grid">
              <Champ label="Prénom" name="prenom" value={creation.form.prenom} onChange={creation.set('prenom')} requis maxLength={80} />
              <Champ label="Nom" name="nom" value={creation.form.nom} onChange={creation.set('nom')} requis maxLength={80} />
              <Champ label="E-mail" name="email" value={creation.form.email} onChange={creation.set('email', 'email')} type="email" requis icone="bi-envelope" placeholder="Ex : nom@madipafarm.sn" />
              <Champ label="Téléphone" name="telephone" value={creation.form.telephone} onChange={creation.set('telephone', 'tel')} type="tel" icone="bi-telephone" maxLength={15} />
              <Champ label="Mot de passe" name="password" value={creation.form.password} onChange={creation.set('password')} type="password" requis autoComplete="new-password" placeholder="Au moins 6 caractères" />
              <Champ label="Confirmer le mot de passe" name="confirmation" value={creation.form.confirmation} onChange={creation.set('confirmation')} type="password" requis autoComplete="new-password" />
              <Select label="Rôle" name="role" value={creation.form.role} onChange={creation.set('role')} options={ROLES} requis />
            </div>
            <div className="dash-form-actions">
              <button type="button" className="dash-btn secondaire" onClick={() => setModal(null)} disabled={envoi}>Annuler</button>
              <button type="submit" className="dash-btn" disabled={envoi}>{envoi ? 'Enregistrement…' : 'Créer l’utilisateur'}</button>
            </div>
          </form>
        </DashModal>
      )}

      {modal === 'edition' && (
        <DashModal title={`Modifier ${cible?.email || ''}`} onClose={() => !envoi && setModal(null)} large>
          <form className="dash-form" onSubmit={modifier}>
            <div className="dash-form-grid">
              <Champ label="Prénom" name="prenom" value={edition.form.prenom} onChange={edition.set('prenom')} requis maxLength={80} />
              <Champ label="Nom" name="nom" value={edition.form.nom} onChange={edition.set('nom')} requis maxLength={80} />
              <Champ label="Téléphone" name="telephone" value={edition.form.telephone} onChange={edition.set('telephone', 'tel')} type="tel" icone="bi-telephone" maxLength={15} />
              <Select label="Rôle" name="role" value={edition.form.role} onChange={edition.set('role')} options={ROLES} requis />
              <div className="dash-field span-2">
                <Bascule label="Compte actif" name="actif" checked={edition.form.actif} onChange={edition.set('actif')} />
              </div>
            </div>
            <div className="dash-form-actions">
              <button type="button" className="dash-btn secondaire" onClick={() => setModal(null)} disabled={envoi}>Annuler</button>
              <button type="submit" className="dash-btn" disabled={envoi}>{envoi ? 'Enregistrement…' : 'Enregistrer'}</button>
            </div>
          </form>
        </DashModal>
      )}

      {modal === 'mdp' && (
        <DashModal title={`Mot de passe de ${cible?.email || ''}`} onClose={() => !envoi && setModal(null)}>
          <form className="dash-form" onSubmit={reinitialiser}>
            <div className="dash-form-grid">
              <Champ label="Nouveau mot de passe" name="mdp-password" value={mdp.form.password} onChange={mdp.set('password')} type="password" requis autoComplete="new-password" placeholder="Au moins 6 caractères" />
              <Champ label="Confirmer le mot de passe" name="mdp-confirmation" value={mdp.form.confirmation} onChange={mdp.set('confirmation')} type="password" requis autoComplete="new-password" />
            </div>
            <div className="dash-form-actions">
              <button type="button" className="dash-btn secondaire" onClick={() => setModal(null)} disabled={envoi}>Annuler</button>
              <button type="submit" className="dash-btn" disabled={envoi}>{envoi ? 'Enregistrement…' : 'Réinitialiser'}</button>
            </div>
          </form>
        </DashModal>
      )}

      {aSupprimer && (
        <Confirmation
          titre="Supprimer l’utilisateur"
          message={`Voulez-vous vraiment supprimer le compte de ${aSupprimer.prenom || ''} ${aSupprimer.nom || ''} (${aSupprimer.email}) ? Cette action est irréversible.`}
          onConfirm={supprimer}
          onCancel={() => setASupprimer(null)}
          enCours={envoi}
        />
      )}
    </div>
  )
}
