# 11. Fraud Detection System

A transparent, **rule-based** engine evaluated synchronously when a payment is
created, plus an admin triage queue. Produces `FraudAlert` rows with a risk score
and level.

## Rules

| Rule (`FraudRule`) | Fires when | Base score |
|--------------------|-----------|-----------|
| `HIGH_AMOUNT` | amount ≥ ₹50,000 (or ≥ 3× the user's 90-day avg) | +35 |
| `VELOCITY` | > 5 transactions in 10 minutes | +30 |
| `NEW_DEVICE` | device not in user's trusted `Device` list | +20 |
| `NEW_LOCATION` | session city ≠ usual cities | +15 |
| `ODD_HOUR` | between 00:00–05:00 IST | +10 |
| `INTERNATIONAL` | card txn flagged international | +25 |
| `BLACKLISTED_BENEFICIARY` | payee on a mock blacklist | +40 |

## Scoring → risk level

```
score = clamp(sum(matched rule weights) + amountFactor, 0, 100)
amountFactor = min(25, amount / 4000)   // larger amounts nudge the score

level = score ≥ 85 → CRITICAL
        score ≥ 70 → HIGH
        score ≥ 55 → MEDIUM
        else        → LOW
```

## Flow

```
PaymentsService.transfer()
  └─ FraudService.evaluate({ user, account, amount, channel, device, session })
       ├─ run rules → matched[], score, level
       ├─ if matched: create FraudAlert (status OPEN, link Transaction)
       │     └─ if level ∈ {HIGH, CRITICAL}: hold txn (status PENDING) + notify
       └─ return { allow: boolean, alert? }
```

- **LOW/MEDIUM:** transaction proceeds; alert logged for analyst review.
- **HIGH/CRITICAL:** transaction is held (`PENDING`), the user gets a security
  notification, and the alert lands at the top of the fraud queue.

## Admin triage — `/admin/fraud`

- Queue sorted by `riskScore`, filterable by `riskLevel`/`status`/`rule`.
- Each alert shows: flagged transaction, rules hit, the user's recent velocity,
  device/location context, and account history.
- Actions: **Confirm** (freeze card/account, status `CONFIRMED`), **False
  positive** (release, status `FALSE_POSITIVE`), **Resolve**.

## Seeded data

The seeder creates **20 fraud alerts** on real high-value debit/transfer
transactions, spread across rules and risk levels and statuses (OPEN/
INVESTIGATING/CONFIRMED/FALSE_POSITIVE) so the queue and analytics are populated
on first run.

## Why rule-based

- **Explainable** — every alert states exactly which rule(s) and score triggered
  it (regulator-friendly, demo-friendly).
- **Deterministic & testable** — unit tests assert "amount X + new device →
  HIGH".
- **Extensible** — new rules are pure functions added to the evaluator; an ML
  scorer could later run alongside as one more signal.
