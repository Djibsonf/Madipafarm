export const ROLES = {
  ADMIN: 'ADMINISTRATEUR',
  RESPONSABLE: 'RESPONSABLE',
  CLIENT: 'CLIENT',
}

export const hasRole = (user, role) => user?.role === role

export const isAdminUser = (user) => hasRole(user, ROLES.ADMIN)

export const isResponsableUser = (user) => hasRole(user, ROLES.RESPONSABLE)

export const isClientUser = (user) => hasRole(user, ROLES.CLIENT)

export const isStaffUser = (user) => isAdminUser(user) || isResponsableUser(user)

/** Destination par défaut selon le rôle après connexion. */
export function homePathFor(user) {
  if (isAdminUser(user)) return '/admin'
  if (isResponsableUser(user)) return '/responsable'
  if (isClientUser(user)) return '/compte'
  return '/'
}

export function roleLabel(user) {
  if (isAdminUser(user)) return 'Administrateur'
  if (isResponsableUser(user)) return 'Responsable'
  if (isClientUser(user)) return 'Client'
  return ''
}
