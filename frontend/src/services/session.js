import { get } from './api'

const KEY = 'madipafarm_user'

export function lireUtilisateur() {
  try {
    return JSON.parse(sessionStorage.getItem(KEY)) || null
  } catch {
    return null
  }
}

export function enregistrerUtilisateur(utilisateur) {
  sessionStorage.setItem(KEY, JSON.stringify({
    id: utilisateur.id || null,
    nom: utilisateur.nom || '',
    prenom: utilisateur.prenom || '',
    email: utilisateur.email || '',
    telephone: utilisateur.telephone || '',
    role: utilisateur.role || 'CLIENT',
  }))
}

export function effacerSession() {
  sessionStorage.removeItem(KEY)
}

export function synchroniserSession() {
  return get('/auth/me')
    .then((data) => {
      if (data?.authentifie) {
        enregistrerUtilisateur(data)
        return data
      }
      effacerSession()
      return null
    })
    .catch(() => null)
}
