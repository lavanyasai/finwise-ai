import { Plus } from 'lucide-react'

export default function TransactionForm({ onAdd, busy }) {
  async function handleSubmit(event) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const fields = Object.fromEntries(new FormData(form))
    const description = fields.description.trim()
    const category = fields.category.trim()
    if (!description || !category) {
      const field = form.elements.namedItem(description ? 'category' : 'description')
      field.setCustomValidity('Enter a value.')
      field.reportValidity()
      return
    }

    const saved = await onAdd({ ...fields, description, category })
    if (saved) form.reset()
  }

  const now = new Date()
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
    .toISOString().slice(0, 10)

  return (
    <section className="panel" aria-labelledby="form-heading">
      <h2 id="form-heading">Add transaction</h2>
      <form onSubmit={handleSubmit} onInput={(event) => event.target.setCustomValidity('')}>
        <fieldset className="transaction-form" disabled={busy}>
          <label className="full-width">Description
            <input name="description" placeholder="e.g. Groceries" maxLength={255} required />
          </label>
          <label>Amount ($)
            <input name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required />
          </label>
          <label>Type
            <select name="type" defaultValue="EXPENSE">
              <option value="EXPENSE">Expense</option>
              <option value="INCOME">Income</option>
            </select>
          </label>
          <label>Category
            <input name="category" placeholder="e.g. Food" maxLength={255} required />
          </label>
          <label>Date
            <input name="date" type="date" defaultValue={localDate} required />
          </label>
          <button className="primary full-width" type="submit">
            <Plus size={17} aria-hidden="true" /> Add transaction
          </button>
        </fieldset>
      </form>
    </section>
  )
}
