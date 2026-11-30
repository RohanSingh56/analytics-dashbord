import type { RevenuePoint } from '../data/mockAnalytics'

export type DateRange = 7 | 30 | 90

type RevenueChartProps = {
  points: RevenuePoint[]
  range: DateRange
  onRangeChange: (range: DateRange) => void
}

const chartWidth = 720
const chartHeight = 250
const chartPadding = { top: 14, right: 12, bottom: 35, left: 48 }
const chartPlotWidth = chartWidth - chartPadding.left - chartPadding.right
const chartPlotHeight = chartHeight - chartPadding.top - chartPadding.bottom

function formatCurrency(value: number) {
  return `$${Math.round(value).toLocaleString('en-US')}`
}

function formatAxisCurrency(value: number) {
  return `$${Math.round(value / 1000)}k`
}

function formatDate(date: Date, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat('en-US', options).format(date)
}

function RevenueChart({ points, range, onRangeChange }: RevenueChartProps) {
  const values = points.map((point) => point.revenue)
  const minRevenue = Math.floor(Math.min(...values) / 1000) * 1000
  const maxRevenue = Math.ceil(Math.max(...values) / 1000) * 1000
  const revenueSpan = Math.max(maxRevenue - minRevenue, 1)
  const getX = (index: number) =>
    chartPadding.left + (index / Math.max(points.length - 1, 1)) * chartPlotWidth
  const getY = (value: number) =>
    chartPadding.top + ((maxRevenue - value) / revenueSpan) * chartPlotHeight
  const linePath = points
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${getX(index)} ${getY(point.revenue)}`)
    .join(' ')
  const areaPath = `${linePath} L ${getX(points.length - 1)} ${chartPadding.top + chartPlotHeight} L ${getX(0)} ${chartPadding.top + chartPlotHeight} Z`
  const gridValues = [maxRevenue, minRevenue + revenueSpan / 2, minRevenue]
  const dateLabels = [
    { point: points[0], x: chartPadding.left, anchor: 'start' as const },
    {
      point: points[Math.floor((points.length - 1) / 2)],
      x: chartPadding.left + chartPlotWidth / 2,
      anchor: 'middle' as const,
    },
    {
      point: points[points.length - 1],
      x: chartPadding.left + chartPlotWidth,
      anchor: 'end' as const,
    },
  ]
  const periodLabel = `${formatDate(points[0].date, { month: 'short', day: 'numeric' })} – ${formatDate(points[points.length - 1].date, { month: 'short', day: 'numeric' })}`

  return (
    <section className="dashboard-panel revenue-panel" aria-labelledby="revenue-title">
      <div className="panel-heading">
        <div>
          <h2 id="revenue-title">Revenue over time</h2>
          <p className="panel-subtitle">{periodLabel} <span>·</span> sample data</p>
        </div>
        <label className="range-control">
          <span className="visually-hidden">Revenue chart date range</span>
          <select
            value={range}
            onChange={(event) => {
              const selectedRange = Number(event.currentTarget.value)
              if (selectedRange === 7 || selectedRange === 30 || selectedRange === 90) {
                onRangeChange(selectedRange)
              }
            }}
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
        </label>
      </div>

      <div className="chart-summary">
        <span className="chart-total">
          {formatCurrency(values.reduce((total, value) => total + value, 0))}
        </span>
        <span className="chart-summary-label">total revenue in period</span>
      </div>

      <div className="revenue-chart">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          role="img"
          aria-label={`Daily revenue for the last ${range} days. Total ${formatCurrency(values.reduce((total, value) => total + value, 0))}.`}
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="revenue-area-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#4dd9c2" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#4dd9c2" stopOpacity="0" />
            </linearGradient>
          </defs>
          {gridValues.map((value) => (
            <g key={value}>
              <line
                x1={chartPadding.left}
                x2={chartWidth - chartPadding.right}
                y1={getY(value)}
                y2={getY(value)}
                className="chart-grid-line"
              />
              <text x={chartPadding.left - 10} y={getY(value) + 4} textAnchor="end" className="chart-axis-label">
                {formatAxisCurrency(value)}
              </text>
            </g>
          ))}
          <path d={areaPath} fill="url(#revenue-area-fill)" />
          <path d={linePath} className="chart-line" />
          {points.map((point, index) => (
            <circle
              key={point.date.toISOString()}
              cx={getX(index)}
              cy={getY(point.revenue)}
              r={range === 7 ? 3.5 : 2}
              className="chart-point"
            >
              <title>{`${formatDate(point.date, { month: 'short', day: 'numeric' })}: ${formatCurrency(point.revenue)}`}</title>
            </circle>
          ))}
          {dateLabels.map(({ point, x, anchor }) => (
            <text
              key={`${point.date.toISOString()}-${anchor}`}
              x={x}
              y={chartHeight - 7}
              textAnchor={anchor}
              className="chart-axis-label"
            >
              {formatDate(point.date, { month: 'short', day: 'numeric' })}
            </text>
          ))}
        </svg>
      </div>
      <p className="sample-note">Illustrative sample data — not connected to a live store.</p>
    </section>
  )
}

export default RevenueChart
