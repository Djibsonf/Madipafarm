import { useRef, useState } from 'react'
import { estNumerique } from '../../utils/input'
import { api, mediaUrl } from '../../services/api'
import { useToast } from '../Toast'

const FORMATS_IMAGE = '.jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif'
const EXTENSIONS_IMAGE = /\.(jpe?g|png|webp|gif)$/i
const TAILLE_MAX = 10 * 1024 * 1024

const MODE_CLAVIER = {
  tel: 'numeric',
  chiffres: 'numeric',
  entier: 'numeric',
  entierPositif: 'numeric',
  decimal: 'decimal',
}

/** Champ texte avec normalisation. */
export function Champ({
  label, name, value, onChange, type = 'texte', requis = false, placeholder = '',
  span = false, aide = '', icone = '', maxLength, min, max, autoComplete, disabled = false,
}) {
  const inputType = type === 'password' ? 'password' : type === 'date' ? 'date' : 'text'
  return (
    <div className={`dash-field ${span ? 'span-2' : ''}`}>
      <label className="dash-label" htmlFor={name}>{label}{requis ? ' *' : ''}</label>
      <div className="dash-input">
        {icone && <i className={`bi ${icone}`} aria-hidden="true" />}
        <input
          id={name}
          name={name}
          className="dash-control"
          type={inputType}
          inputMode={MODE_CLAVIER[type]}
          placeholder={placeholder}
          value={value ?? ''}
          onChange={onChange}
          required={requis}
          maxLength={maxLength}
          min={min}
          max={max}
          autoComplete={autoComplete}
          disabled={disabled}
        />
      </div>
      {aide && <small className="dash-aide">{aide}</small>}
    </div>
  )
}

/** Zone de texte multiligne. */
export function Zone({ label, name, value, onChange, rows = 3, requis = false, placeholder = '', span = true, aide = '' }) {
  return (
    <div className={`dash-field ${span ? 'span-2' : ''}`}>
      <label className="dash-label" htmlFor={name}>{label}{requis ? ' *' : ''}</label>
      <textarea
        id={name}
        name={name}
        className="dash-control dash-textarea"
        rows={rows}
        placeholder={placeholder}
        value={value ?? ''}
        onChange={onChange}
        required={requis}
      />
      {aide && <small className="dash-aide">{aide}</small>}
    </div>
  )
}

/** Liste déroulante. */
export function Select({ label, name, value, onChange, options = [], requis = false, span = false, placeholder = 'Choisir…' }) {
  return (
    <div className={`dash-field ${span ? 'span-2' : ''}`}>
      <label className="dash-label" htmlFor={name}>{label}{requis ? ' *' : ''}</label>
      <select id={name} name={name} className="dash-control dash-select" value={value ?? ''} onChange={onChange} required={requis}>
        {placeholder !== null && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={String(o.value)} value={String(o.value)}>{o.label}</option>
        ))}
      </select>
    </div>
  )
}

/** Case à cocher. */
export function Bascule({ label, name, checked, onChange }) {
  return (
    <label className="dash-check" htmlFor={name}>
      <input id={name} name={name} type="checkbox" checked={!!checked} onChange={onChange} />
      <span>{label}</span>
    </label>
  )
}

/** Téléverse un fichier image et renvoie son URL. */
function useTeleversement() {
  const { montrer } = useToast()
  const [envoi, setEnvoi] = useState(false)

  const televerser = async (fichiers) => {
    const urls = []
    const liste = Array.from(fichiers || [])
    if (liste.length === 0) return urls
    for (const fichier of liste) {
      if (!EXTENSIONS_IMAGE.test(fichier.name)) {
        montrer('Formats acceptés : JPG, PNG, WEBP, GIF.', 'erreur')
        continue
      }
      if (fichier.size > TAILLE_MAX) {
        montrer('L’image dépasse la taille maximale autorisée (10 Mo).', 'erreur')
        continue
      }
      setEnvoi(true)
      try {
        const fd = new FormData()
        fd.append('file', fichier)
        const res = await api.post('/medias/image', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        if (res?.url) urls.push(res.url)
      } catch (err) {
        montrer(err.message, 'erreur')
      } finally {
        setEnvoi(false)
      }
    }
    return urls
  }

  return { envoi, televerser }
}

/** Sélection d'une image depuis le poste de l'utilisateur ou par URL. */
export function ChampImage({ label, name, value, onChange, requis = false, span = false, aide = '' }) {
  const { envoi, televerser } = useTeleversement()
  const inputRef = useRef(null)

  const choisir = async (e) => {
    const fichiers = Array.from(e.target.files || [])
    e.target.value = ''
    const [url] = await televerser(fichiers)
    if (url) onChange({ target: { value: url } })
  }

  return (
    <div className={`dash-field ${span ? 'span-2' : ''}`}>
      <label className="dash-label" htmlFor={name}>{label}{requis ? ' *' : ''}</label>
      <div className="dash-input">
        <i className="bi bi-link-45deg" aria-hidden="true" />
        <input
          id={name}
          name={name}
          className="dash-control"
          placeholder="/uploads/mon-image.webp"
          value={value ?? ''}
          onChange={onChange}
        />
      </div>
      <div className="dash-upload">
        <input
          ref={inputRef}
          type="file"
          accept={FORMATS_IMAGE}
          onChange={choisir}
          disabled={envoi}
          hidden
        />
        <button type="button" className="dash-btn secondaire petit" onClick={() => inputRef.current?.click()} disabled={envoi}>
          <i className="bi bi-upload" aria-hidden="true" />{envoi ? 'Téléversement…' : 'Choisir une image'}
        </button>
        {value && (
          <div className="dash-upload-apercu">
            <img src={mediaUrl(value)} alt="" />
            <button type="button" className="dash-btn-icone danger" title="Retirer l’image" aria-label="Retirer l’image" onClick={() => onChange({ target: { value: '' } })}>
              <i className="bi bi-x-lg" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
      <small className="dash-aide">{aide || 'Formats acceptés : JPG, PNG, WEBP, GIF (10 Mo max).'}</small>
    </div>
  )
}

/** Sélection de plusieurs images depuis le poste de l'utilisateur ou par URL. */
export function ChampImages({ label, name, values = [], onChange, aide = '' }) {
  const { envoi, televerser } = useTeleversement()
  const inputRef = useRef(null)
  const [urlSaisie, setUrlSaisie] = useState('')

  const choisir = async (e) => {
    const fichiers = Array.from(e.target.files || [])
    e.target.value = ''
    const urls = await televerser(fichiers)
    const nouvelles = urls.filter((u) => !values.includes(u))
    if (nouvelles.length > 0) onChange([...values, ...nouvelles])
  }

  const ajouterUrl = () => {
    const url = urlSaisie.trim()
    if (!url) return
    if (!values.includes(url)) onChange([...values, url])
    setUrlSaisie('')
  }

  return (
    <div className="dash-field span-2">
      <label className="dash-label" htmlFor={name}>{label}</label>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <input
          ref={inputRef}
          type="file"
          accept={FORMATS_IMAGE}
          multiple
          onChange={choisir}
          disabled={envoi}
          hidden
        />
        <button type="button" className="dash-btn secondaire petit" onClick={() => inputRef.current?.click()} disabled={envoi}>
          <i className="bi bi-upload" aria-hidden="true" />{envoi ? 'Téléversement…' : 'Choisir des images'}
        </button>
        <div className="dash-input" style={{ flex: '1 1 220px' }}>
          <i className="bi bi-link-45deg" aria-hidden="true" />
          <input
            id={name}
            className="dash-control"
            placeholder="/uploads/mon-image.webp"
            value={urlSaisie}
            onChange={(e) => setUrlSaisie(e.target.value.replace(/\s+/g, ''))}
          />
        </div>
        <button type="button" className="dash-btn secondaire petit" onClick={ajouterUrl}><i className="bi bi-plus-lg" aria-hidden="true" />Ajouter l’URL</button>
      </div>
      {values.length > 0 && (
        <div className="dash-image-preview">
          {values.map((url) => (
            <div key={url} style={{ position: 'relative' }}>
              <img src={mediaUrl(url)} alt="" />
              <button type="button" className="dash-btn-icone danger" style={{ position: 'absolute', top: 4, right: 4, width: 26, height: 26 }} aria-label="Retirer l’image" onClick={() => onChange(values.filter((i) => i !== url))}>
                <i className="bi bi-x-lg" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
      <small className="dash-aide">{aide || 'Formats acceptés : JPG, PNG, WEBP, GIF (10 Mo max).'}</small>
    </div>
  )
}

export { estNumerique }
