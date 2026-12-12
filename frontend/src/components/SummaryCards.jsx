import { ArrowDownLeft, ArrowUpRight, Wallet } from 'lucide-react'
import { formatCurrency } from '../formatCurrency'

export default function SummaryCards({ balance, income, expenses }) {
  const cards = [
    { label: 'Balance', amount: balance, Icon: Wallet, tone: 'balance' },
    { label: 'Income', amount: income, Icon: ArrowDownLeft, tone: 'income' },
    { label: 'Expenses', amount: expenses, Icon: ArrowUpRight, tone: 'expense' },
  ]

  return (
    <section className="summary-grid" aria-label="Financial summary">
      {cards.map(({ label, amount, Icon, tone }) => (
        <div className={`summary-card ${tone}`} key={label}>
          <span className="summary-icon"><Icon size={20} aria-hidden="true" /></span>
          <h2>{label}</h2>
          <p>{formatCurrency(amount)}</p>
        </div>
      ))}
    </section>
  )
}
