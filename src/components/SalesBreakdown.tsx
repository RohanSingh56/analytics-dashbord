import type { SalesChannel } from '../data/mockAnalytics'

type SalesBreakdownProps = {
  channels: SalesChannel[]
}

function SalesBreakdown({ channels }: SalesBreakdownProps) {
  return (
    <section className="dashboard-panel breakdown-panel" aria-labelledby="breakdown-title">
      <div className="panel-heading">
        <div>
          <h2 id="breakdown-title">Sales channels</h2>
          <p className="panel-subtitle">Orders by source</p>
        </div>
        <span className="breakdown-menu" aria-hidden="true">•••</span>
      </div>

      <div className="channel-total">
        <strong>{channels.reduce((total, channel) => total + channel.orders, 0).toLocaleString('en-US')}</strong>
        <span>sample orders</span>
      </div>

      <div className="channel-bar" aria-label="Sales channel proportions">
        {channels.map((channel) => (
          <span
            key={channel.name}
            className={`channel-bar-segment channel-${channel.color}`}
            style={{ width: `${channel.percentage}%` }}
            title={`${channel.name}: ${channel.percentage}%`}
          />
        ))}
      </div>

      <ul className="channel-list">
        {channels.map((channel) => (
          <li key={channel.name} className="channel-row">
            <span className="channel-name">
              <span className={`channel-dot channel-${channel.color}`} aria-hidden="true" />
              {channel.name}
            </span>
            <span className="channel-orders">{channel.orders.toLocaleString('en-US')}</span>
            <strong>{channel.percentage}%</strong>
          </li>
        ))}
      </ul>
      <p className="sample-note">Illustrative sample data.</p>
    </section>
  )
}

export default SalesBreakdown
