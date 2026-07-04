# cashflow-cap

CAP (Node.js) wrapper over the two S/4HANA bindings:

- `ZSD_CASHFLOW_READ` — OpenItems, BankBalances, CollectionsTrend, PartyRisk, Customers, Vendors, GLAccounts
- `ZSD_CASHFLOW_ACT` — CashDocLines (bound actions), ActionLog

## What it gives you now (Phase 1, manual)

- **One unified OData V4 service** at `/cashflow` so the UI has a single origin.
- **`GET /cashflow/cashPosition(horizonDays=90)`** — a *deterministic* running
  cash-position curve (opening bank balance + cumulative AR − cumulative AP,
  bucketed by due date), with the first below-minimum date flagged. No AI.
- **Action forwarders** (`delayVendorPayment`, `flagCollectionsRisk`,
  `blockPayment`, `unblockPayment`) that call the S/4 bound actions.

## Phase 2 hook (later)

The `cashPosition` handler already produces exactly the JSON you'll hand to
OpenAI for the Skill 1 risk narrative; the action forwarders are where BPA
approval gating wraps the write. Nothing else moves.

## Run

```bash
npm install
# place + import the two metadata files (see srv/external/README.md)
cds import srv/external/ZSD_CASHFLOW_READ.edmx --as edmx
cds import srv/external/ZSD_CASHFLOW_ACT.edmx  --as edmx
# put comm-user creds in .cdsrc-private.json, then:
cds watch
```

Service check: <http://localhost:4004/cashflow/$metadata>
Forecast check: <http://localhost:4004/cashflow/cashPosition(horizonDays=90)>

> The freestyle UI5 app in `../cashflow-cockpit` runs **directly** against the
> two S/4 bindings (it does not require this CAP layer to be up). Point it at
> `/cashflow` instead once you want the computed `cashPosition` curve and the
> single-origin setup.

## Connectivity

- **Dev:** hits `http://49.207.9.62:8003` directly (Basic Auth, `sap-client=100`).
- **Prod (CF):** resolves through the **`S4HANA`** BTP destination. Because the
  destination is `Internet` proxy type, bind only `destination` + `xsuaa` — no
  Cloud Connector / `connectivity` service. Add to `mta.yaml`:

  ```yaml
  requires:
    - name: cashflow-destination
    - name: cashflow-xsuaa
  ```
