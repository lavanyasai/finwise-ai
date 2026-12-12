import { Trash2 } from 'lucide-react'
import { formatCurrency } from '../formatCurrency'

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
})

export default function TransactionTable({ transactions, onDelete, busy }) {
  return (
    <section className="panel" aria-labelledby="transactions-heading">
      <h2 id="transactions-heading">Transactions</h2>
      {transactions.length === 0 ? <p className="muted">No transactions yet.</p> : (
        <div className="table-scroll">
          <table>
            <thead>
              <tr><th scope="col">Description</th><th scope="col">Category</th><th scope="col">Date</th>
                <th scope="col" className="amount">Amount</th><th scope="col">Action</th></tr>
            </thead>
            <tbody>
              {transactions.map(({ id, description, category, date, amount, type }) => (
                <tr key={id}>
                  <th scope="row">{description}</th>
                  <td>{category}</td>
                  <td className="date">{dateFormatter.format(new Date(date))}</td>
                  <td className={`amount ${type === 'INCOME' ? 'positive' : ''}`}>
                    {type === 'INCOME' ? '+' : '−'}{formatCurrency(amount)}
                  </td>
                  <td><button className="delete" type="button" aria-label={`Delete ${description}`}
                    disabled={busy} onClick={() => onDelete(id)}><Trash2 size={17} aria-hidden="true" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
