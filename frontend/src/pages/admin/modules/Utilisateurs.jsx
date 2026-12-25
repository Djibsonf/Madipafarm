import { useCallback, useEffect, useMemo, useState } from 'react'
import { get, post, put, patch } from '../../../services/api'
import { useToast } from '../../../components/Toast'
import DashModal, { Confirmation } from '../../../components/dash/DashModal'
import { Champ, Select } from '../../../components/dash/DashForm'
import { useFormulaire } from '../../../components/dash/useFormulaire'
import { ROLES, ROLES_CREATION, libelle, fmtDateHeure, valeurOuTiret } from '../../../components/dash/libelles'
import Pagination, { usePagination } from '../../../components/dash/Pagination'

const VIDE_CREATION = { nom: '', prenom: '', email: '', telephone: '', password: '', confirmation: '', role: 'RESPONSABLE' }
const VIDE_EDITION = { nom: '', prenom: '', telephone: '', role: 'RESPONSABLE' }

export default function Utilisateurs() {
  const { montrer } = useToast()
  const creation = useFormulaire(VIDE_CREATION)
  const edition = useFormulaire(VIDE_EDITION)
  const [liste, setListe] = useState([])
  const [chargement, setChargement] = useState(true)
  const [modal, setModal] = useState(null)
  const [cible, setCible] = useState(null)
  const [aArchiver, setAArchiver] = useState(null)
  const [aReinitialiser, setAReinitialiser] = useState(null)
  const [recherche, setRecherche] = useState('')
  const [filtreRole, setFiltreRole] = useState('')
  const [filtreEtat, setFiltreEtat] = useState('')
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
    edition.remplir({ nom: u.nom || '', prenom: u.prenom || '', telephone: u.telephone || '', role: u.role || 'RESPONSABLE' })
    setModal('edition')
  }

  const creer = async (e) => {
    e.preventDefault()
    const f = creation.form
    if (!f.nom.trim() || !f.prenom.trim()) { montrer('Le nom et le prénom sont obligatoires.', 'erreur'); return }
    if (!f.email.includes('@')) { montrer('L’adresse e-mail est invalide.', 'erreur'); return }
    if (f.password || f.confirmation) {
      if (f.password.length < 6) { montrer('Le mot de passe doit contenir au moins 6 caractères.', 'erreur'); return }
      if (f.password !== f.confirmation) { montrer('Les deux mots de passe ne correspondent pas.', 'erreur'); return }
    }
    setEnvoi(true)
    try {
      await post('/utilisateurs', {
        nom: f.nom.trim(), prenom: f.prenom.trim(), email: f.email.trim(), telephone: f.telephone,
        password: f.password, role: f.role,
      })
      montrer(f.password ? 'Utilisateur créé.' : 'Utilisateur créé avec le mot de passe par défaut Passer@123.')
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
        nom: f.nom.trim(), prenom: f.prenom.trim(), telephone: f.telephone, role: f.role,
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

  const archiver = async () => {
    if (!aArchiver) return
    const actif = !aArchiver.actif
    setEnvoi(true)
    try {
      await patch(`/utilisateurs/${aArchiver.id}/actif`, null, { params: { actif } })
      montrer(actif ? 'Compte désarchivé.' : 'Compte archivé.')
      setAArchiver(null)
      await charger()
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setEnvoi(false)
    }
  }

  const visibles = useMemo(() => {
    const texte = recherche.trim().toLowerCase()
    return liste.filter((u) => {
      if (u.role === 'CLIENT') return false
      const mots = `${u.prenom || ''} ${u.nom || ''} ${u.email || ''} ${u.telephone || ''}`.toLowerCase()
      if (texte && !mots.includes(texte)) return false
      if (filtreRole && u.role !== filtreRole) return false
      if (filtreEtat === 'actif' && !u.actif) return false
      if (filtreEtat === 'archive' && u.actif) return false
      return true
    })
  }, [liste, recherche, filtreRole, filtreEtat])
  const { elements, ...pagination } = usePagination(visibles)

  const reinitialiser = async () => {
    if (!aReinitialiser) return
    setEnvoi(true)
    try {
      const rep = await post(`/utilisateurs/${aReinitialiser.id}/mot-de-passe-oublie`, {})
      montrer(rep?.message || 'Mot de passe réinitialisé. Un e-mail a été envoyé à l’utilisateur.')
      setAReinitialiser(null)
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
        <div className="dash-toolbar">
          <div className="dash-input">
            <i className="bi bi-search" aria-hidden="true" />
            <input className="dash-control" placeholder="Rechercher un utilisateur…" value={recherche} onChange={(e) => setRecherche(e.target.value)} aria-label="Rechercher un utilisateur" />
          </div>
          <select className="dash-select" value={filtreRole} onChange={(e) => setFiltreRole(e.target.value)} aria-label="Filtrer par rôle">
            <option value="">Tous les rôles</option>
            {ROLES_CREATION.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
          <select className="dash-select" value={filtreEtat} onChange={(e) => setFiltreEtat(e.target.value)} aria-label="Filtrer par état">
            <option value="">Tous les états</option>
            <option value="actif">Actif</option>
            <option value="archive">Archivé</option>
          </select>
        </div>
        {chargement ? <p className="dash-empty">Chargement…</p> : visibles.length === 0 ? <p className="dash-empty">Aucun utilisateur.</p> : (
          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead><tr><th>Nom</th><th>E-mail</th><th>Téléphone</th><th>Rôle</th><th>État</th><th>Dernière connexion</th><th className="text-end">Actions</th></tr></thead>
              <tbody>
                {elements.map((u) => (
                  <tr key={u.id}>
                    <td className="fw">{[u.prenom, u.nom].filter(Boolean).join(' ')}</td>
                    <td>{u.email}</td>
                    <td>{valeurOuTiret(u.telephone)}</td>
                    <td><span className="dash-badge">{libelle(ROLES, u.role)}</span></td>
                    <td><span className={`dash-badge ${u.actif ? '' : 'tone-red'}`}>{u.actif ? 'Actif' : 'Archivé'}</span></td>
                    <td className="muted">{u.derniereConnexion ? fmtDateHeure(u.derniereConnexion) : '—'}</td>
                    <td>
                      <div className="dash-actions">
                        <button type="button" className="dash-btn-icone" title="Modifier" aria-label={`Modifier ${u.email}`} onClick={() => ouvrirEdition(u)}><i className="bi bi-pencil-square" aria-hidden="true" /></button>
                        <button
                          type="button"
                          className="dash-btn-icone"
                          title="Mot de passe oublié"
                          aria-label={`Mot de passe oublié pour ${u.email}`}
                          onClick={() => setAReinitialiser(u)}
                        >
                          <i className="bi bi-key" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className={`dash-btn-icone ${u.actif ? 'danger' : ''}`}
                          title={u.actif ? 'Archiver' : 'Désarchiver'}
                          aria-label={`${u.actif ? 'Archiver' : 'Désarchiver'} ${u.email}`}
                          onClick={() => setAArchiver(u)}
                        >
                          <i className={`bi ${u.actif ? 'bi-archive' : 'bi-arrow-counterclockwise'}`} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination {...pagination} />
      </section>

      {modal === 'creation' && (
        <DashModal title="Nouvel utilisateur" onClose={() => !envoi && setModal(null)} large>
          <form className="dash-form" onSubmit={creer}>
            <div className="dash-form-grid">
              <Champ label="Prénom" name="prenom" value={creation.form.prenom} onChange={creation.set('prenom')} requis maxLength={80} />
              <Champ label="Nom" name="nom" value={creation.form.nom} onChange={creation.set('nom')} requis maxLength={80} />
              <Champ label="E-mail" name="email" value={creation.form.email} onChange={creation.set('email', 'email')} type="email" requis icone="bi-envelope" placeholder="Ex : nom@madipafarm.sn" />
              <Champ label="Téléphone" name="telephone" value={creation.form.telephone} onChange={creation.set('telephone', 'tel')} type="tel" icone="bi-telephone" maxLength={15} />
              <Champ label="Mot de passe (optionnel)" name="password" value={creation.form.password} onChange={creation.set('password')} type="password" autoComplete="new-password" aide="Si vide : Passer@123" />
              <Champ label="Confirmer le mot de passe" name="confirmation" value={creation.form.confirmation} onChange={creation.set('confirmation')} type="password" autoComplete="new-password" />
              <Select label="Rôle" name="role" value={creation.form.role} onChange={creation.set('role')} options={ROLES_CREATION} requis span />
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
              <Select
                label="Rôle"
                name="role"
                value={edition.form.role}
                onChange={edition.set('role')}
                options={ROLES_CREATION}
                requis
              />
            </div>
            <div className="dash-form-actions">
              <button type="button" className="dash-btn secondaire" onClick={() => setModal(null)} disabled={envoi}>Annuler</button>
              <button type="submit" className="dash-btn" disabled={envoi}>{envoi ? 'Enregistrement…' : 'Enregistrer'}</button>
            </div>
          </form>
        </DashModal>
      )}

      {aReinitialiser && (
        <Confirmation
          titre="Mot de passe oublié"
          message={`Réinitialiser le mot de passe de ${aReinitialiser.prenom || ''} ${aReinitialiser.nom || ''} (${aReinitialiser.email}) ? Un mot de passe temporaire (Passer@123) sera envoyé par e-mail à l’utilisateur.`}
          libelle="Réinitialiser"
          onConfirm={reinitialiser}
          onCancel={() => setAReinitialiser(null)}
          enCours={envoi}
        />
      )}

      {aArchiver && (
        <Confirmation
          titre={aArchiver.actif ? 'Archiver le compte' : 'Désarchiver le compte'}
          message={aArchiver.actif
            ? `Archiver ${aArchiver.prenom || ''} ${aArchiver.nom || ''} (${aArchiver.email}) ? Le compte ne pourra plus se connecter et devra contacter l’administrateur.`
            : `Réactiver le compte de ${aArchiver.prenom || ''} ${aArchiver.nom || ''} (${aArchiver.email}) ?`}
          libelle={aArchiver.actif ? 'Archiver' : 'Désarchiver'}
          danger={aArchiver.actif}
          onConfirm={archiver}
          onCancel={() => setAArchiver(null)}
          enCours={envoi}
        />
      )}
    </div>
  )
}
