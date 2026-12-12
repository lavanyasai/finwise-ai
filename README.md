# FinWise AI

**Project status — In progress.** The dashboard, persistent transaction API, and local AI insights are implemented. I’ll update this status when the remaining testing and project polish are complete.

FinWise AI is a personal expense tracker. Enter income and expenses manually, see how much is left, and understand where your money goes from a single dashboard. The app stores transactions in a local H2 database and uses a local Ollama model to summarize spending on demand.

## Dashboard

![FinWise AI dashboard](screenshots/dashboard.png)

| Component | What it does |
| --- | --- |
| `SummaryCards.jsx` | Shows balance, total income, and total expenses. Balance is total income minus total expenses. |
| `TransactionForm.jsx` | Collects a description, amount, type, category, and date. Enter positive amounts for both income and expenses and select the appropriate type. |
| `TransactionTable.jsx` | Shows saved transactions newest first, with signed amounts and a delete action for each entry. |
| `ExpenseChart.jsx` | Groups expenses by category and displays a pie chart and category totals. Income is excluded from the chart. |
| `AIInsights.jsx` | Sends a request when you click **Generate insights**, shows progress, and displays the model response or an error. |

For example, entering $3,000 in income, $600 in Housing, $200 in Food, and $100 in Transport gives a balance of $2,100 and total expenses of $900. Adding or deleting a transaction refreshes the totals and chart. The dashboard clears previously generated insights when its transactions change so you can generate a new summary.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Backend | Java 21, Spring Boot 4.2.0, Spring Web MVC, Bean Validation, Gradle Wrapper |
| Persistence | Spring Data JPA and file-based H2 |
| Frontend | React, Vite, plain CSS, Axios, Recharts, Lucide React |
| Local AI | Spring AI 2.1.0, Ollama, Llama 3.2 |
| Verification | JUnit, Spring Boot Test, ESLint, Vite build, HTTP smoke tests |

## How it works

```text
React dashboard → Axios → Vite /api proxy → Spring Boot → Spring Data JPA → H2
                                                 │
                                        POST /api/insights
                                                 ↓
                                       Spring AI → Ollama
```

### Transaction backend

`TransactionController` validates requests and passes them to `TransactionService`. The service uses `TransactionRepository` to create, list, and delete records. H2 stores them in one table and keeps them across restarts. The backend also exposes a summary endpoint for clients that need the totals directly.

| Field | Java type | Details |
| --- | --- | --- |
| `id` | `Long` | Generated database ID |
| `description` | `String` | Required description, up to 255 characters |
| `amount` | `BigDecimal` | Positive amount with up to two decimal places |
| `type` | Enum | `INCOME` or `EXPENSE` |
| `category` | `String` | Required category, up to 255 characters |
| `date` | `LocalDate` | Required date in `YYYY-MM-DD` format |

The backend uses `BigDecimal` to preserve decimal precision for money. React uses integer cents when totaling the displayed transactions and grouping expenses. Axios calls the REST API from `frontend/src/services/api.js`. Vite proxies local requests by default, and Spring Boot also allows direct browser requests from the Vite development origins on port 5173.

### Local AI insights

`AIController` exposes `POST /api/insights`. On each request, `AIService` reads saved transactions, calculates income, expenses, balance, and expense totals per category, and sends those aggregates to Ollama through Spring AI. Individual transaction descriptions and dates stay out of the prompt. The model is asked to provide three concise observations using the supplied figures and to avoid assuming a budget or time period.

If there are no transactions, the dashboard prompts you to add one. If Ollama is unavailable, the card shows an error and the transaction features remain available. Local inference needs no API key.

## Run locally

Install **JDK 21**, **Node.js and npm**, and **Ollama** for the insights feature. The first run needs internet access to download Gradle dependencies, npm packages, and the model.

**1. Start Ollama.** Open the Ollama app or run `ollama serve` in a separate terminal. Then download the model once:

```bash
ollama pull llama3.2
```

Ollama listens on `http://127.0.0.1:11434` by default. For the smaller model, run `ollama pull llama3.2:1b` and set `OLLAMA_MODEL=llama3.2:1b` when starting Spring Boot.

**2. Start Spring Boot** from the repository root:

```bash
cd backend
./gradlew bootRun
```

The API defaults to `http://localhost:8080/api`. With this launch command, the H2 database lives in `backend/data/`. Start only one FinWise backend against that database at a time.

**3. Start Vite** from the repository root in another terminal:

```bash
cd frontend
npm ci
npm run dev
```

Open the URL Vite prints, usually `http://localhost:5173`. Add a few transactions, check the summary cards and chart, and click **Generate insights**.

### Using a different backend port

If port 8080 is occupied, start Spring Boot from `backend/` on port 8081:

```bash
./gradlew bootRun --args='--server.port=8081'
```

Then start Vite from `frontend/` with the matching proxy port:

```bash
FINWISE_BACKEND_PORT=8081 npm run dev
```

You can also put `FINWISE_BACKEND_PORT=8081` in `frontend/.env.local` to keep that setting across terminal sessions. Restart Vite after changing it. To call Spring Boot directly from the browser, set `VITE_API_BASE_URL` to the full API base, for example `http://localhost:8081/api`.

### Troubleshooting

| Symptom | What to check |
| --- | --- |
| Port 8080 is already in use | Use port 8081 and match the Vite proxy port as shown above. |
| Hibernate cannot determine the dialect | Check the preceding JDBC error. During development, another FinWise process held the H2 file open. Stop the duplicate backend before restarting. |
| Vite reports an existing dev process | Check whether the displayed URL already works. Stop the old session before starting a new one. If the old process has exited and its registration is stale, use `npm run dev -- --bypass-lock --port 5173 --strictPort`. |
| Insights endpoint returns 404 | Restart Spring Boot with the current code and check which backend port Vite targets. |
| Insights service returns 503 | Check that Ollama is running and that `ollama list` contains the configured model. |

## REST API

| Method | Endpoint | Result |
| --- | --- | --- |
| POST | `/api/transactions` | Creates a validated transaction and returns it with status `201`. |
| GET | `/api/transactions` | Lists transactions by date and ID, newest first. |
| DELETE | `/api/transactions/{id}` | Returns `204` on deletion or `404` when the ID is missing. |
| GET | `/api/summary` | Returns `balance`, `income`, and `expenses`. |
| POST | `/api/insights` | Returns `{"insights":"..."}`. An empty database returns `422`, and an Ollama failure returns `503`. |

Example expense and follow-up requests using the default backend port:

```bash
curl -X POST http://localhost:8080/api/transactions \
  -H 'Content-Type: application/json' \
  -d '{"description":"Groceries","amount":120.50,"type":"EXPENSE","category":"Food","date":"2026-12-08"}'

curl http://localhost:8080/api/summary
curl -X POST http://localhost:8080/api/insights
```

## Testing and verification

- From `backend/`, run `./gradlew test` for the Spring Boot context test.
- From `frontend/`, run `npm run lint` and `npm run build`.
- HTTP smoke tests covered adding, listing, and deleting transactions, rejecting invalid input, calculating totals, and reloading persisted transactions after a backend restart.
- Integration checks covered local CORS, requests through the Vite proxy, a real Llama 3.2 response, and empty-data and unavailable-Ollama responses. These checks used temporary test data.

## Repository layout

```text
finwise-ai/
├── backend/       Java application, Gradle Wrapper, and tests
├── frontend/      React dashboard, Axios API client, and Vite config
├── screenshots/   Dashboard screenshot
└── README.md
```

## Development approach

I’m building FinWise AI with OpenAI Codex as a coding agent. I set the project scope and use the agent to implement features step by step, run checks, troubleshoot the local setup, and document the application.

1. Built the Java backend and verified the transaction routes, validation, totals, and H2 persistence.
2. Created the React dashboard with sample data, then connected it to Spring Boot with Axios and replaced the samples with saved transactions.
3. Removed the temporary insights preview, installed Ollama, and connected the card to a real local model through Spring AI.
4. Documented the setup, port troubleshooting, and API, and added a dashboard screenshot. Additional automated tests and a short demo video remain on the project checklist.
