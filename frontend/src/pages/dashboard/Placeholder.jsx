export default function Placeholder({ title, description }) {
  return (
    <div className="dash-page">
      <section className="dash-panel">
        <div className="dash-panel-header">
          <h2 className="dash-panel-title">{title}</h2>
        </div>
        <p className="dash-empty">
          {description || 'Cette section sera bientôt disponible. Le branchement avec le backend sera ajouté progressivement.'}
        </p>
      </section>
    </div>
  )
}
