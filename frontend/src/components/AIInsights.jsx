import { useState } from 'react'
import { Sparkles } from 'lucide-react'
import { generateInsights } from '../services/api'

export default function AIInsights({ hasTransactions, busy }) {
  const [insights, setInsights] = useState('')
  const [error, setError] = useState('')
  const [generating, setGenerating] = useState(false)

  async function handleGenerate() {
    setGenerating(true)
    setError('')
    setInsights('')
    try {
      const response = await generateInsights()
      setInsights(response.insights)
    } catch (failure) {
      switch (failure.response?.status) {
        case 404:
          setError('The insights endpoint is missing. Restart Spring Boot with the latest code and try again.')
          break
        case 422:
          setError('Add a transaction before generating insights.')
          break
        case 503:
          setError('Ollama is unavailable. Check that it is running with the configured model and try again.')
          break
        default:
          setError('Could not generate insights. Check that Spring Boot is running and try again.')
      }
    } finally {
      setGenerating(false)
    }
  }

  return (
    <section className="panel insights" aria-labelledby="insights-heading">
      <div className="insights-header">
        <div>
          <h2 id="insights-heading"><Sparkles size={19} aria-hidden="true" /> AI spending insights</h2>
          {!hasTransactions && <p className="muted">Add a transaction to generate insights.</p>}
        </div>
        <button className="secondary" type="button" onClick={handleGenerate}
          disabled={busy || generating || !hasTransactions}>
          {generating ? 'Generating…' : 'Generate insights'}
        </button>
      </div>
      <div aria-live="polite">
        {insights && <p className="insights-text">{insights}</p>}
      </div>
      {error && <p className="insights-text" role="alert">{error}</p>}
    </section>
  )
}
