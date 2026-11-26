import { useState } from 'react'
import './App.css'
import CustomerInsightsPage from './components/CustomerInsightsPage'
import ReportsPage from './components/ReportsPage'
import TransactionsPage from './components/TransactionsPage'

type Page = 'overview' | 'transactions' | 'reports' | 'customers'


function App() {
  const [currentPage, setCurrentPage] = useState()

  return (
    <div className="dashboard-shell" id="overview">
      <div className="dashboard-main">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <span className="breadcrumb-divider" aria-hidden="true">/</span>
            <strong>
              {currentPage === 'transactions'
                ? 'Transactions'
                : currentPage === 'reports'
                  ? 'Reports'
                  : currentPage === 'customers'
                    ? 'Customer Insights'
                    : 'Analytics'}
            </strong>
          </div>
          <div className="topbar-profile" aria-label="Signed in as Jordan Davis">
            <span className="profile-name">Jordan Davis</span>
            <span className="profile-avatar" aria-hidden="true">JD</span>
          </div>
        </header>

        {currentPage === 'transactions' ? (
          <TransactionsPage />
        ) : currentPage === 'reports' ? (
          <ReportsPage />
        ) : currentPage === 'customers' && (
          <CustomerInsightsPage />
        )}
      </div>
    </div>
  )
}

export default App
