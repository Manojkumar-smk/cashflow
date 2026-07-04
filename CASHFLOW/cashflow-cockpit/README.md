# cashflow-cockpit (freestyle SAPUI5)

Manual treasury cockpit. Consumes your two S/4HANA V4 bindings **directly**
(no CAP required for this phase):

- read: `zsb_cashflow_read` → dashboard KPIs, charts, open-item list
- act:  `zsb_cashflow_act`  → user-triggered bound actions + audit log

## Screens

| Route | View | What it shows |
|-------|------|---------------|
| `` (default) | Dashboard | 4 KPI tiles; **projected cash-position curve** (deterministic running balance by due date, min-balance line); **bank balances** column chart; **collections trend** line chart. All interactive VizFrames. |
| `openItems` | Open Items | Filterable AR/AP table. Select a line → contextual action toolbar. |
| `actionLog` | Action Log | Audit trail from `ActionLog` (source = MANUAL now, AI later). |

## Actions wired to the act binding

| Button (visible for) | S/4 bound action | Parameters collected |
|----------------------|------------------|----------------------|
| Flag Collections Risk (AR) | `flagCollectionsRisk` | reason |
| Post Customer Payment (AR) | `postCustomerPayment` | payment_date, bank_account_id |
| Delay Payment (AP) | `delayVendorPayment` | new_due_date, reason |
| Block Payment (AP) | `blockPayment` | reason |
| Unblock Payment (AP) | `unblockPayment` | — |
| Post Vendor Payment (AP) | `postVendorPayment` | payment_date, bank_account_id |

`source` is hard-set to `MANUAL` and `ai_run_id` is empty in this phase. When
Skill 2/3 come online, the same buttons carry the AI run id and route through
BPA — the UI barely changes.

## Run (local, VS Code)

```bash
npm install
npm start        # ui5 serve, proxies /sap → http://49.207.9.62:8003 (client 100)
# open http://localhost:8080/index.html   (note: full path, no bare "/")
```

Auth: the fiori-tools-proxy prompts for your backend user (`s23a65`) on the
first backend call.

## Run (SAP Business Application Studio)

Use the **`S4HANA`** destination instead of the raw URL — in `ui5.yaml`:

```yaml
backend:
  - path: /sap
    destination: S4HANA
```

The `S4HANA` destination is Proxy Type `Internet` with Basic Auth, so it works
from BAS with no Cloud Connector. Serve via `fiori run` or the launchpad sandbox.

## Notes / assumptions

- Primary account for KPIs = `BankBalances` rows where `is_primary_account` is
  set (not `N`/blank); falls back to all accounts if none match.
- `account_type` D = AR (inflow), K = AP (outflow); the read view is already
  filtered to open D+RV / K+KR items.
- The projected-shortfall KPI uses the same deterministic logic as
  `cashPosition` in the CAP layer, so the two agree.
