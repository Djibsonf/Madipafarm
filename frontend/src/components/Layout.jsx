import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { FaPhone, FaEnvelope, FaLocationDot, FaFacebookF, FaTiktok, FaInstagram, FaWhatsapp, FaHandshake, FaArrowRight, FaLeaf } from 'react-icons/fa6'
import Navbar from './Navbar'
import { CONTACT, WA } from '../data'
import { mediaUrl } from '../services/api'
import { usePublic } from '../context/PublicContext'


const BrancheFeuilles = ({ className }) => (
  <svg className={className} viewBox="0 0 190 220" fill="none" aria-hidden="true">
    <path d="M18 202C52 160 75 123 91 82C103 52 124 28 164 9" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
    <path d="M55 158C26 153 13 132 17 108C41 108 60 124 55 158Z" fill="currentColor" />
    <path d="M75 119C48 106 43 81 56 61C78 72 88 94 75 119Z" fill="currentColor" />
    <path d="M99 78C88 51 101 29 124 20C137 42 128 65 99 78Z" fill="currentColor" />
    <path d="M89 91C117 91 135 74 136 50C111 48 92 64 89 91Z" fill="currentColor" />
    <path d="M39 179C18 174 6 186 7 205C26 210 41 199 39 179Z" fill="currentColor" />
    <path d="M117 49C125 22 148 14 169 26C164 50 143 62 117 49Z" fill="currentColor" />
  </svg>
)

export const Wave = ({ c }) => (
  <svg className="wave" viewBox="0 0 1200 80" preserveAspectRatio="none" aria-hidden="true">
    <path fill={c} d="M0 45C220-5 420 15 640 40S1020 55 1200 5V80H0Z" />
  </svg>
)
export const Titre = ({ children, sous }) => (
  <div className="titre"><FaLeaf /><h2>{children}</h2>{sous && <p>{sous}</p>}</div>
)
export const PageHead = ({ titre, children }) => (
  <div className="page"><h1>{titre}</h1><p>{children}</p></div>
)

export default function Layout({ title, children }) {
  const { hash } = useLocation()
  const { parametres } = usePublic()
  const telephone = parametres?.telephone || CONTACT.telephone
  const telHref = 'tel:' + telephone.replace(/[^\d+]/g, '')
  const email = parametres?.email || CONTACT.email
  const adresse = parametres?.adresse || CONTACT.adresse
  const facebook = parametres?.facebook || CONTACT.facebook
  const tiktok = parametres?.tiktok || CONTACT.tiktok
  const instagram = parametres?.instagram || CONTACT.instagram
  const nom = parametres?.nomPlateforme || 'Madipa Farm'
  const logo = mediaUrl(parametres?.logoUrl) || '/logo.webp'
  useEffect(() => {
    document.title = `${title} - Madipa Farm`
    const cible = document.getElementById(decodeURIComponent(hash.slice(1)))
    cible ? cible.scrollIntoView() : window.scrollTo(0, 0)
  }, [title, hash])
  useEffect(() => {
    const els = document.querySelectorAll('.reveal')
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target) }
    }), { threshold: 0.12 })
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [title])
  return (<>
    <Navbar />
    <main>{children}</main>
    <section className="cta reveal from-right">
      <Wave c="var(--color-vert-fonce)" />
      <BrancheFeuilles className="cta-leaf cta-leaf-one" />
      <BrancheFeuilles className="cta-leaf cta-leaf-two" />
      <div className="wrap">
        <FaHandshake className="main-icon" />
        <div><h2>Un projet agricole ? Parlons-en.</h2><p>Contactez Madipa Farm pour vos commandes, formations et collaborations.</p></div>
        <a className="btn jaune" href={WA()} target="_blank" rel="noreferrer"><FaWhatsapp /> Contacter sur WhatsApp <FaArrowRight /></a>
      </div>
    </section>
    <footer>
      <BrancheFeuilles className="footer-leaf footer-leaf-one" />
      <BrancheFeuilles className="footer-leaf footer-leaf-two" />
      <div className="wrap cols">
        <div><img src={logo} alt={nom} /><p>{parametres?.texteFooter || 'Agriculture, élevage et formation'}</p></div>
        <div><h3>Navigation</h3>{[['/', 'Accueil'], ['/nos-activites', 'Nos activités'], ['/nos-produits', 'Nos produits'], ['/formations', 'Formations'], ['/apropos', 'À propos'], ['/contact', 'Contact'], ['/galerie', 'Galerie'], ['/actualites', 'Actualités'], ['/suivi', 'Suivre ma demande']].map(([to, t]) => <Link key={to} to={to}>{t}</Link>)}</div>
        <div><h3>Contact</h3><a href={telHref}><FaPhone /> {telephone}</a><a href={`mailto:${email}`}><FaEnvelope /> {email}</a><p><FaLocationDot /> {adresse}</p></div>
        <div><h3>Suivez-nous</h3><div className="social">
          {facebook && <a aria-label="Facebook" href={facebook} target="_blank" rel="noreferrer"><FaFacebookF /></a>}
          {tiktok && <a aria-label="TikTok" href={tiktok} target="_blank" rel="noreferrer"><FaTiktok /></a>}
          {instagram && <a aria-label="Instagram" href={instagram} target="_blank" rel="noreferrer"><FaInstagram /></a>}
          <a aria-label="WhatsApp" href={WA()} target="_blank" rel="noreferrer"><FaWhatsapp /></a>
        </div></div>
      </div>
      <p className="wrap legal">© {new Date().getFullYear()} {nom}. Tous droits réservés.</p>
    </footer>
    <a className="wa-float" href={WA()} aria-label="WhatsApp" target="_blank" rel="noreferrer"><i className="bi bi-whatsapp"></i></a>
  </>)
}
