import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { get, post, mediaUrl } from '../services/api'
import { effacerSession, enregistrerUtilisateur, lireUtilisateur, synchroniserSession } from '../services/session'
import { usePublic } from '../context/PublicContext'
import '../styles/dashboard-layout.css'

function formatDate() {
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  }).format(new Date())
}

const nomComplet = (user) => [user?.prenom, user?.nom].filter(Boolean).join(' ').trim()

export default function DashboardLayout({
  sections,
  titles,
  allow,
  fallbackPath,
  menuLinks = [],
  roleLabel: roleLabelProp = '',
  unreadEndpoint,
  fallbackTitle = 'Mon espace',
}) {
  const { parametres } = usePublic()
  const nomPlateforme = parametres?.nomPlateforme || 'Madipafarm'
  const logo = mediaUrl(parametres?.logoUrl) || '/logo.webp'

  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [user, setUser] = useState(() => lireUtilisateur())
  const [loading, setLoading] = useState(true)
  const [unread, setUnread] = useState(0)
  const location = useLocation()
  const navigate = useNavigate()
  const userMenuRef = useRef(null)

  const isAuthenticated = Boolean(user)
  const canAccess = user ? (allow ? allow(user) : true) : false

  useEffect(() => {
    let actif = true
    synchroniserSession().then((data) => {
      if (!actif) return
      if (data?.authentifie) setUser(lireUtilisateur())
      else setUser(null)
      setLoading(false)
    })
    return () => { actif = false }
  }, [])

  useEffect(() => {
    const handler = (event) => {
      if (event.type === 'storage' || event.detail) setUser(event.detail || lireUtilisateur())
    }
    window.addEventListener('madipafarm:session', handler)
    return () => window.removeEventListener('madipafarm:session', handler)
  }, [])

  useEffect(() => {
    if (!userMenuOpen) return undefined
    const onPointerDown = (event) => {
      if (!userMenuRef.current?.contains(event.target)) setUserMenuOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [userMenuOpen])

  useEffect(() => { setSidebarOpen(false); setUserMenuOpen(false) }, [location.pathname])

  useEffect(() => {
    if (loading) return
    if (!isAuthenticated) {
      navigate('/connexion', {
        replace: true,
        state: { from: `${location.pathname}${location.search}` },
      })
      return
    }
    if (!canAccess) navigate(fallbackPath ? fallbackPath(user) : '/', { replace: true })
  }, [loading, isAuthenticated, canAccess, user, fallbackPath, navigate, location.pathname, location.search])

  const loadUnread = useCallback(async () => {
    if (!isAuthenticated || !canAccess || !unreadEndpoint) return
    try {
      const data = await get(unreadEndpoint)
      setUnread(Number(data?.count ?? data?.nonLues ?? 0))
    } catch {
      setUnread(0)
    }
  }, [isAuthenticated, canAccess, unreadEndpoint])

  useEffect(() => {
    if (!isAuthenticated || !canAccess || !unreadEndpoint) {
      setUnread(0)
      return undefined
    }
    loadUnread()
    const handler = () => loadUnread()
    window.addEventListener('madipafarm:notifications', handler)
    return () => window.removeEventListener('madipafarm:notifications', handler)
  }, [isAuthenticated, canAccess, unreadEndpoint, loadUnread, location.pathname])

  const title = useMemo(() => {
    const match = Object.entries(titles)
      .filter(([path]) => location.pathname === path || location.pathname.startsWith(`${path}/`))
      .sort((a, b) => b[0].length - a[0].length)[0]
    return match?.[1] || fallbackTitle
  }, [titles, location.pathname, fallbackTitle])

  useEffect(() => { document.title = `${title} — ${nomPlateforme}` }, [title, nomPlateforme])

  const initials = `${user?.prenom?.[0] || ''}${user?.nom?.[0] || ''}`.toUpperCase() || 'M'

  const handleLogout = async () => {
    try { await post('/auth/logout') } catch { /* déconnexion locale quand même */ }
    effacerSession()
    setUser(null)
    navigate('/connexion', { replace: true })
  }

  if (loading) {
    return (
      <div className="dashboard-loading">
        <span className="dashboard-spinner" role="status" aria-label="Chargement" />
      </div>
    )
  }

  if (!isAuthenticated || !canAccess) return null

  const badgeValue = (item) => (item.badge === 'unread' ? unread : Number(item.badge || 0))

  return (
    <div className="dashboard-layout">
      {sidebarOpen && <button type="button" className="sidebar-overlay" aria-label="Fermer le menu" onClick={() => setSidebarOpen(false)} />}
      <aside className={`dashboard-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <img src={logo} alt={nomPlateforme} className="sidebar-logo" />
        </div>
        <nav className="sidebar-nav" aria-label="Navigation principale">
          {sections.map((section) => (
            <div key={section.title}>
              <div className="sidebar-section-title">{section.title}</div>
              {section.items.map((item) => {
                const badge = badgeValue(item)
                return (
                  <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                    <span className="sidebar-link-icon">
                      {typeof item.icon === 'string'
                        ? <i className={`bi ${item.icon}`} aria-hidden="true" />
                        : item.icon}
                    </span>
                    <span className="sidebar-link-label">{item.label}</span>
                    {badge > 0 && <span className="sidebar-link-badge">{badge > 99 ? '99+' : badge}</span>}
                    <i className="bi bi-chevron-right sidebar-link-arrow" aria-hidden="true" />
                  </NavLink>
                )
              })}
            </div>
          ))}
        </nav>
        <div className="sidebar-footer">
          <button type="button" className="sidebar-action-link" onClick={handleLogout}>
            <i className="bi bi-box-arrow-right" aria-hidden="true" />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-navbar">
          <div className="dashboard-navbar-left">
            <button type="button" className="sidebar-toggle-btn" aria-label={sidebarOpen ? 'Fermer le menu' : 'Ouvrir le menu'} onClick={() => setSidebarOpen((value) => !value)}>
              <i className={`bi ${sidebarOpen ? 'bi-x-lg' : 'bi-list'}`} aria-hidden="true" />
            </button>
            <div className="navbar-heading">
              <h1 className="dashboard-navbar-title">{title}</h1>
              <span className="navbar-subtitle">{nomPlateforme}</span>
            </div>
          </div>
          <div className="dashboard-navbar-right">
            <div className="navbar-date-container">
              <i className="bi bi-calendar3" aria-hidden="true" />
              <span className="navbar-date">{formatDate()}</span>
            </div>
            <div className="navbar-divider hide-mobile" />
            <button type="button" className="navbar-icon-btn" aria-label="Notifications" onClick={() => navigate(sections.flatMap((s) => s.items).find((i) => i.badge === 'unread')?.to || location.pathname)}>
              <i className="bi bi-bell" aria-hidden="true" />
              {unread > 0 && <span className="notif-badge">{unread > 99 ? '99+' : unread}</span>}
            </button>
            <div className="navbar-divider" />
            <div className="navbar-user-wrap" ref={userMenuRef}>
              <button type="button" className="navbar-user" aria-haspopup="menu" aria-expanded={userMenuOpen} onClick={() => setUserMenuOpen((value) => !value)}>
                <div className="navbar-user-avatar" aria-hidden="true">{initials}</div>
                <div className="navbar-user-info">
                  <span className="navbar-user-name">{nomComplet(user) || 'Mon compte'}</span>
                  {roleLabelProp && <span className="navbar-user-role">{roleLabelProp}</span>}
                </div>
                <i className={`bi ${userMenuOpen ? 'bi-chevron-up' : 'bi-chevron-down'} navbar-user-caret`} aria-hidden="true" />
              </button>
              {userMenuOpen && (
                <div className="navbar-user-menu" role="menu">
                  {menuLinks.map((link) => (
                    <Link key={link.to} className="navbar-user-menu-item" to={link.to} role="menuitem" onClick={() => setUserMenuOpen(false)}>
                      <i className={`bi ${link.icon}`} aria-hidden="true" />
                      <span>{link.label}</span>
                    </Link>
                  ))}
                  {menuLinks.length > 0 && <div className="navbar-user-menu-divider" />}
                  <button type="button" className="navbar-user-menu-item danger" role="menuitem" onClick={handleLogout}>
                    <i className="bi bi-box-arrow-right" aria-hidden="true" />
                    <span>Déconnexion</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="dashboard-content">
          <Outlet context={{ unread, refreshUnread: loadUnread, user }} />
        </main>
      </div>
    </div>
  )
}
