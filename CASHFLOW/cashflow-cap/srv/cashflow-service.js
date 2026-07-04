const cds = require('@sap/cds');

module.exports = class CashflowService extends cds.ApplicationService {
  async init() {
    const read = await cds.connect.to('ZSD_CASHFLOW_READ');
    const actn = await cds.connect.to('ZSD_CASHFLOW_ACT');

    // --- Transparently forward all READ projections to the S/4 read binding ---
    for (const entity of ['OpenItems', 'BankBalances', 'CollectionsTrend', 'PartyRisk', 'Customers', 'Vendors', 'GLAccounts']) {
      this.on('READ', entity, req => read.run(req.query));
    }
    this.on('READ', 'ActionLog', req => actn.run(req.query));

    // --- Deterministic cash position (no AI). Running balance = opening bank
    //     balance + cumulative AR inflows - cumulative AP outflows, bucketed by
    //     due date. This is the "manual" forecast; Skill 1 later replaces the
    //     risk narrative with an OpenAI call over this same curve. ---
    this.on('cashPosition', async req => {
      const horizon = req.data.horizonDays || 90;

      const banks = await read.run(SELECT.from('ZSD_CASHFLOW_READ.BankBalances'));
      const items = await read.run(SELECT.from('ZSD_CASHFLOW_READ.OpenItems'));

      // Opening balance = latest snapshot of the primary account(s).
      const latestByAccount = {};
      for (const b of banks) {
        const cur = latestByAccount[b.bank_account_id];
        if (!cur || b.value_date > cur.value_date) latestByAccount[b.bank_account_id] = b;
      }
      const snaps = Object.values(latestByAccount);
      const primary = snaps.filter(b => b.is_primary_account && b.is_primary_account !== 'N' && b.is_primary_account.trim() !== '');
      const pool = primary.length ? primary : snaps;
      const opening = pool.reduce((s, b) => s + Number(b.available_balance || 0), 0);
      const minimum = pool.reduce((s, b) => s + Number(b.minimum_balance_required || 0), 0);
      const currency = (pool[0] && pool[0].currency) || 'INR';

      // Bucket open items by due date. account_type D = AR inflow, K = AP outflow.
      const today = new Date();
      const horizonEnd = new Date(today.getTime() + horizon * 864e5);
      const buckets = {};
      for (const it of items) {
        if (!it.due_date) continue;
        const d = new Date(it.due_date);
        if (d > horizonEnd) continue;
        const key = it.due_date;
        buckets[key] = buckets[key] || { inflow: 0, outflow: 0 };
        const amt = Math.abs(Number(it.amount_local_ccy || 0));
        if (it.account_type === 'D') buckets[key].inflow += amt;
        else if (it.account_type === 'K') buckets[key].outflow += amt;
      }

      const dates = Object.keys(buckets).sort();
      let running = opening, totalIn = 0, totalOut = 0;
      let shortfallDate = null, shortfallAmount = 0;
      const curve = [];
      for (const d of dates) {
        const { inflow, outflow } = buckets[d];
        totalIn += inflow; totalOut += outflow;
        running += inflow - outflow;
        const below = running < minimum;
        if (below && !shortfallDate) { shortfallDate = d; shortfallAmount = minimum - running; }
        curve.push({
          posDate: d, inflow, outflow, netFlow: inflow - outflow,
          runningBalance: running, belowMinimum: below
        });
      }

      return {
        openingBalance: opening, minimumRequired: minimum,
        totalInflow: totalIn, totalOutflow: totalOut,
        shortfallDate, shortfallAmount, currency, curve
      };
    });

    // --- Action forwarders: bind to a specific CashDocLines row, invoke the
    //     S/4 bound action. Kept thin so BPA gating can wrap them in Phase 2. ---
    const bindKey = d => `CashDocLines(company_code='${d.companyCode}',fiscal_year='${d.fiscalYear}',document_no='${d.documentNo}',line_item='${d.lineItem}')`;

    this.on('delayVendorPayment', async req => {
      const d = req.data;
      await actn.send({ query: `POST /${bindKey(d)}/com.sap.gateway.srvd_a2x.zsd_cashflow_act.v0001.delayVendorPayment`,
        data: { new_due_date: d.newDueDate, reason: d.reason || 'Manual delay', source: 'MANUAL', ai_run_id: '' } });
      return 'OK';
    });
    this.on('flagCollectionsRisk', async req => {
      const d = req.data;
      await actn.send({ query: `POST /${bindKey(d)}/com.sap.gateway.srvd_a2x.zsd_cashflow_act.v0001.flagCollectionsRisk`,
        data: { reason: d.reason || 'Manual flag', source: 'MANUAL', ai_run_id: '' } });
      return 'OK';
    });
    this.on('blockPayment', async req => {
      const d = req.data;
      await actn.send({ query: `POST /${bindKey(d)}/com.sap.gateway.srvd_a2x.zsd_cashflow_act.v0001.blockPayment`,
        data: { reason: d.reason || 'Manual block', source: 'MANUAL', ai_run_id: '' } });
      return 'OK';
    });
    this.on('unblockPayment', async req => {
      const d = req.data;
      await actn.send({ query: `POST /${bindKey(d)}/com.sap.gateway.srvd_a2x.zsd_cashflow_act.v0001.unblockPayment`, data: {} });
      return 'OK';
    });

    await super.init();
  }
};
