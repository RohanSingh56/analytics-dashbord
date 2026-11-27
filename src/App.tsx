import { useEffect, useState } from 'react'
import './App.css'
import CustomerInsightsPage from './components/CustomerInsightsPage'
import KpiCard from './components/KpiCard'
import RevenueChart, { type DateRange } from './components/RevenueChart'
import ReportsPage from './components/ReportsPage'
import SalesBreakdown from './components/SalesBreakdown'
import TransactionsPage from './components/TransactionsPage'
import { mockKpis, mockRevenue, mockSalesChannels } from './data/mockAnalytics'

type Page = 'overview' | 'transactions' | 'reports' | 'customers'

function getPageFromHash(): Page {
  if (window.location.hash === '#transactions') return 'transactions'
  if (window.location.hash === '#reports') return 'reports'
  if (window.location.hash === '#customers') return 'customers'
  return 'overview'
}

type NavigationItemProps = {
  label: string
  active?: boolean
  href: string
}

function NavigationItem({ label, active = false, href }: NavigationItemProps) {
  return (
    <a
      className={`navigation-item${active ? ' navigation-item-active' : ''}`}
      href={href}
      aria-current={active ? 'page' : undefined}
    >
      <span className="navigation-indicator" aria-hidden="true" />
      <span>{label}</span>
    </a>
  )
}

function Sidebar({ currentPage }: { currentPage: Page }) {
  return (
    <aside className="sidebar">
      <a className="brand" href="#overview" aria-label="Northstar Analytics home">
        <span className="brand-mark" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        <span className="brand-name">Northstar</span>
      </a>

      <div className="sidebar-section-label">WORKSPACE</div>
      <nav className="sidebar-navigation" aria-label="Main navigation">
        <NavigationItem label="Overview" href="#overview" active={currentPage === 'overview'} />
        <NavigationItem label="Transactions" href="#transactions" active={currentPage === 'transactions'} />
        <NavigationItem label="Customer Insights" href="#customers" active={currentPage === 'customers'} />
        <NavigationItem label="Reports" href="#reports" active={currentPage === 'reports'} />
      </nav>

      <div className="sidebar-footer">
        <span className="workspace-avatar" aria-hidden="true">NS</span>
        <span className="workspace-details">
          <strong>Northstar Store</strong>
          <span>Portfolio workspace</span>
        </span>
        <span className="workspace-menu" aria-hidden="true">•••</span>
      </div>
    </aside>
  )
}

function App() {
  const [currentPage, setCurrentPage] = useState<Page>(getPageFromHash)
  const [revenueRange, setRevenueRange] = useState<DateRange>(30)
  const revenueForRange = mockRevenue.slice(-revenueRange)

  useEffect(() => {
    const updatePage = () => {
      setCurrentPage(getPageFromHash())
    }

    window.addEventListener('hashchange', updatePage)
    return () => window.removeEventListener('hashchange', updatePage)
  }, [])

  return (
    <div className="dashboard-shell" id="overview">
      <Sidebar currentPage={currentPage} />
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
        ) : currentPage === 'customers' ? (
          <CustomerInsightsPage />
        ) : (
          <main className="dashboard-content">
            <section className="page-heading" aria-labelledby="page-title">
              <div>
                <p className="eyebrow">STORE PERFORMANCE</p>
                <h1 id="page-title">Overview</h1>
                <p className="page-description">
                  Sample ecommerce performance at a glance.
                </p>
              </div>
              <div className="date-label">
                <span className="date-label-dot" aria-hidden="true" />
                Demo data
              </div>
            </section>

            <section className="kpi-grid" aria-label="Key performance indicators">
              {mockKpis.map((metric) => (
                <KpiCard key={metric.label} metric={metric} />
              ))}
            </section>

            <section className="analytics-grid" aria-label="Revenue analytics">
              <RevenueChart
                points={revenueForRange}
                range={revenueRange}
                onRangeChange={setRevenueRange}
              />
              <SalesBreakdown channels={mockSalesChannels} />
            </section>

            <section className="demo-disclaimer" aria-label="Sample data notice">
              <span className="disclaimer-mark" aria-hidden="true">i</span>
              <p>
                All figures shown are illustrative sample data for this portfolio
                dashboard and do not represent a real business.
              </p>
            </section>
          </main>
        )}
      </div>
    </div>
  )
}

export default App
