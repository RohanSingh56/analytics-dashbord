import type { KpiMetric } from '../data/mockAnalytics'

type KpiCardProps = {
  metric: KpiMetric
}

function KpiCard({ metric }: KpiCardProps) {
  const isPositive = metric.trend === 'up'

  return (
    <article className="kpi-card">
      <div className="kpi-card-topline">
        <span className="kpi-label">{metric.label}</span>
        <span className="kpi-abbreviation" aria-hidden="true">
          {metric.abbreviation}
        </span>
      </div>
      <p className="kpi-value">{metric.value}</p>
      <div className="kpi-comparison">
        
        <span className={`kpi-trend ${isPositive ? 'trend-positive' : 'trend-negative'}`}>
          <span aria-hidden="true">{isPositive ? '↗' : '↘'}</span>
          {metric.change}
        </span>
        <span className="kpi-period">vs. previous period</span>
      </div>
    </article>
  )
}

export default KpiCard
