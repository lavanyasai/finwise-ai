import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
})

export const getSummary = () => api.get('/summary').then(({ data }) => data)
export const getTransactions = (signal) => api.get('/transactions', { signal }).then(({ data }) => data)
export const addTransaction = (transaction) =>
  api.post('/transactions', transaction).then(({ data }) => data)
export const deleteTransaction = (id) => api.delete(`/transactions/${id}`)
export const generateInsights = () => api.post('/insights', null, { timeout: 90_000 })
  .then(({ data }) => data)
