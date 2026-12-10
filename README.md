# FinWise AI

**Project status — In progress.** I’m actively building FinWise AI and will update this README once the application is complete.

FinWise AI is a personal expense tracker for manually recording income and expenses, checking your balance, and understanding where your money goes. The project is designed as a single-page dashboard with a Java REST API and a local database.

## Dashboard

- **Summary cards** show balance, total income, and total expenses. Balance is income minus expenses.
- **Transaction form** captures a description, amount, type, category, and date.
- **Transaction table** lists entries newest first and lets you delete them.
- **Spending chart** groups expenses by category in a pie chart.
- **AI spending insights** generates three short observations from income, expenses, and category totals. A local Ollama model will receive those aggregate figures when you click **Generate insights**.

## Technology stack

| Layer | Technologies | Status |
| --- | --- | --- |
| Backend | Java 21, Spring Boot 4.2, Spring Web MVC, Bean Validation, Gradle Wrapper | Implemented |
| Data | Spring Data JPA, file-based H2, and Java `BigDecimal` for monetary amounts | Implemented |
| Frontend | React, Vite, plain CSS, Axios for API requests, Recharts for the pie chart, and Lucide React for icons | Planned |
| Local AI | Spring AI with Ollama and Llama 3.2 | Planned |
| Testing | JUnit 5 and Spring Boot Test | Application startup test in place |

The transaction APIs are implemented. The React dashboard is next, followed by local AI integration and additional tests. The planned AI feature runs through Ollama and requires no paid API key.

## Run the backend

Install JDK 21 and run these commands from the repository root. The first run needs internet access to download Gradle and the project dependencies.

```bash
cd backend
./gradlew bootRun
```

The API is available at `http://localhost:8080/api`. With this launch command, H2 stores transactions in `backend/data/` so they survive restarts. Run `./gradlew test` from `backend/` to execute the backend tests.

### API endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/transactions` | Validate and create a transaction |
| GET | `/api/transactions` | List transactions newest first |
| DELETE | `/api/transactions/{id}` | Delete a transaction by ID |
| GET | `/api/summary` | Return balance, income, and expenses |
| POST | `/api/insights` | Generate a short spending summary (planned) |

Example request to create an expense:

```bash
curl -X POST http://localhost:8080/api/transactions \
  -H 'Content-Type: application/json' \
  -d '{"description":"Groceries","amount":120.50,"type":"EXPENSE","category":"Food","date":"2026-12-08"}'
```

## Development approach

I’m building FinWise AI with OpenAI Codex as a coding agent. I set the scope and build the project step by step, using the agent to help implement features, check behavior, and document the application.
