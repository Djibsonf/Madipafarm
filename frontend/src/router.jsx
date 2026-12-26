import { createBrowserRouter } from 'react-router-dom'
import Home from './pages/Home'
import About from './pages/About'
import Activities from './pages/Activities'
import Products from './pages/Products'
import Commande from './pages/Commande'
import Formations from './pages/Formations'
import Reservation from './pages/Reservation'
import Contact from './pages/Contact'
import Galerie from './pages/Galerie'
import Actualites from './pages/Actualites'
import Connexion from './pages/auth/Connexion'
import Inscription from './pages/auth/Inscription'
import MotDePasseOublie from './pages/auth/MotDePasseOublie'
import ChangerMotDePasse from './pages/dashboard/ChangerMotDePasse'
import AdminLayout from './pages/admin/AdminLayout'
import AdminDashboard from './pages/admin/AdminDashboard'
import ResponsableLayout from './pages/responsable/ResponsableLayout'
import ResponsableDashboard from './pages/responsable/ResponsableDashboard'
import RAnimaux from './pages/responsable/modules/Animaux'
import RSante from './pages/responsable/modules/Sante'
import RReproduction from './pages/responsable/modules/Reproduction'
import RAlimentation from './pages/responsable/modules/Alimentation'
import RProductions from './pages/responsable/modules/Productions'
import RAgriculture from './pages/responsable/modules/Agriculture'
import RPisciculture from './pages/responsable/modules/Pisciculture'
import RTaches from './pages/responsable/modules/Taches'
import RStocks from './pages/responsable/modules/Stocks'
import REmployes from './pages/responsable/modules/Employes'
import RDepenses from './pages/responsable/modules/Depenses'
import RFournisseurs from './pages/responsable/modules/Fournisseurs'
import RRapports from './pages/responsable/modules/Rapports'
import RAlertes from './pages/responsable/modules/Alertes'
import RHistorique from './pages/responsable/modules/Historique'
import ClientLayout from './pages/client/ClientLayout'
import ClientDashboard from './pages/client/ClientDashboard'
import ClientCommandes from './pages/client/ClientCommandes'
import ClientFormations from './pages/client/ClientFormations'
import ClientNotifications from './pages/client/ClientNotifications'
import Placeholder from './pages/dashboard/Placeholder'
import Profil from './pages/dashboard/Profil'
import Commandes from './pages/admin/modules/Commandes'
import Inscriptions from './pages/admin/modules/Inscriptions'
import Messages from './pages/admin/modules/Messages'
import Pages from './pages/admin/modules/Pages'
import Activites from './pages/admin/modules/Activites'
import Produits from './pages/admin/modules/Produits'
import FormationsAdmin from './pages/admin/modules/Formations'
import ActualitesAdmin from './pages/admin/modules/Actualites'
import GalerieAdmin from './pages/admin/modules/Galerie'
import Temoignages from './pages/admin/modules/Temoignages'
import Clients from './pages/admin/modules/Clients'
import Utilisateurs from './pages/admin/modules/Utilisateurs'
import Notifications from './pages/admin/modules/Notifications'
import Parametres from './pages/admin/modules/Parametres'
import Journal from './pages/admin/modules/Journal'
import NotFound from './pages/NotFound'
import Suivi from './pages/Suivi'

const section = (titre, description) => ({ element: <Placeholder title={titre} description={description} /> })

const MODULES_ADMIN = {
  commandes: Commandes,
  inscriptions: Inscriptions,
  messages: Messages,
  pages: Pages,
  activites: Activites,
  produits: Produits,
  formations: FormationsAdmin,
  actualites: ActualitesAdmin,
  galerie: GalerieAdmin,
  temoignages: Temoignages,
  clients: Clients,
  utilisateurs: Utilisateurs,
  notifications: Notifications,
  parametres: Parametres,
  journal: Journal,
}

export default createBrowserRouter([
  { path: '/', Component: Home },
  { path: '/apropos', Component: About },
  { path: '/nos-activites', Component: Activities },
  { path: '/nos-produits', Component: Products },
  { path: '/commande', Component: Commande },
  { path: '/formations', Component: Formations },
  { path: '/reservation/:id', Component: Reservation },
  { path: '/contact', Component: Contact },
  { path: '/galerie', Component: Galerie },
  { path: '/actualites', Component: Actualites },
  { path: '/connexion', Component: Connexion },
  { path: '/inscription', Component: Inscription },
  { path: '/mot-de-passe-oublie', Component: MotDePasseOublie },
  {
    path: '/admin',
    Component: AdminLayout,
    children: [
      { index: true, Component: AdminDashboard },
      ...Object.entries(MODULES_ADMIN).map(([path, Component]) => ({ path, Component })),
      { path: 'profil', Component: Profil },
      { path: 'changer-mot-de-passe', Component: ChangerMotDePasse },
    ],
  },
  {
    path: '/responsable',
    Component: ResponsableLayout,
    children: [
      { index: true, Component: ResponsableDashboard },
      { path: 'alertes', Component: RAlertes },
      { path: 'animaux', Component: RAnimaux },
      { path: 'sante', Component: RSante },
      { path: 'reproduction', Component: RReproduction },
      { path: 'alimentation', Component: RAlimentation },
      { path: 'productions', Component: RProductions },
      { path: 'agriculture', Component: RAgriculture },
      { path: 'pisciculture', Component: RPisciculture },
      { path: 'taches', Component: RTaches },
      { path: 'stocks', Component: RStocks },
      { path: 'employes', Component: REmployes },
      { path: 'depenses', Component: RDepenses },
      { path: 'fournisseurs', Component: RFournisseurs },
      { path: 'rapports', Component: RRapports },
      { path: 'historique', Component: RHistorique },
      { path: 'profil', Component: Profil },
      { path: 'changer-mot-de-passe', Component: ChangerMotDePasse },
    ],
  },
  {
    path: '/compte',
    Component: ClientLayout,
    children: [
      { index: true, Component: ClientDashboard },
      { path: 'commandes', Component: ClientCommandes },
      { path: 'formations', Component: ClientFormations },
      { path: 'reservations', Component: ClientFormations },
      { path: 'notifications', Component: ClientNotifications },
      { path: 'profil', Component: Profil },
      { path: 'changer-mot-de-passe', Component: ChangerMotDePasse },
    ],
  },
  { path: 'suivi/:type/:reference', Component: Suivi },
  { path: 'suivi', Component: Suivi },
  { path: '*', Component: NotFound },
])
