import { useEffect, useMemo, useRef, useState } from 'react'
import {
  getCustomerMetrics,
  getCustomerSegments,
  getCustomerSummaries,
  getPurchaseFrequency,
  type CustomerSummary,
  type PurchaseFrequency,
} from '../data/customerInsights'

type CustomerSortKey = 'id' | 'name' | 'email' | 'orders' | 'spent' | 'date'
type SortDirection = 'asc' | 'desc'

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

function formatDate(date: string) {
  return dateFormatter.format(new Date(`${date}T12:00:00`))
}

function SummaryCard({ label, value, abbreviation }: { label: string; value: string; abbreviation: string }) {
  return (
    <article className="kpi-card customer-summary-card">
      <div className="kpi-card-topline">
        <span className="kpi-label">{label}</span>
        <span className="kpi-abbreviation" aria-hidden="true">{abbreviation}</span>
      </div>
      <p className="kpi-value">{value}</p>
      <span className="transaction-summary-caption">Based on sample transactions</span>
    </article>
  )
}

function CustomerSegmentsChart({ customers }: { customers: readonly CustomerSummary[] }) {
  const segments = getCustomerSegments(customers)
  const total = customers.length

  return (
    <section className="dashboard-panel customer-chart-panel" aria-labelledby="customer-segments-title">
      <div className="panel-heading">
        <div>
          <h2 id="customer-segments-title">New vs returning customers</h2>
          <p className="panel-subtitle">Segmented by observed order history</p>
        </div>
        <span className="customer-chart-total">{total.toLocaleString('en-US')}</span>
      </div>
      <div className="customer-segment-bar" role="img" aria-label={segments.map((segment) => `${segment.label}: ${segment.count}`).join(', ')}>
        {segments.map((segment) => (
          <span
            key={segment.label}
            className={`customer-segment customer-segment-${segment.color}`}
            style={{ width: `${total === 0 ? 0 : (segment.count / total) * 100}%` }}
          />
        ))}
      </div>
      <ul className="customer-chart-legend">
        {segments.map((segment) => (
          <li key={segment.label}>
            <span className={`customer-legend-dot customer-segment-${segment.color}`} aria-hidden="true" />
            <span>{segment.label}</span>
            <strong>{segment.count.toLocaleString('en-US')}</strong>
            <small>{total === 0 ? '0%' : `${Math.round((segment.count / total) * 100)}%`}</small>
          </li>
        ))}
      </ul>
    </section>
  )
}

function PurchaseFrequencyChart({ frequency }: { frequency: readonly PurchaseFrequency[] }) {
  const maxCount = Math.max(...frequency.map((item) => item.count), 1)

  return (
    <section className="dashboard-panel customer-chart-panel" aria-labelledby="purchase-frequency-title">
      <div className="panel-heading">
        <div>
          <h2 id="purchase-frequency-title">Customer purchase frequency</h2>
          <p className="panel-subtitle">Customers by completed orders</p>
        </div>
      </div>
      <div className="frequency-chart">
        {frequency.map((item) => (
          <div className="frequency-row" key={item.label}>
            <span>{item.label}</span>
            <span className="frequency-track" aria-hidden="true">
              <span style={{ width: `${(item.count / maxCount) * 100}%` }} />
            </span>
            <strong>{item.count}</strong>
          </div>
        ))}
      </div>
    </section>
  )
}

function TopCustomersChart({ customers }: { customers: readonly CustomerSummary[] }) {
  const topCustomers = [...customers]
    .sort((first, second) => second.totalSpent - first.totalSpent || first.name.localeCompare(second.name))
    .slice(0, 5)
  const maxSpend = Math.max(...topCustomers.map((customer) => customer.totalSpent), 1)

  return (
    <section className="dashboard-panel customer-chart-panel top-customers-panel" aria-labelledby="top-customers-title">
      <div className="panel-heading">
        <div>
          <h2 id="top-customers-title">Top 5 customers by spending</h2>
          <p className="panel-subtitle">Completed transaction value</p>
        </div>
      </div>
      <ol className="top-customer-list">
        {topCustomers.map((customer, index) => (
          <li key={customer.id}>
            <span className="top-customer-rank">{String(index + 1).padStart(2, '0')}</span>
            <span className="top-customer-name">{customer.name}</span>
            <span className="top-customer-track" aria-hidden="true">
              <span style={{ width: `${(customer.totalSpent / maxSpend) * 100}%` }} />
            </span>
            <strong>{currencyFormatter.format(customer.totalSpent)}</strong>
          </li>
        ))}
      </ol>
    </section>
  )
}

function SortButton({
  label,
  sortKey,
  currentKey,
  direction,
  onSort,
}: {
  label: string
  sortKey: CustomerSortKey
  currentKey: CustomerSortKey
  direction: SortDirection
  onSort: (key: CustomerSortKey) => void
}) {
  const active = sortKey === currentKey

  return (
    <button className={`sortable-column-button${active ? ' sortable-column-active' : ''}`} type="button" onClick={() => onSort(sortKey)}>
      {label}
      <span className="sort-indicator" aria-hidden="true">{active ? (direction === 'asc' ? '↑' : '↓') : '↕'}</span>
    </button>
  )
}

function CustomerDrawer({
  customer,
  onClose,
}: {
  customer: CustomerSummary | null
  onClose: () => void
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (customer && dialog && !dialog.open) {
      dialog.showModal()
      closeButtonRef.current?.focus()
    }
  }, [customer, closeButtonRef, dialogRef])

  if (!customer) return null

  return (
    <dialog
      className="customer-drawer"
      ref={dialogRef}
      aria-labelledby="customer-drawer-title"
      onClose={onClose}
    >
      <div className="customer-drawer-heading">
        <div>
          <p className="eyebrow">CUSTOMER PROFILE</p>
          <h2 id="customer-drawer-title">{customer.name}</h2>
          <p>{customer.email}</p>
        </div>
        <button
          ref={closeButtonRef}
          className="transaction-dialog-close"
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close customer details"
          autoFocus
        >
          ×
        </button>
      </div>

      <dl className="customer-detail-summary">
        <div><dt>Customer ID</dt><dd>{customer.id}</dd></div>
        <div><dt>Total orders</dt><dd>{customer.totalOrders}</dd></div>
        <div><dt>Total spent</dt><dd>{currencyFormatter.format(customer.totalSpent)}</dd></div>
        <div><dt>Last purchase</dt><dd>{formatDate(customer.lastPurchaseDate)}</dd></div>
      </dl>

      <section className="customer-history" aria-labelledby="customer-history-title">
        <div className="customer-history-heading">
          <div>
            <h3 id="customer-history-title">Transaction history</h3>
            <p>{customer.transactions.length} recorded orders</p>
          </div>
        </div>
        <div className="customer-history-scroll" role="region" aria-label={`${customer.name} transaction history`} tabIndex={0}>
          <table className="transactions-table customer-history-table">
            <thead>
              <tr><th scope="col">Order</th><th scope="col">Date</th><th scope="col">Amount</th><th scope="col">Status</th></tr>
            </thead>
            <tbody>
              {customer.transactions.map((transaction) => (
                <tr key={transaction.orderId}>
                  <td className="transaction-order-id">{transaction.orderId}</td>
                  <td>{formatDate(transaction.date)}</td>
                  <td className="transaction-amount">{currencyFormatter.format(transaction.amount)}</td>
                  <td><span className={`status-badge status-${transaction.status.toLocaleLowerCase()}`}>{transaction.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="sample-note">Customer data is fictional; spending includes completed transactions only.</p>
      </section>
    </dialog>
  )
}

function CustomerInsightsPage() {
  const customers = useMemo(() => getCustomerSummaries(), [])
  const metrics = getCustomerMetrics(customers)
  const frequency = getPurchaseFrequency(customers)
  const [query, setQuery] = useState('')
  const [sortKey, setSortKey] = useState<CustomerSortKey>('spent')
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc')
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerSummary | null>(null)

  const visibleCustomers = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase()
    return customers
      .filter((customer) =>
        [customer.id, customer.name, customer.email].some((value) => value.toLocaleLowerCase().includes(normalizedQuery)),
      )
      .sort((first, second) => {
        let comparison = 0
        switch (sortKey) {
          case 'id':
            comparison = first.id.localeCompare(second.id)
            break
          case 'name':
            comparison = first.name.localeCompare(second.name)
            break
          case 'email':
            comparison = first.email.localeCompare(second.email)
            break
          case 'orders':
            comparison = first.totalOrders - second.totalOrders
            break
          case 'spent':
            comparison = first.totalSpent - second.totalSpent
            break
          case 'date':
            comparison = first.lastPurchaseDate.localeCompare(second.lastPurchaseDate)
            break
        }
        return (sortDirection === 'asc' ? 1 : -1) * comparison
      })
  }, [customers, query, sortDirection, sortKey])

  const toggleSort = (key: CustomerSortKey) => {
    if (key === sortKey) {
      setSortDirection((direction) => direction === 'asc' ? 'desc' : 'asc')
      return
    }
    setSortKey(key)
    setSortDirection(key === 'name' || key === 'id' || key === 'email' ? 'asc' : 'desc')
  }

  const sortAriaDirection = (key: CustomerSortKey) =>
    sortKey !== key ? 'none' : sortDirection === 'asc' ? 'ascending' : 'descending'

  return (
    <main className="dashboard-content customer-insights-content">
      <section className="page-heading" aria-labelledby="customer-insights-title">
        <div>
          <p className="eyebrow">CUSTOMER ANALYTICS</p>
          <h1 id="customer-insights-title">Customer Insights</h1>
          <p className="page-description">Understand customer value, loyalty, and purchase behavior.</p>
        </div>
        <div className="date-label">
          <span className="date-label-dot" aria-hidden="true" />
          Sample data
        </div>
      </section>

      <section className="transaction-summary-grid customer-summary-grid" aria-label="Customer summaries">
        <SummaryCard label="Total Customers" value={metrics.totalCustomers.toLocaleString('en-US')} abbreviation="ALL" />
        <SummaryCard label="New Customers" value={metrics.newCustomers.toLocaleString('en-US')} abbreviation="NEW" />
        <SummaryCard label="Returning Customers" value={metrics.returningCustomers.toLocaleString('en-US')} abbreviation="RET" />
        <SummaryCard label="Average Customer Lifetime Value (estimated)" value={currencyFormatter.format(metrics.averageLifetimeValue)} abbreviation="CLV" />
      </section>

      <section className="customer-analytics-grid" aria-label="Customer analytics">
        <CustomerSegmentsChart customers={customers} />
        <TopCustomersChart customers={customers} />
        <PurchaseFrequencyChart frequency={frequency} />
      </section>

      <section className="dashboard-panel customers-panel" aria-labelledby="customers-table-title">
        <div className="transactions-panel-heading">
          <div>
            <h2 id="customers-table-title">All customers</h2>
            <p className="panel-subtitle">Search, sort, and select a customer to review their history.</p>
          </div>
          <span className="transaction-count">{visibleCustomers.length} customers</span>
        </div>
        <div className="transaction-controls customer-controls">
          <label className="transaction-search">
            <span className="visually-hidden">Search customers by ID, name, or email</span>
            <span className="search-icon" aria-hidden="true">⌕</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.currentTarget.value)}
              placeholder="Search customers..."
            />
          </label>
          <span className="customer-table-note">Orders include all statuses; spend includes completed orders.</span>
        </div>
        {visibleCustomers.length > 0 ? (
          <div className="transactions-table-scroll customer-table-scroll" role="region" aria-label="Customers table" tabIndex={0}>
            <table className="transactions-table customers-table">
              <thead>
                <tr>
                  <th scope="col" aria-sort={sortAriaDirection('id')}><SortButton label="Customer ID" sortKey="id" currentKey={sortKey} direction={sortDirection} onSort={toggleSort} /></th>
                  <th scope="col" aria-sort={sortAriaDirection('name')}><SortButton label="Customer Name" sortKey="name" currentKey={sortKey} direction={sortDirection} onSort={toggleSort} /></th>
                  <th scope="col" aria-sort={sortAriaDirection('email')}><SortButton label="Email" sortKey="email" currentKey={sortKey} direction={sortDirection} onSort={toggleSort} /></th>
                  <th scope="col" aria-sort={sortAriaDirection('orders')}><SortButton label="Total Orders" sortKey="orders" currentKey={sortKey} direction={sortDirection} onSort={toggleSort} /></th>
                  <th scope="col" aria-sort={sortAriaDirection('spent')}><SortButton label="Total Spent" sortKey="spent" currentKey={sortKey} direction={sortDirection} onSort={toggleSort} /></th>
                  <th scope="col" aria-sort={sortAriaDirection('date')}><SortButton label="Last Purchase" sortKey="date" currentKey={sortKey} direction={sortDirection} onSort={toggleSort} /></th>
                </tr>
              </thead>
              <tbody>
                {visibleCustomers.map((customer) => (
                  <tr
                    key={customer.id}
                    className="customer-row"
                    tabIndex={0}
                    aria-label={`View details for ${customer.name}`}
                    aria-haspopup="dialog"
                    onClick={() => setSelectedCustomer(customer)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        setSelectedCustomer(customer)
                      }
                    }}
                  >
                    <td className="transaction-order-id">{customer.id}</td>
                    <td className="transaction-customer">{customer.name}</td>
                    <td>{customer.email}</td>
                    <td>{customer.totalOrders}</td>
                    <td className="transaction-amount">{currencyFormatter.format(customer.totalSpent)}</td>
                    <td>{formatDate(customer.lastPurchaseDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="transaction-empty-state" role="status">
            <span className="empty-state-mark" aria-hidden="true">⌕</span>
            <h3>No customers found</h3>
            <p>Try a different name, email, or customer ID.</p>
          </div>
        )}
        <p className="sample-note transaction-sample-note">Illustrative fictional customer data derived from sample transactions.</p>
      </section>

      <CustomerDrawer
        customer={selectedCustomer}
        onClose={() => setSelectedCustomer(null)}
      />
    </main>
  )
}

export default CustomerInsightsPage
