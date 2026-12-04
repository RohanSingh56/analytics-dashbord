import { useEffect, useMemo, useRef, useState } from 'react'
import { mockTransactions, type Transaction, type TransactionStatus } from '../data/mockTransactions'
import { filterTransactions } from '../data/transactionFilters'

type StatusFilter = 'All' | TransactionStatus
type SortOrder = 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc'
type SortColumn = 'date' | 'amount'

const transactionsPerPage = 10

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
    <article className="kpi-card transaction-summary-card">
      <div className="kpi-card-topline">
        <span className="kpi-label">{label}</span>
        <span className="kpi-abbreviation" aria-hidden="true">{abbreviation}</span>
      </div>
      <p className="kpi-value">{value}</p>
      <span className="transaction-summary-caption">Across all sample records</span>
    </article>
  )
}

function TransactionsPage() {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<StatusFilter>('All')
  const [sortOrder, setSortOrder] = useState<SortOrder>('date-desc')
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  const completedCount = mockTransactions.filter((transaction) => transaction.status === 'Completed').length
  const pendingCount = mockTransactions.filter((transaction) => transaction.status === 'Pending').length
  const totalValue = mockTransactions.reduce((total, transaction) => total + transaction.amount, 0)

  const visibleTransactions = useMemo(() => {
    return filterTransactions(mockTransactions, { query, status }).sort((first, second) => {
      switch (sortOrder) {
        case 'date-asc':
          return first.date.localeCompare(second.date) || first.orderId.localeCompare(second.orderId)
        case 'amount-desc':
          return second.amount - first.amount
        case 'amount-asc':
          return first.amount - second.amount
        case 'date-desc':
          return second.date.localeCompare(first.date) || second.orderId.localeCompare(first.orderId)
      }
    })
  }, [query, sortOrder, status])

  const pageCount = Math.max(1, Math.ceil(visibleTransactions.length / transactionsPerPage))
  const pageTransactions = visibleTransactions.slice(
    (currentPage - 1) * transactionsPerPage,
    currentPage * transactionsPerPage,
  )
  const hasActiveFilters = query.length > 0 || status !== 'All'

  useEffect(() => {
    const dialog = dialogRef.current
    if (selectedTransaction && dialog && !dialog.open) {
      dialog.showModal()
      closeButtonRef.current?.focus()
    }
  }, [selectedTransaction])

  const toggleSort = (column: SortColumn) => {
    const activeColumn = sortOrder.startsWith('date') ? 'date' : 'amount'
    if (activeColumn !== column) {
      setSortOrder(column === 'date' ? 'date-desc' : 'amount-desc')
      return
    }
    setSortOrder(sortOrder.endsWith('desc') ? `${column}-asc` : `${column}-desc`)
  }

  const sortDirection = (column: SortColumn) =>
    sortOrder === `${column}-asc` ? 'ascending' : sortOrder === `${column}-desc` ? 'descending' : 'none'

  const updateQuery = (value: string) => {
    setQuery(value)
    setCurrentPage(1)
  }

  const updateStatus = (value: StatusFilter) => {
    setStatus(value)
    setCurrentPage(1)
  }

  const resetFilters = () => {
    setQuery('')
    setStatus('All')
    setCurrentPage(1)
  }

  return (
    <main className="dashboard-content transactions-content" id="transactions">
      <section className="page-heading" aria-labelledby="transactions-title">
        <div>
          <p className="eyebrow">ORDER MANAGEMENT</p>
          <h1 id="transactions-title">Transactions</h1>
          <p className="page-description">Review and track recent customer payments.</p>
        </div>
        <div className="date-label">
          <span className="date-label-dot" aria-hidden="true" />
          Sample data
        </div>
      </section>

      <section className="transaction-summary-grid" aria-label="Transaction summaries">
        <SummaryCard label="Total Transactions" value={mockTransactions.length.toLocaleString('en-US')} abbreviation="ALL" />
        <SummaryCard label="Completed" value={completedCount.toLocaleString('en-US')} abbreviation="DONE" />
        <SummaryCard label="Pending" value={pendingCount.toLocaleString('en-US')} abbreviation="WAIT" />
        <SummaryCard label="Total Transaction Value" value={currencyFormatter.format(totalValue)} abbreviation="USD" />
      </section>

      <section className="dashboard-panel transactions-panel" aria-labelledby="transaction-list-title">
        <div className="transactions-panel-heading">
          <div>
            <h2 id="transaction-list-title">All transactions</h2>
            <p className="panel-subtitle">A detailed view of your recent payments</p>
          </div>
          <span className="transaction-count">{visibleTransactions.length} records</span>
        </div>

        <div className="transaction-controls">
          <label className="transaction-search">
            <span className="visually-hidden">Search by order ID or customer name</span>
            <span className="search-icon" aria-hidden="true">⌕</span>
            <input
              type="search"
              value={query}
              onChange={(event) => updateQuery(event.currentTarget.value)}
              placeholder="Search transactions..."
            />
          </label>
          <label className="transaction-select-control">
            <span className="visually-hidden">Filter by status</span>
            <select value={status} onChange={(event) => updateStatus(event.currentTarget.value as StatusFilter)}>
              <option value="All">All statuses</option>
              <option value="Completed">Completed</option>
              <option value="Pending">Pending</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </label>
          <label className="transaction-select-control">
            <span className="visually-hidden">Sort transactions</span>
            <select value={sortOrder} onChange={(event) => setSortOrder(event.currentTarget.value as SortOrder)}>
              <option value="date-desc">Date: newest first</option>
              <option value="date-asc">Date: oldest first</option>
              <option value="amount-desc">Amount: highest first</option>
              <option value="amount-asc">Amount: lowest first</option>
            </select>
          </label>
        </div>

        {visibleTransactions.length > 0 ? (
          <div className="transactions-table-scroll" role="region" aria-label="Transactions table" tabIndex={0}>
            <table className="transactions-table">
              <thead>
                <tr>
                  <th scope="col">Order ID</th>
                  <th scope="col">Customer</th>
                  <th scope="col" aria-sort={sortDirection('date')}>
                    <button
                      className={`sortable-column-button${sortOrder.startsWith('date') ? ' sortable-column-active' : ''}`}
                      type="button"
                      onClick={() => toggleSort('date')}
                    >
                      Date
                      <span className="sort-indicator" aria-hidden="true">
                        {sortOrder.startsWith('date') ? (sortOrder.endsWith('asc') ? '↑' : '↓') : '↕'}
                      </span>
                    </button>
                  </th>
                  <th scope="col" aria-sort={sortDirection('amount')}>
                    <button
                      className={`sortable-column-button${sortOrder.startsWith('amount') ? ' sortable-column-active' : ''}`}
                      type="button"
                      onClick={() => toggleSort('amount')}
                    >
                      Amount
                      <span className="sort-indicator" aria-hidden="true">
                        {sortOrder.startsWith('amount') ? (sortOrder.endsWith('asc') ? '↑' : '↓') : '↕'}
                      </span>
                    </button>
                  </th>
                  <th scope="col">Payment Method</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {pageTransactions.map((transaction: Transaction) => (
                  <tr
                    key={transaction.orderId}
                    className="transaction-row"
                    tabIndex={0}
                    aria-label={`View details for order ${transaction.orderId}, ${transaction.customer}`}
                    aria-haspopup="dialog"
                    onClick={() => setSelectedTransaction(transaction)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        setSelectedTransaction(transaction)
                      }
                    }}
                  >
                    <td className="transaction-order-id">{transaction.orderId}</td>
                    <td className="transaction-customer">{transaction.customer}</td>
                    <td>{formatDate(transaction.date)}</td>
                    <td className="transaction-amount">{currencyFormatter.format(transaction.amount)}</td>
                    <td>{transaction.paymentMethod}</td>
                    <td><span className={`status-badge status-${transaction.status.toLocaleLowerCase()}`}>{transaction.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="transaction-empty-state" role="status">
            <span className="empty-state-mark" aria-hidden="true">⌕</span>
            <h3>No transactions found</h3>
            <p>Try another search or change the status filter.</p>
            {hasActiveFilters && <button className="reset-filters-button" type="button" onClick={resetFilters}>Reset filters</button>}
          </div>
        )}
        {visibleTransactions.length > 0 && (
          <nav className="transaction-pagination" aria-label="Transaction pages">
            <span className="pagination-summary">
              Showing {(currentPage - 1) * transactionsPerPage + 1}–{Math.min(currentPage * transactionsPerPage, visibleTransactions.length)} of {visibleTransactions.length}
            </span>
            <div className="pagination-actions">
              <span className="pagination-page-indicator" aria-current="page">
                Page {currentPage} of {pageCount}
              </span>
              <button
                className="pagination-button"
                type="button"
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                disabled={currentPage === 1}
                aria-label="Previous page"
              >
                Previous
              </button>
              <button
                className="pagination-button"
                type="button"
                onClick={() => setCurrentPage((page) => Math.min(pageCount, page + 1))}
                disabled={currentPage === pageCount}
                aria-label="Next page"
              >
                Next
              </button>
            </div>
          </nav>
        )}
        <p className="sample-note transaction-sample-note">Illustrative sample transactions — not connected to a live store.</p>
      </section>
      {selectedTransaction && (
        <dialog
          className="transaction-detail-dialog"
          ref={dialogRef}
          aria-labelledby="transaction-detail-title"
          onClose={() => setSelectedTransaction(null)}
        >
          <div className="transaction-dialog-heading">
            <div>
              <p className="eyebrow">TRANSACTION DETAILS</p>
              <h2 id="transaction-detail-title">{selectedTransaction.orderId}</h2>
            </div>
            <button
              ref={closeButtonRef}
              className="transaction-dialog-close"
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close transaction details"
              autoFocus
            >
              ×
            </button>
          </div>
          <dl className="transaction-detail-list">
            <div><dt>Customer</dt><dd>{selectedTransaction.customer}</dd></div>
            <div><dt>Date</dt><dd>{formatDate(selectedTransaction.date)}</dd></div>
            <div><dt>Amount</dt><dd>{currencyFormatter.format(selectedTransaction.amount)}</dd></div>
            <div><dt>Payment Method</dt><dd>{selectedTransaction.paymentMethod}</dd></div>
            <div>
              <dt>Status</dt>
              <dd><span className={`status-badge status-${selectedTransaction.status.toLocaleLowerCase()}`}>{selectedTransaction.status}</span></dd>
            </div>
          </dl>
        </dialog>
      )}
    </main>
  )
}

export default TransactionsPage
