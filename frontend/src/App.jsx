import { useEffect, useState } from 'react'
import { Wallet } from 'lucide-react'
import AIInsights from './components/AIInsights'
import ExpenseChart from './components/ExpenseChart'
import SummaryCards from './components/SummaryCards'
import TransactionForm from './components/TransactionForm'
import TransactionTable from './components/TransactionTable'
import * as api from './services/api'
import './App.css'

export default function App() {
  const [transactions, setTransactions] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [transactionRevision, setTransactionRevision] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    api.getTransactions(controller.signal)
      .then((rows) => {
        if (!controller.signal.aborted) setTransactions(rows)
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError('Could not load transactions. Make sure the Spring Boot backend is running.')
        }
      })
    return () => controller.abort()
  }, [loadAttempt])

  const spending = new Map()
  let income = 0
  let expenses = 0

  for (const transaction of transactions ?? []) {
    const cents = Math.round(transaction.amount * 100)
    if (transaction.type === 'INCOME') {
      income += cents
    } else {
      expenses += cents
      spending.set(transaction.category, (spending.get(transaction.category) ?? 0) + cents)
    }
  }

  const categories = [...spending].map(([name, cents]) => ({ name, amount: cents / 100 }))
    .sort((first, second) => second.amount - first.amount)
  const orderedTransactions = [...(transactions ?? [])].sort((first, second) =>
    second.date.localeCompare(first.date) || second.id - first.id)

  async function addTransaction(fields) {
    setBusy(true)
    setError('')
    try {
      const saved = await api.addTransaction(fields)
      setTransactions((current) => [...current, saved])
      setTransactionRevision((revision) => revision + 1)
      return true
    } catch {
      setError('Could not confirm the transaction was saved. Refresh to check before submitting again.')
      return false
    } finally {
      setBusy(false)
    }
  }

  async function deleteTransaction(id) {
    setBusy(true)
    setError('')
    try {
      await api.deleteTransaction(id)
      setTransactions((current) => current.filter((transaction) => transaction.id !== id))
      setTransactionRevision((revision) => revision + 1)
    } catch {
      setError('Could not confirm the transaction was deleted. Refresh to check its status.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div className="brand"><Wallet size={23} aria-hidden="true" /><h1>FinWise AI</h1></div>
      </header>
      {error && <p className="panel" role="alert">{error}</p>}
      {transactions === null ? (
        error ? <button className="secondary" onClick={() => {
          setError('')
          setLoadAttempt((attempt) => attempt + 1)
        }}>Retry loading transactions</button> : <p role="status">Loading transactions…</p>
      ) : (
        <>
          <SummaryCards balance={(income - expenses) / 100} income={income / 100} expenses={expenses / 100} />
          <div className="dashboard-grid">
            <TransactionForm onAdd={addTransaction} busy={busy} />
            <ExpenseChart categories={categories} />
          </div>
          <TransactionTable transactions={orderedTransactions} onDelete={deleteTransaction} busy={busy} />
          <AIInsights key={transactionRevision} hasTransactions={transactions.length > 0} busy={busy} />
        </>
      )}
    </main>
  )
}
