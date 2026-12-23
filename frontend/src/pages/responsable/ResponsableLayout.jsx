import DashboardLayout from '../../components/DashboardLayout'
import { homePathFor, isAdminUser, isResponsableUser } from '../../utils/roles'

const NAV_SECTIONS = [
  {
    title: 'PRINCIPAL',
    items: [
      { to: '/responsable', label: 'Tableau de bord', icon: 'bi-grid-1x2-fill', end: true },
      { to: '/responsable/alertes', label: 'Alertes', icon: 'bi-bell-fill' },
    ],
  },
  {
    title: 'ÉLEVAGE',
    items: [
      { to: '/responsable/animaux', label: 'Animaux', icon: 'bi-github' },
      { to: '/responsable/sante', label: 'Santé', icon: 'bi-bandaid-fill' },
      { to: '/responsable/reproduction', label: 'Reproduction', icon: 'bi-arrow-repeat' },
      { to: '/responsable/alimentation', label: 'Alimentation', icon: 'bi-basket-fill' },
      { to: '/responsable/productions', label: 'Productions', icon: 'bi-graph-up-arrow' },
    ],
  },
  {
    title: 'AGRICULTURE',
    items: [
      { to: '/responsable/agriculture', label: 'Parcelles & cultures', icon: 'bi-tree-fill' },
      { to: '/responsable/pisciculture', label: 'Pisciculture', icon: 'bi-water' },
    ],
  },
  {
    title: 'GESTION',
    items: [
      { to: '/responsable/taches', label: 'Tâches', icon: 'bi-list-check' },
      { to: '/responsable/stocks', label: 'Stocks', icon: 'bi-box-seam-fill' },
      { to: '/responsable/employes', label: 'Employés', icon: 'bi-people-fill' },
      { to: '/responsable/depenses', label: 'Dépenses', icon: 'bi-cash-coin' },
      { to: '/responsable/fournisseurs', label: 'Fournisseurs', icon: 'bi-truck' },
    ],
  },
  {
    title: 'SUIVI',
    items: [
      { to: '/responsable/rapports', label: 'Rapports', icon: 'bi-file-earmark-bar-graph-fill' },
      { to: '/responsable/historique', label: 'Historique', icon: 'bi-clock-history' },
    ],
  },
]

const PAGE_TITLES = {
  '/responsable': 'Tableau de bord',
  '/responsable/alertes': 'Alertes',
  '/responsable/animaux': 'Animaux',
  '/responsable/sante': 'Suivi sanitaire',
  '/responsable/reproduction': 'Reproduction',
  '/responsable/alimentation': 'Alimentation',
  '/responsable/productions': 'Productions',
  '/responsable/agriculture': 'Parcelles & cultures',
  '/responsable/pisciculture': 'Pisciculture',
  '/responsable/taches': 'Tâches et interventions',
  '/responsable/stocks': 'Stocks',
  '/responsable/employes': 'Employés',
  '/responsable/depenses': 'Dépenses',
  '/responsable/fournisseurs': 'Fournisseurs',
  '/responsable/rapports': 'Rapports et statistiques',
  '/responsable/historique': 'Historique des opérations',
  '/responsable/profil': 'Mon profil',
  '/responsable/changer-mot-de-passe': 'Changer mot de passe',
}

const MENU_LINKS = [
  { to: '/responsable/profil', label: 'Mon profil', icon: 'bi-person-gear' },
  { to: '/responsable/changer-mot-de-passe', label: 'Changer mot de passe', icon: 'bi-key' },
]

function allow(user) {
  return isResponsableUser(user) || isAdminUser(user)
}

function fallbackPath(user) {
  return isAdminUser(user) ? '/admin' : homePathFor(user)
}

export default function ResponsableLayout() {
  return (
    <DashboardLayout
      sections={NAV_SECTIONS}
      titles={PAGE_TITLES}
      allow={allow}
      fallbackPath={fallbackPath}
      menuLinks={MENU_LINKS}
      roleLabel="Responsable"
      footerLink={{ to: '/', label: 'Retour au site', icon: 'bi-globe' }}
      fallbackTitle="Espace responsable"
    />
  )
}
