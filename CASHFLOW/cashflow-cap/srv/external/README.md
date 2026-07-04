# External service models

CAP consumes your two S/4HANA OData V4 bindings as *remote services*. You already
have both metadata documents (you pasted them). Save them here, then let CAP
generate the model:

1. Save the read metadata as `ZSD_CASHFLOW_READ.edmx`
2. Save the act metadata as `ZSD_CASHFLOW_ACT.edmx`

Then, from the CAP project root, run:

```bash
cds import srv/external/ZSD_CASHFLOW_READ.edmx --as edmx
cds import srv/external/ZSD_CASHFLOW_ACT.edmx  --as edmx
```

`cds import` registers both under `cds.requires` (already pre-filled in
`package.json`) and writes the CSN used by `cashflow-service.cds`.

> The `using { ZSD_CASHFLOW_READ as ext } from './external/ZSD_CASHFLOW_READ'`
> statement resolves to the imported model. If your cds version writes a `.csn`
> instead of keeping the `.edmx`, the `from` path stays the same (extension is
> resolved automatically).

## Credentials (dev)

Put the S/4 backend user (`s23a65`) + password in `.cdsrc-private.json`
(git-ignored), not in `package.json`:

```json
{
  "requires": {
    "ZSD_CASHFLOW_READ": { "[development]": { "credentials": { "username": "s23a65", "password": "••••" } } },
    "ZSD_CASHFLOW_ACT":  { "[development]": { "credentials": { "username": "s23a65", "password": "••••" } } }
  }
}
```

In production, both resolve through the **`S4HANA`** BTP destination
(`http://49.207.9.62:8003`, Basic Auth). The destination is **Proxy Type =
Internet**, so — unlike the on-premise assumption in the two-database addendum —
there is **no Cloud Connector and no `connectivity` service** to bind. CAP only
needs the `destination` (and `xsuaa`) service bound on Cloud Foundry.
