import { useCallback, useEffect, useMemo, useState } from 'react'
import { get, post, put, del } from '../../services/api'
import { useToast } from '../Toast'
import DashModal, { Confirmation } from './DashModal'
import { Champ, Zone, Select, Bascule, ChampImage } from './DashForm'
import { useFormulaire } from './useFormulaire'
import Pagination, { usePagination } from './Pagination'
import { lireUtilisateur } from '../../services/session'
import { isAdminUser } from '../../utils/roles'

const NUMERIQUES = ['entier', 'entierPositif', 'decimal']
const TYPES_CHAMP = ['texte', 'date', 'email', 'tel', 'chiffres', 'entier', 'entierPositif', 'decimal']

/** Barre d'onglets des pages de l'exploitation. */
export function Onglets({ onglets, actif, onChange }) {
  return (
    <div className="dash-tabs" role="tablist">
      {onglets.map((o) => (
        <button
          key={o.id}
          type="button"
          role="tab"
          aria-selected={actif === o.id}
          className={`dash-tab ${actif === o.id ? 'active' : ''}`}
          onClick={() => onChange(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

function valeursParDefaut(champs) {
  const o = {}
  for (const c of champs) {
    if (c.defaut !== undefined) o[c.nom] = c.defaut
    else if (c.type === 'bascule') o[c.nom] = false
    else o[c.nom] = ''
  }
  return o
}

/**
 * Panneau CRUD générique (liste + filtres + modale de formulaire + confirmation)
 * pour les modules du Responsable d'exploitation.
 */
export default function ModuleCrud({
  titre, endpoint, colonnes, champs = [], versFormulaire, versPayload,
  libelleElement = (item) => item.nom || item.titre || `#${item.id}`,
  intituleBouton = 'Ajouter', titreModale, recherche, filtres = [], actionsLigne,
  params, boutonCreation = true, edition = true, suppression = true,
  large = true, aideFormulaire = '',
}) {
  const { montrer } = useToast()
  const { form, set, setForm, remplir, vider } = useFormulaire(useMemo(() => valeursParDefaut(champs), [champs]))
  const [liste, setListe] = useState([])
  const [chargement, setChargement] = useState(true)
  const [q, setQ] = useState('')
  const [filtresValeurs, setFiltresValeurs] = useState({})
  const [modal, setModal] = useState(null)
  const [editionId, setEditionId] = useState(null)
  const [aSupprimer, setASupprimer] = useState(null)
  const [envoi, setEnvoi] = useState(false)
  const [refs, setRefs] = useState({})
  const admin = isAdminUser(lireUtilisateur())
  const peutSupprimer = suppression && admin

  const charger = useCallback(async () => {
    setChargement(true)
    try {
      const data = await get(endpoint, { params: params || undefined })
      setListe(Array.isArray(data) ? data : [])
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setChargement(false)
    }
  }, [endpoint, montrer, params])

  useEffect(() => { charger() }, [charger])

  useEffect(() => {
    const champRefs = champs.filter((c) => c.type === 'ref' && c.endpoint)
    champRefs.forEach((c) => {
      get(c.endpoint)
        .then((data) => setRefs((r) => ({ ...r, [c.nom]: Array.isArray(data) ? data : [] })))
        .catch(() => {})
    })
  }, [champs])

  const libelleRef = useCallback((c, item) => (c.optionLabel ? c.optionLabel(item) : (item.nom || item.identifiant || `#${item.id}`)), [])

  const visibles = useMemo(() => {
    const texte = q.trim().toLowerCase()
    return liste.filter((item) => {
      if (texte && recherche && !recherche(item).toLowerCase().includes(texte)) return false
      for (const f of filtres) {
        const choisi = filtresValeurs[f.nom]
        if (!choisi) continue
        const valeur = f.valeur ? f.valeur(item) : item[f.nom]
        if (String(valeur) !== String(choisi)) return false
      }
      return true
    })
  }, [liste, q, recherche, filtres, filtresValeurs])
  const { elements, ...pagination } = usePagination(visibles)

  const ouvrirCreation = () => {
    setEditionId(null)
    vider()
    setModal('form')
  }

  const ouvrirEdition = (item) => {
    setEditionId(item.id)
    if (versFormulaire) {
      remplir(versFormulaire(item))
    } else {
      const valeurs = {}
      for (const c of champs) {
        const v = item[c.nom]
        valeurs[c.nom] = c.type === 'bascule' ? !!v : (v === null || v === undefined ? '' : String(v))
      }
      remplir(valeurs)
    }
    setModal('form')
  }

  const construirePayload = () => {
    if (versPayload) return versPayload(form)
    const payload = {}
    for (const c of champs) {
      const v = form[c.nom]
      if (c.type === 'bascule') { payload[c.nom] = !!v; continue }
      if (v === '' || v === undefined || v === null) { payload[c.nom] = null; continue }
      if (c.type === 'ref' || NUMERIQUES.includes(c.type)) payload[c.nom] = Number(v)
      else payload[c.nom] = typeof v === 'string' ? v.trim() : v
    }
    return payload
  }

  const enregistrer = async (e) => {
    e.preventDefault()
    for (const c of champs) {
      if (!c.requis || c.type === 'bascule') continue
      if (form[c.nom] === '' || form[c.nom] === null || form[c.nom] === undefined) {
        montrer(`${c.label} est obligatoire.`, 'erreur')
        return
      }
    }
    setEnvoi(true)
    const payload = construirePayload()
    try {
      if (editionId) {
        await put(`${endpoint}/${editionId}`, payload)
        montrer(`${titreModale || titre} : modification enregistrée.`)
      } else {
        await post(endpoint, payload)
        montrer(`${titreModale || titre} : ajout enregistré.`)
      }
      setModal(null)
      await charger()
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
      await del(`${endpoint}/${aSupprimer.id}`)
      montrer(`${libelleElement(aSupprimer)} supprimé.`)
      setASupprimer(null)
      await charger()
    } catch (err) {
      montrer(err.message, 'erreur')
    } finally {
      setEnvoi(false)
    }
  }

  const rendreChamp = (c) => {
    const type = c.type || 'texte'
    if (type === 'zone') {
      return (
        <Zone
          key={c.nom}
          label={c.label}
          name={c.nom}
          value={form[c.nom]}
          onChange={set(c.nom, 'texte')}
          rows={c.rows || 3}
          requis={c.requis}
          placeholder={c.placeholder}
          span={c.span !== false}
          aide={c.aide}
        />
      )
    }
    if (type === 'bascule') {
      return (
        <div className="dash-field" key={c.nom}>
          <Bascule label={c.label} name={c.nom} checked={form[c.nom]} onChange={set(c.nom)} />
        </div>
      )
    }
    if (type === 'select' || type === 'ref') {
      const options = type === 'ref'
        ? (refs[c.nom] || []).map((item) => ({ value: item.id, label: libelleRef(c, item) }))
        : (c.options || [])
      return (
        <Select
          key={c.nom}
          label={c.label}
          name={c.nom}
          value={form[c.nom]}
          onChange={set(c.nom)}
          options={options}
          requis={c.requis}
          span={c.span}
          placeholder={c.placeholder === undefined ? 'Choisir…' : c.placeholder}
        />
      )
    }
    if (type === 'image') {
      return (
        <ChampImage
          key={c.nom}
          label={c.label}
          name={c.nom}
          value={form[c.nom]}
          onChange={set(c.nom, 'url')}
          requis={c.requis}
          span={c.span}
          aide={c.aide}
        />
      )
    }
    const champType = TYPES_CHAMP.includes(type) ? type : 'texte'
    const normalisation = type === 'chiffres' || type === 'entier' || type === 'entierPositif' || type === 'decimal' || type === 'email' ? type : 'texte'
    return (
      <Champ
        key={c.nom}
        label={c.label}
        name={c.nom}
        value={form[c.nom]}
        onChange={set(c.nom, normalisation)}
        type={champType}
        requis={c.requis}
        placeholder={c.placeholder}
        span={c.span}
        aide={c.aide}
        maxLength={c.maxLength}
        icone={c.icone}
      />
    )
  }

  const afficherActions = edition || peutSupprimer || actionsLigne
  const filtresActifs = recherche || filtres.length > 0

  return (
    <section className="dash-panel">
      <div className="dash-panel-header">
        <h2 className="dash-panel-title">{titre}</h2>
        {boutonCreation && (
          <button type="button" className="dash-btn" onClick={ouvrirCreation}>
            <i className="bi bi-plus-lg" aria-hidden="true" />{intituleBouton}
          </button>
        )}
      </div>

      {filtresActifs && (
        <div className="dash-toolbar">
          {recherche && (
            <div className="dash-input">
              <i className="bi bi-search" aria-hidden="true" />
              <input className="dash-control" placeholder="Rechercher…" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
          )}
          {filtres.map((f) => (
            <select
              key={f.nom}
              className="dash-select"
              aria-label={f.label}
              value={filtresValeurs[f.nom] || ''}
              onChange={(e) => setFiltresValeurs((v) => ({ ...v, [f.nom]: e.target.value }))}
            >
              <option value="">{f.label} : tous</option>
              {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          ))}
        </div>
      )}

      {chargement ? (
        <p className="dash-empty">Chargement…</p>
      ) : visibles.length === 0 ? (
        <p className="dash-empty">Aucune donnée pour le moment.</p>
      ) : (
        <div className="dash-table-wrap">
          <table className="dash-table">
            <thead>
              <tr>
                {colonnes.map((c) => <th key={c.label}>{c.label}</th>)}
                {afficherActions && <th className="text-end">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {elements.map((item) => (
                <tr key={item.id}>
                  {colonnes.map((c) => (
                    <td key={c.label} className={c.classe || ''}>{c.rendu ? c.rendu(item) : (item[c.nom] ?? '—')}</td>
                  ))}
                  {afficherActions && (
                    <td>
                      <div className="dash-actions">
                        {actionsLigne && actionsLigne(item, { recharger: charger })}
                        {edition && (
                          <button type="button" className="dash-btn-icone" title="Modifier" aria-label={`Modifier ${libelleElement(item)}`} onClick={() => ouvrirEdition(item)}>
                            <i className="bi bi-pencil-square" aria-hidden="true" />
                          </button>
                        )}
                        {peutSupprimer && (
                          <button type="button" className="dash-btn-icone danger" title="Supprimer (administrateur)" aria-label={`Supprimer ${libelleElement(item)}`} onClick={() => setASupprimer(item)}>
                            <i className="bi bi-trash" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination {...pagination} />

      {modal === 'form' && (
        <DashModal title={editionId ? `Modifier — ${titreModale || titre}` : `Ajouter — ${titreModale || titre}`} onClose={() => !envoi && setModal(null)} large={large}>
          <form className="dash-form" onSubmit={enregistrer}>
            {aideFormulaire && <p className="dash-aide">{aideFormulaire}</p>}
            <div className="dash-form-grid">
              {champs.map(rendreChamp)}
            </div>
            <div className="dash-form-actions">
              <button type="button" className="dash-btn secondaire" onClick={() => setModal(null)} disabled={envoi}>Annuler</button>
              <button type="submit" className="dash-btn" disabled={envoi}>
                {envoi ? 'Enregistrement…' : (editionId ? 'Enregistrer' : 'Ajouter')}
              </button>
            </div>
          </form>
        </DashModal>
      )}

      {aSupprimer && (
        <Confirmation
          titre="Supprimer définitivement"
          message={`Voulez-vous vraiment supprimer « ${libelleElement(aSupprimer)} » ? Cette action est irréversible.`}
          onConfirm={supprimer}
          onCancel={() => setASupprimer(null)}
          enCours={envoi}
        />
      )}
    </section>
  )
}
