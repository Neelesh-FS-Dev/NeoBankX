# 10. AI Financial Advisor

A **deterministic, data-grounded** advisor — no external LLM required. It reads
the user's real seeded aggregates and produces human-readable insights and
answers. (The interface is LLM-ready: `AiModule` could later delegate phrasing to
a model while keeping the numbers computed locally.)

## Capabilities

1. **Analyze spending** — month-over-month deltas per category.
2. **Suggest savings** — flag the fastest-growing discretionary categories and
   quantify annualized impact.
3. **Explain a transaction** — categorize and contextualize ("this is your 6th
   Swiggy order this month, ₹2,840 total").
4. **Recommend budgets** — propose category caps from trailing averages.
5. **Calculate affordability** — given a target purchase, weigh balance, income,
   commitments (EMIs), and savings rate.

## How insights are generated

```
GET /ai/insights
→ AiService.buildInsights(userId):
   1. pull this-month vs last-month category sums (groupBy on Transaction)
   2. pull income, balances, active EMIs, savings rate
   3. run rule templates → ranked InsightCard[]
```

### Example insight (template → output)

Template: *food-delivery growth*
```
if foodThisMonth > foodLastMonth * 1.15:
  delta% = (foodThisMonth/foodLastMonth - 1)
  monthlySaving = round((foodThisMonth - foodLastMonth) , -2)   // to nearest 100
  annual = monthlySaving * 12
```
Output:
> "Your food delivery spending increased by **24%** this month. Reducing it by
> **₹3,000** could increase your annual savings by **₹36,000**."

### Other templates

- **Subscription creep:** "You have 4 active subscriptions totaling ₹1,196/mo."
- **Salary-to-savings:** "You saved 18% of your salary this month — up from 12%."
- **Big spend:** "₹22,000 at MakeMyTrip is your largest spend this month."
- **Budget breach:** "Shopping is at 112% of your ₹15,000 budget with 9 days left."
- **Idle cash:** "₹2.4L is sitting in savings — an FD at 7% could earn ~₹16,800/yr."

## Q&A — `POST /ai/ask { question }`

A lightweight intent matcher routes the question to a calculator and returns an
answer **plus the metrics it used** (so the UI can show the math):

| Intent | Example question | Computation |
|--------|------------------|-------------|
| affordability | "Can I afford a ₹40,000 phone?" | balance − upcoming EMIs − typical monthly spend vs price; verdict + months-to-save |
| category spend | "How much did I spend on food?" | sum(Transaction, category=FOOD, this month) |
| savings | "How much did I save this month?" | income − expenses; rate |
| largest | "What was my biggest expense?" | max(amount) debit |
| compare | "Is my shopping up or down?" | this vs last month delta |

Response:
```json
{ "answer": "A ₹40,000 phone is affordable. After your ₹12,400 upcoming EMI and
   typical ₹28,000 monthly spend, you'd retain ₹19,600 buffer.",
  "metrics": { "balance": 60000, "upcomingEmi": 12400, "typicalSpend": 28000,
               "verdict": "affordable" } }
```

## Why deterministic

- **Reproducible** for demos and tests (same data → same advice).
- **Truthful** — every number is computed from the ledger, never hallucinated.
- **Zero cost / offline** — no API keys, fits the "runs locally" rule.
- **Swappable** — phrasing can later be delegated to a Claude model with the
  computed metrics passed as grounded context.
