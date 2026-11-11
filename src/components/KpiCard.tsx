

function KpiCard() {

  return (
    <article className="kpi-card">
      <div className="kpi-card-topline">
        <span className="kpi-label">xyz label</span>
        <span className="kpi-abbreviation" aria-hidden="true">
          abc
        </span>
      </div>
      <p className="kpi-value">1,234</p>
      <div className="kpi-comparison">
        <span className={`kpi-trend `}>
          <span aria-hidden="true">up/down</span>
          aspodasopd
        </span>
        <span className="kpi-period">123 period</span>
      </div>
    </article>
  )
}

export default KpiCard
