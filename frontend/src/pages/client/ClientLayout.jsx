import DashboardLayout from '../../components/DashboardLayout'
import { homePathFor, isClientUser } from '../../utils/roles'

const NAV_SECTIONS = [
  {
    title: 'PRINCIPAL',
    items: [
      { to: '/compte', label: 'Tableau de bord', icon: 'bi-grid-1x2-fill', end: true },
      { to: '/compte/commandes', label: 'Mes commandes', icon: 'bi-bag-check-fill' },
      { to: '/compte/reservations', label: 'Mes réservations', icon: 'bi-calendar-check-fill' },
    ],
  },
  {
    title: 'COMPTE',
    items: [
      { to: '/compte/notifications', label: 'Notifications', icon: 'bi-bell-fill' },
      { to: '/compte/profil', label: 'Mon profil', icon: 'bi-person-gear' },
    ],
  },
]

const PAGE_TITLES = {
  '/compte': 'Tableau de bord',
  '/compte/commandes': 'Mes commandes',
  '/compte/reservations': 'Mes réservations',
  '/compte/notifications': 'Notifications',
  '/compte/profil': 'Mon profil',
  '/compte/changer-mot-de-passe': 'Changer mot de passe',
}

const MENU_LINKS = [
  { to: '/compte/profil', label: 'Mon profil', icon: 'bi-person-gear' },
  { to: '/compte/changer-mot-de-passe', label: 'Changer mot de passe', icon: 'bi-key' },
]

export default function ClientLayout() {
  return (
    <DashboardLayout
      sections={NAV_SECTIONS}
      titles={PAGE_TITLES}
      allow={isClientUser}
      fallbackPath={homePathFor}
      menuLinks={MENU_LINKS}
      roleLabel="Client"
      footerLink={{ to: '/', label: 'Retour au site', icon: 'bi-globe' }}
      fallbackTitle="Mon espace"
    />
  )
}
