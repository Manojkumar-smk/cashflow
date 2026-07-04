sap.ui.define([
	"abc/cashflow/controller/BaseController",
	"abc/cashflow/model/formatter"
], function (BaseController, formatter) {
	"use strict";

	return BaseController.extend("abc.cashflow.controller.ActionLog", {
		formatter: formatter,

		onNavBack: function () { this.navTo("dashboard"); },

		onRefresh: function () {
			var oBinding = this.byId("logTable").getBinding("items");
			if (oBinding) { oBinding.refresh(); }
		}
	});
});
