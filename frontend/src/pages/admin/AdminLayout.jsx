import DashboardLayout from '../../components/DashboardLayout'
import { homePathFor, isAdminUser } from '../../utils/roles'

const NAV_SECTIONS = [
  {
    title: 'PRINCIPAL',
    items: [
      { to: '/admin', label: 'Tableau de bord', icon: 'bi-grid-1x2-fill', end: true },
      { to: '/admin/commandes', label: 'Commandes', icon: 'bi-bag-check-fill' },
      { to: '/admin/inscriptions', label: 'Inscriptions', icon: 'bi-mortarboard-fill' },
      { to: '/admin/messages', label: 'Messages', icon: 'bi-envelope-fill' },
    ],
  },
  {
    title: 'SITE VITRINE',
    items: [
      { to: '/admin/pages', label: 'Pages', icon: 'bi-file-earmark-text-fill' },
      { to: '/admin/activites', label: 'Activités', icon: 'bi-tree-fill' },
      { to: '/admin/produits', label: 'Produits', icon: 'bi-box-seam-fill' },
      { to: '/admin/formations', label: 'Formations', icon: 'bi-journal-bookmark-fill' },
      { to: '/admin/actualites', label: 'Actualités', icon: 'bi-newspaper' },
      { to: '/admin/galerie', label: 'Galerie', icon: 'bi-images' },
      { to: '/admin/temoignages', label: 'Témoignages', icon: 'bi-chat-quote-fill' },
    ],
  },
  {
    title: 'GESTION',
    items: [
      { to: '/admin/clients', label: 'Clients', icon: 'bi-people-fill' },
      { to: '/admin/utilisateurs', label: 'Utilisateurs', icon: 'bi-person-gear' },
      { to: '/admin/notifications', label: 'Notifications', icon: 'bi-bell-fill', badge: 'unread' },
      { to: '/admin/parametres', label: 'Paramètres', icon: 'bi-gear-fill' },
      { to: '/admin/journal', label: 'Journal', icon: 'bi-clock-history' },
    ],
  },
]

const PAGE_TITLES = {
  '/admin': 'Tableau de bord',
  '/admin/commandes': 'Commandes',
  '/admin/inscriptions': 'Inscriptions',
  '/admin/messages': 'Messages',
  '/admin/pages': 'Pages',
  '/admin/activites': 'Activités',
  '/admin/produits': 'Produits',
  '/admin/formations': 'Formations',
  '/admin/actualites': 'Actualités',
  '/admin/galerie': 'Galerie',
  '/admin/temoignages': 'Témoignages',
  '/admin/clients': 'Clients',
  '/admin/utilisateurs': 'Utilisateurs',
  '/admin/notifications': 'Notifications',
  '/admin/parametres': 'Paramètres',
  '/admin/journal': 'Journal',
  '/admin/profil': 'Mon profil',
  '/admin/changer-mot-de-passe': 'Changer mot de passe',
}

const MENU_LINKS = [
  { to: '/admin/profil', label: 'Mon profil', icon: 'bi-person-gear' },
  { to: '/admin/changer-mot-de-passe', label: 'Changer mot de passe', icon: 'bi-key' },
]

export default function AdminLayout() {
  return (
    <DashboardLayout
      sections={NAV_SECTIONS}
      titles={PAGE_TITLES}
      allow={isAdminUser}
      fallbackPath={homePathFor}
      menuLinks={MENU_LINKS}
      roleLabel="Administrateur"
      unreadEndpoint="/notifications/compte"
      footerLink={{ to: '/', label: 'Retour au site', icon: 'bi-globe' }}
      fallbackTitle="Administration"
    />
  )
}
