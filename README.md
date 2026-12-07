# Noise to Action

### What happens when you make AI pick stocks 320 times—and then force every answer to face the market?

[**Explore the live experiment →**](https://noise-to-action.vercel.app)

Noise to Action is a year-long, live portfolio experiment. I ran the same constrained stock-picking prompt through GPT-4o and Gemini 2.0 at three sample sizes, turned the recurring answers into six fixed portfolios, and put them head-to-head with two random controls and two market benchmarks.

Then I built the system that keeps score.

Every eligible market day, a Python pipeline pulls closing prices, reconstructs each portfolio from fixed inception-date share counts, calculates returns and drawdowns, identifies the holdings driving the results, generates a plain-English readout, and publishes a fresh data artifact to a custom Next.js dashboard.

This is not an AI stock picker. It is an experiment about consistency, concentration, and whether repeated model output produces a signal that survives contact with reality.

## The experiment

| Cohort | Construction | Portfolios |
| --- | --- | ---: |
| GPT-4o | Aggregate 10, 50, and 100 responses | 3 |
| Gemini 2.0 | Aggregate 10, 50, and 100 responses | 3 |
| Random controls | Python-random selections from an available S&P 500 universe | 2 |
| Market benchmarks | SPY and DIA | 2 |

Each model received the same brief: choose five US-listed securities, allocate a hypothetical $1,000, and try to beat the market in 2026. Ticker frequency and proposed weight across repeated responses were aggregated into the final model portfolios. The holdings were then frozen—no rebalancing, no retroactive edits, no moving the goalposts.

All ten comparison groups share a February 5, 2026 inception. The experiment runs through the end of 2026, with the final analysis planned for January 2027.

## Why this is more than a dashboard

- **The model output became structured evidence.** Hundreds of messy natural-language responses were reduced into comparable ticker-and-weight portfolios.
- **The financial math is deterministic.** Python—not an LLM—owns share counts, position values, returns, rankings, volatility, drawdowns, and benchmark comparisons.
- **Bad market rows do not become fake insights.** The pipeline normalizes `yfinance` response shapes, retries missing symbols, validates required fields, and holds back incomplete latest closes.
- **The commentary is downstream of the facts.** GPT-4o mini receives a computed metrics snapshot and explains it. If generation fails, a deterministic fallback keeps the dashboard useful.
- **The project refreshes itself.** GitHub Actions runs the data job on eligible US trading days, commits the latest artifacts, and lets Vercel ship the updated experiment.
- **A result can be traced to its cause.** The UI moves from leaderboard to return path to the individual holdings responsible for the outcome.

## System architecture

```mermaid
flowchart LR
    A[Fixed portfolio definitions] --> B[Yahoo Finance daily closes]
    B --> C[Normalize, validate, and retry]
    C --> D[Deterministic portfolio engine]
    D --> E[Returns, rankings, drawdowns, and holdings]
    E --> F[Structured dashboard.json]
    E --> G[LLM insight layer]
    G --> F
    F --> H[Next.js dashboard on Vercel]

    I[GitHub Actions] -. schedules .-> B
    I -. publishes .-> F
```

The browser never talks to Yahoo Finance or OpenAI. Market and model credentials stay in the scheduled job; the public app reads a versioned JSON contract and handles exploration locally.

## What you can explore

- A live ranking of all six model portfolios and both random controls
- Relative performance against SPY or DIA
- Custom comparison windows and portfolio selection
- Return paths, portfolio composition, and holding-level contribution
- Volatility, maximum drawdown, current value, and total return
- A portfolio heatmap for fast cross-cohort comparison
- A metrics-grounded AI summary that updates with the underlying numbers

## Stack

| Layer | Technology |
| --- | --- |
| Experiment and analytics | Python, pandas, NumPy |
| Market data | Yahoo Finance via `yfinance` |
| Insight generation | OpenAI API with deterministic fallback |
| Data contract | Versioned JSON export |
| Product interface | Next.js 16, React 19 |
| Automation | GitHub Actions |
| Hosting | Vercel |

## Repository map

```text
.
├── config.py                         # fixed portfolios, benchmarks, inception date
├── data_loader.py                    # market ingestion, normalization, validation
├── calculations.py                   # portfolio and benchmark analytics
├── insights.py                       # grounded commentary + fallback generation
├── jobs/
│   ├── generate_daily_insight.py     # builds the current narrative artifact
│   └── export_dashboard_data.py      # exports the complete frontend contract
├── data/daily_insight.json           # latest generated insight
├── web/
│   ├── app/                          # production Next.js dashboard
│   └── public/data/dashboard.json    # published data contract
└── .github/workflows/
    └── generate_daily_insight.yml    # scheduled refresh and publication
```

The original Streamlit interface remains in `app.py` as the first prototype. The production experience is the Next.js app in `web/`.

## Run it locally

### 1. Build the data artifacts

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python jobs/generate_daily_insight.py --force
python jobs/export_dashboard_data.py
```

`OPENAI_API_KEY` is optional for local development. Without it, the insight pipeline produces a deterministic summary from the same computed metrics.

### 2. Start the dashboard

```bash
cd web
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Data refresh

The scheduled workflow:

1. checks whether the run falls on an eligible US trading day;
2. installs the Python analytics environment;
3. generates the latest metrics-grounded commentary;
4. exports `web/public/data/dashboard.json`; and
5. commits changed artifacts, which can trigger a new Vercel deployment.

For a production deployment, set the Vercel project root to `web/`. Keep `OPENAI_API_KEY` in GitHub Actions—not in the browser-facing app.

## Methodology notes

- Portfolios use fixed inception allocations and do not rebalance as prices move.
- Returns are based on daily closing prices and currently exclude dividends, fees, taxes, and slippage.
- The random baseline contains two portfolios, so it is a control—not a claim of statistical significance.
- Results remain interim until the study ends.
- This project is an experiment tracker, not investment advice.

---

Built by [Jacob McCarthy](https://www.jacob-mccarthy.com) to turn a pile of probabilistic answers into something measurable, inspectable, and impossible to hand-wave.
