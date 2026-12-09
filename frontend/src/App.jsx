import { useCallback, useEffect, useState } from 'react'
import { getSummary, getTransactions } from './api.js'
import AddTransactionForm from './components/AddTransactionForm.jsx'
import TransactionList from './components/TransactionList.jsx'

function formatMoney(cents) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'EGP',
  }).format(cents / 100)
}

function App() {
  const [summary, setSummary] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')

  const loadDashboard = useCallback(async () => {
    try {
      const [summaryData, transactionData] = await Promise.all([
        getSummary(),
        getTransactions(),
      ])
      setSummary(summaryData)
      setTransactions(transactionData)
      setError('')
      setStatus('loaded')
    } catch (loadError) {
      setError(loadError.message)
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    // This effect intentionally loads external API data when the dashboard mounts.
    // oxlint-disable-next-line react/set-state-in-effect
    loadDashboard()
  }, [loadDashboard])

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div className="brand-lockup">
          <span className="brand-monogram" aria-hidden="true">M</span>
          <div>
            <p className="eyebrow">The personal ledger</p>
            <h1>Money Tracker</h1>
          </div>
        </div>
        <p className="header-caption">A clear view of what comes in and what goes out.</p>
      </header>

      {status === 'loading' && (
        <p className="state-message" role="status">Loading your dashboard...</p>
      )}

      {status === 'error' && (
        <div className="state-message state-error" role="alert">
          <p>Could not load your dashboard: {error}</p>
          <button className="retry-button" type="button" onClick={loadDashboard}>
            Try again
          </button>
        </div>
      )}

      {status === 'loaded' && (
        <>
          <section className="summary-grid" aria-label="Financial summary">
            <article className="summary-card income-card">
              <h2>Income</h2>
              <p>{formatMoney(summary.totalIncome)}</p>
            </article>
            <article className="summary-card expense-card">
              <h2>Expenses</h2>
              <p>{formatMoney(summary.totalExpenses)}</p>
            </article>
            <article className="summary-card balance-card">
              <h2>Balance</h2>
              <p>{formatMoney(summary.balance)}</p>
            </article>
          </section>

          <AddTransactionForm onCreated={loadDashboard} />

          <TransactionList
            transactions={transactions}
            onDeleted={loadDashboard}
          />
        </>
      )}
    </main>
  )
}

export default App
