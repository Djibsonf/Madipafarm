const S = ({ children, h = 110, className }) => (
  <svg className={'sep ' + className} viewBox={`0 0 1200 ${h}`} preserveAspectRatio="none" aria-hidden="true">{children}</svg>
)
// Collines : entre l'accueil et la ferme
export const Hills = () => (
  <S className="hills">
    <path fill="var(--color-vert-agricole)" d="M0 70Q220 0 470 55T900 40T1200 45V110H0Z" />
    <path fill="var(--color-blanc)" d="M0 95Q300 40 620 85T1200 70V110H0Z" />
  </S>
)
// Clôture de pâturage
export const Fence = () => (
  <div className="fence" aria-hidden="true"><i /><i /></div>
)
// Sillons d'un champ labouré
export const Furrows = () => (
  <S className="furrows" h={90}>
    <path fill="var(--color-vert-fonce)" d="M0 40Q600-20 1200 40V90H0Z" />
    {[52, 66, 80].map(y => <path key={y} fill="none" stroke="var(--color-jaune-dore)" strokeWidth="4" d={`M0 ${y}Q600 ${y - 55} 1200 ${y}`} />)}
  </S>
)
// Silhouette de ferme au-dessus du pied de page
export const Skyline = () => (
  <svg className="skyline" viewBox="0 0 600 120" aria-hidden="true" fill="var(--color-vert-fonce)">
    <path d="M0 120V100H70V60L120 30L170 60V100H215V45a18 18 0 0 1 36 0V100H330Q335 70 365 70H420Q428 52 445 55L462 66L448 76Q445 92 432 94V118H424V96H375V118H367V93Q350 92 345 84L330 100H600V120Z" />
  </svg>
)
