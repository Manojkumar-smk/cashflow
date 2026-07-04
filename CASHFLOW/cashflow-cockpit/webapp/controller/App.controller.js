sap.ui.define([
	"abc/cashflow/controller/BaseController",
	"sap/ui/model/json/JSONModel"
], function (BaseController, JSONModel) {
	"use strict";

	return BaseController.extend("abc.cashflow.controller.App", {
		onInit: function () {
			this.getView().setModel(new JSONModel({ busy: false }), "app");
		}
	});
});
