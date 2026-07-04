sap.ui.define([
	"sap/ui/core/format/NumberFormat",
	"sap/ui/core/format/DateFormat"
], function (NumberFormat, DateFormat) {
	"use strict";

	var oInr = NumberFormat.getCurrencyInstance({
		currencyCode: false,
		groupingEnabled: true,
		maxFractionDigits: 0
	});
	var oInrLakh = NumberFormat.getFloatInstance({ groupingEnabled: true, maxFractionDigits: 1 });
	var oDate = DateFormat.getDateInstance({ style: "medium" });

	return {
		/** ₹ 41,50,000 style */
		inr: function (v) {
			if (v === null || v === undefined || v === "") { return ""; }
			return "\u20B9 " + oInr.format(Number(v), "INR");
		},

		/** compact ₹ ..L for KPI tiles */
		lakh: function (v) {
			if (v === null || v === undefined || v === "") { return ""; }
			return "\u20B9 " + oInrLakh.format(Number(v) / 100000) + "L";
		},

		niceDate: function (v) {
			if (!v) { return ""; }
			return oDate.format(v instanceof Date ? v : new Date(v));
		},

		yyyymm: function (v) {
			if (!v || v.length !== 6) { return v; }
			return v.substring(4, 6) + "/" + v.substring(0, 4);
		},

		acctTypeText: function (t) {
			if (t === "D") { return "Customer (AR)"; }
			if (t === "K") { return "Vendor (AP)"; }
			if (t === "S") { return "G/L"; }
			return t;
		},

		statusState: function (s) {
			switch (s) {
				case "OPEN": return "Information";
				case "CLEARED": return "Success";
				case "FLAGGED": return "Warning";
				case "DELAYED": return "Warning";
				case "BLOCKED": return "Error";
				default: return "None";
			}
		},

		trendState: function (flag) {
			switch (flag) {
				case "WORSENING": return "Error";
				case "IMPROVING": return "Success";
				case "STABLE": return "None";
				default: return "None";
			}
		},

		trendIcon: function (flag) {
			switch (flag) {
				case "WORSENING": return "sap-icon://trend-up";
				case "IMPROVING": return "sap-icon://trend-down";
				default: return "sap-icon://horizontal-bar-chart";
			}
		},

		criticalityState: function (c) {
			if (c === "A") { return "Error"; }
			if (c === "B") { return "Warning"; }
			if (c === "C") { return "Success"; }
			return "None";
		}
	};
});
