sap.ui.define([
	"abc/cashflow/controller/BaseController",
	"abc/cashflow/model/formatter",
	"sap/ui/model/json/JSONModel",
	"sap/ui/core/format/DateFormat",
	"sap/m/MessageToast"
], function (BaseController, formatter, JSONModel, DateFormat, MessageToast) {
	"use strict";

	var oDate = DateFormat.getDateInstance({ style: "medium" });

	return BaseController.extend("abc.cashflow.controller.Dashboard", {
		formatter: formatter,

		onInit: function () {
			this.getView().setModel(new JSONModel({
				kpi: {}, projection: [], banks: [], trend: []
			}), "viz");
			this.getRouter().getRoute("dashboard").attachPatternMatched(this._load, this);
		},

		onRefresh: function () {
			this._load();
		},

		onOpenItems: function () { this.navTo("openItems"); },
		onActionLog: function () { this.navTo("actionLog"); },

		_load: async function () {
			var oPage = this.byId("dashPage");
			oPage.setBusy(true);
			try {
				var oModel = this.getModel(); // read binding (default)
				var aResults = await Promise.all([
					oModel.bindList("/OpenItems").requestContexts(0, 2000),
					oModel.bindList("/BankBalances").requestContexts(0, 500),
					oModel.bindList("/CollectionsTrend").requestContexts(0, 1000)
				]);
				var items = aResults[0].map(function (c) { return c.getObject(); });
				var banks = aResults[1].map(function (c) { return c.getObject(); });
				var trend = aResults[2].map(function (c) { return c.getObject(); });

				this._build(items, banks, trend);
			} catch (e) {
				MessageToast.show(this.getResourceBundle().getText("errLoad") + " " + (e.message || e));
			} finally {
				oPage.setBusy(false);
			}
		},

		_build: function (items, banks, trend) {
			// ---- opening balance = latest snapshot of primary account(s) ----
			var latest = {};
			banks.forEach(function (b) {
				var cur = latest[b.bank_account_id];
				if (!cur || b.value_date > cur.value_date) { latest[b.bank_account_id] = b; }
			});
			var snaps = Object.keys(latest).map(function (k) { return latest[k]; });
			var primary = snaps.filter(function (b) {
				return b.is_primary_account && b.is_primary_account !== "N" && String(b.is_primary_account).trim() !== "";
			});
			var pool = primary.length ? primary : snaps;
			var opening = pool.reduce(function (s, b) { return s + Number(b.available_balance || 0); }, 0);
			var minimum = pool.reduce(function (s, b) { return s + Number(b.minimum_balance_required || 0); }, 0);

			// ---- AR / AP totals ----
			var totalAR = 0, totalAP = 0;
			items.forEach(function (it) {
				var amt = Math.abs(Number(it.amount_local_ccy || 0));
				if (it.account_type === "D") { totalAR += amt; }
				else if (it.account_type === "K") { totalAP += amt; }
			});

			// ---- deterministic running cash-position curve, bucketed by due date ----
			var buckets = {};
			items.forEach(function (it) {
				if (!it.due_date) { return; }
				buckets[it.due_date] = buckets[it.due_date] || { inflow: 0, outflow: 0 };
				var amt = Math.abs(Number(it.amount_local_ccy || 0));
				if (it.account_type === "D") { buckets[it.due_date].inflow += amt; }
				else if (it.account_type === "K") { buckets[it.due_date].outflow += amt; }
			});
			var dates = Object.keys(buckets).sort();
			var running = opening, shortfallDate = null, shortfallAmount = 0;
			var projection = [{ posDate: this.getResourceBundle().getText("today"), runningBalance: opening, minimum: minimum }];
			dates.forEach(function (d) {
				running += buckets[d].inflow - buckets[d].outflow;
				if (running < minimum && !shortfallDate) { shortfallDate = d; shortfallAmount = minimum - running; }
				projection.push({ posDate: d, runningBalance: running, minimum: minimum });
			});

			// ---- bank balances series ----
			var bankSeries = snaps.map(function (b) {
				return { label: (b.bank_name || b.bank_account_id), balance: Number(b.available_balance || 0), min: Number(b.minimum_balance_required || 0) };
			});

			// ---- collections trend series ----
			var trendSeries = trend.map(function (t) {
				return {
					period: formatter.yyyymm(t.period_month),
					periodRaw: t.period_month,
					customer: t.customer_id,
					avgDays: Number(t.avg_days_to_pay || 0),
					flag: t.payment_trend_flag
				};
			}).sort(function (a, b) { return a.periodRaw < b.periodRaw ? -1 : 1; });

			var oViz = this.getView().getModel("viz");
			oViz.setData({
				kpi: {
					opening: opening,
					totalAR: totalAR,
					totalAP: totalAP,
					net: opening + totalAR - totalAP,
					shortfallAmount: shortfallAmount,
					shortfallDateText: shortfallDate
						? this.getResourceBundle().getText("shortfallOn", [oDate.format(new Date(shortfallDate))])
						: this.getResourceBundle().getText("noShortfall")
				},
				projection: projection,
				banks: bankSeries,
				trend: trendSeries
			});

			this._applyVizProps();
		},

		_applyVizProps: function () {
			var oRb = this.getResourceBundle();
			var oPos = this.byId("idPositionChart");
			if (oPos) {
				oPos.setVizProperties({
					title: { visible: false },
					plotArea: { dataLabel: { visible: false }, window: { start: null, end: null } },
					valueAxis: { title: { text: oRb.getText("axisInr") } },
					categoryAxis: { title: { visible: false } },
					legend: { visible: true },
					interaction: { selectability: { mode: "single" } }
				});
			}
			var oBank = this.byId("idBankChart");
			if (oBank) {
				oBank.setVizProperties({ title: { visible: false }, valueAxis: { title: { text: oRb.getText("axisInr") } }, plotArea: { dataLabel: { visible: false } } });
			}
			var oTrend = this.byId("idTrendChart");
			if (oTrend) {
				oTrend.setVizProperties({ title: { visible: false }, valueAxis: { title: { text: oRb.getText("axisDays") } }, plotArea: { dataLabel: { visible: true } } });
			}
		}
	});
});
