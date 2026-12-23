import { createContext, useCallback, useContext, useRef, useState } from 'react'
import '../styles/toast.css'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)

  const fermer = useCallback((id) => {
    setToasts((liste) => liste.filter((t) => t.id !== id))
  }, [])

  const montrer = useCallback((texte, type = 'succes') => {
    if (!texte) return
    const id = ++idRef.current
    setToasts((liste) => [...liste.filter((t) => !(t.texte === texte && t.type === type)), { id, texte, type }])
    setTimeout(() => setToasts((liste) => liste.filter((t) => t.id !== id)), 4000)
  }, [])

  return (
    <ToastContext.Provider value={{ montrer }}>
      {children}
      <div className="mf-toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`mf-toast ${t.type}`} role="status">
            <i className={`bi ${t.type === 'erreur' ? 'bi-exclamation-circle' : t.type === 'info' ? 'bi-info-circle' : 'bi-check-circle'}`} aria-hidden="true" />
            <span>{t.texte}</span>
            <button className="mf-toast-close" type="button" aria-label="Fermer le message" onClick={() => fermer(t.id)}>
              <i className="bi bi-x-lg" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext) || { montrer: () => {} }
