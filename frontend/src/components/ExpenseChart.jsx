import { Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { formatCurrency } from '../formatCurrency'

const colors = ['#386457', '#789a63', '#d39c50', '#657eb0', '#a46b88', '#538f97']

export default function ExpenseChart({ categories }) {
  const data = categories.map((category, index) => ({
    ...category,
    fill: colors[index % colors.length],
  }))

  return (
    <section className="panel" aria-labelledby="spending-heading">
      <h2 id="spending-heading">Spending breakdown</h2>
      {data.length === 0 ? <p className="muted">Add an expense to see spending by category.</p> : (
        <div className="chart-layout">
          <div className="chart">
            <ResponsiveContainer width="100%" height={190}>
              <PieChart>
                <Pie data={data} dataKey="amount" nameKey="name" outerRadius="90%" stroke="#fff" />
                <Tooltip formatter={(amount) => formatCurrency(amount)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="chart-legend">
            {data.map(({ name, amount, fill }) => (
              <li key={name}>
                <span className="legend-dot" style={{ backgroundColor: fill }} aria-hidden="true" />
                <span>{name}</span><strong>{formatCurrency(amount)}</strong>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
