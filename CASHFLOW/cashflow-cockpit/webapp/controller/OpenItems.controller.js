sap.ui.define([
	"abc/cashflow/controller/BaseController",
	"abc/cashflow/model/formatter",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/m/MessageToast",
	"sap/m/MessageBox",
	"sap/m/Dialog",
	"sap/m/Button",
	"sap/m/Label",
	"sap/m/Input",
	"sap/m/DatePicker",
	"sap/m/VBox"
], function (BaseController, formatter, JSONModel, Filter, FilterOperator,
	MessageToast, MessageBox, Dialog, Button, Label, Input, DatePicker, VBox) {
	"use strict";

	var ACT_NS = "com.sap.gateway.srvd_a2x.zsd_cashflow_act.v0001.";

	return BaseController.extend("abc.cashflow.controller.OpenItems", {
		formatter: formatter,

		onInit: function () {
			this.getView().setModel(new JSONModel({
				hasSelection: false, isAR: false, isAP: false, selectedText: ""
			}), "ui");
			this._typeFilter = null;
			this._searchFilter = null;
			this._sel = null;
		},

		onNavBack: function () { this.navTo("dashboard"); },
		onActionLog: function () { this.navTo("actionLog"); },

		// ---- table interaction ----
		onSelectionChange: function (oEvent) {
			var oItem = oEvent.getParameter("listItem");
			var oCtx = oItem && oItem.getBindingContext();
			this._sel = oCtx ? oCtx.getObject() : null;
			var oUi = this.getView().getModel("ui");
			if (!this._sel) { oUi.setData({ hasSelection: false, isAR: false, isAP: false, selectedText: "" }); return; }
			var isAR = this._sel.account_type === "D";
			oUi.setData({
				hasSelection: true,
				isAR: isAR,
				isAP: this._sel.account_type === "K",
				selectedText: this.getResourceBundle().getText("selectedLine", [
					this._sel.document_no + "/" + this._sel.line_item,
					isAR ? this._sel.customer_id : this._sel.vendor_id,
					formatter.inr(this._sel.amount_local_ccy)
				])
			});
		},

		onFilterType: function (oEvent) {
			var sKey = oEvent.getParameter("item").getKey();
			this._typeFilter = (sKey === "ALL") ? null : new Filter("account_type", FilterOperator.EQ, sKey);
			this._applyFilters();
		},

		onSearch: function (oEvent) {
			var sQuery = oEvent.getParameter("query") || oEvent.getParameter("newValue") || "";
			this._searchFilter = sQuery ? new Filter({
				filters: [
					new Filter("document_no", FilterOperator.Contains, sQuery),
					new Filter("customer_id", FilterOperator.Contains, sQuery),
					new Filter("vendor_id", FilterOperator.Contains, sQuery)
				],
				and: false
			}) : null;
			this._applyFilters();
		},

		_applyFilters: function () {
			var aFilters = [];
			if (this._typeFilter) { aFilters.push(this._typeFilter); }
			if (this._searchFilter) { aFilters.push(this._searchFilter); }
			this.byId("itemsTable").getBinding("items").filter(aFilters);
		},

		// ---- actions ----
		onFlagCollectionsRisk: function () {
			this._prompt("dlgFlagTitle", [
				{ id: "reason", labelKey: "fldReason", type: "text", value: "" }
			], function (vals) {
				return this._invoke("flagCollectionsRisk", { reason: vals.reason || "Manual flag", source: "MANUAL", ai_run_id: "" });
			}.bind(this));
		},

		onDelayVendorPayment: function () {
			this._prompt("dlgDelayTitle", [
				{ id: "new_due_date", labelKey: "fldNewDueDate", type: "date", value: this._sel.due_date },
				{ id: "reason", labelKey: "fldReason", type: "text", value: "" }
			], function (vals) {
				return this._invoke("delayVendorPayment", { new_due_date: vals.new_due_date || null, reason: vals.reason || "Manual delay", source: "MANUAL", ai_run_id: "" });
			}.bind(this));
		},

		onBlockPayment: function () {
			this._prompt("dlgBlockTitle", [
				{ id: "reason", labelKey: "fldReason", type: "text", value: "" }
			], function (vals) {
				return this._invoke("blockPayment", { reason: vals.reason || "Manual block", source: "MANUAL", ai_run_id: "" });
			}.bind(this));
		},

		onUnblockPayment: function () {
			MessageBox.confirm(this.getResourceBundle().getText("confirmUnblock"), {
				onClose: function (sAction) {
					if (sAction === MessageBox.Action.OK) { this._invoke("unblockPayment", {}); }
				}.bind(this)
			});
		},

		onPostVendorPayment: function () {
			this._prompt("dlgPostVendTitle", [
				{ id: "payment_date", labelKey: "fldPaymentDate", type: "date", value: this._today() },
				{ id: "bank_account_id", labelKey: "fldBankAcct", type: "text", value: "BANK001" }
			], function (vals) {
				return this._invoke("postVendorPayment", { payment_date: vals.payment_date || null, bank_account_id: vals.bank_account_id, source: "MANUAL", ai_run_id: "" });
			}.bind(this));
		},

		onPostCustomerPayment: function () {
			this._prompt("dlgPostCustTitle", [
				{ id: "payment_date", labelKey: "fldPaymentDate", type: "date", value: this._today() },
				{ id: "bank_account_id", labelKey: "fldBankAcct", type: "text", value: "BANK001" }
			], function (vals) {
				return this._invoke("postCustomerPayment", { payment_date: vals.payment_date || null, bank_account_id: vals.bank_account_id, source: "MANUAL", ai_run_id: "" });
			}.bind(this));
		},

		// ---- bound-action invocation on the act model ----
		_invoke: async function (sAction, mParams) {
			var o = this._sel;
			if (!o) { return; }
			var oAct = this.getOwnerComponent().getModel("act");
			var sKey = "/CashDocLines(company_code='" + o.company_code + "',fiscal_year='" + o.fiscal_year +
				"',document_no='" + o.document_no + "',line_item='" + o.line_item + "')";
			this.byId("itemsPage").setBusy(true);
			try {
				var oParent = oAct.bindContext(sKey);
				await oParent.requestObject();
				var oCtx = oParent.getBoundContext();
				var oOp = oAct.bindContext(ACT_NS + sAction + "(...)", oCtx);
				Object.keys(mParams).forEach(function (k) { oOp.setParameter(k, mParams[k]); });
				await oOp.invoke();

				var oReturn = oOp.getBoundContext() && oOp.getBoundContext().getObject();
				var aMsg = oReturn && oReturn.SAP__Messages;
				var sMsg = (aMsg && aMsg.length) ? aMsg[0].message : this.getResourceBundle().getText("actionOk", [sAction]);
				MessageToast.show(sMsg);
				this.byId("itemsTable").getBinding("items").refresh();
			} catch (e) {
				MessageBox.error(this.getResourceBundle().getText("actionErr", [sAction]) + "\n" + this._errText(e));
			} finally {
				this.byId("itemsPage").setBusy(false);
			}
		},

		// ---- generic prompt dialog ----
		_prompt: function (sTitleKey, aFields, fnOk) {
			var oRb = this.getResourceBundle();
			var oBox = new VBox({ renderType: "Bare" }).addStyleClass("sapUiSmallMargin");
			var mControls = {};
			aFields.forEach(function (f) {
				oBox.addItem(new Label({ text: oRb.getText(f.labelKey), labelFor: f.id }));
				var oCtrl;
				if (f.type === "date") {
					oCtrl = new DatePicker({ value: f.value || "", valueFormat: "yyyy-MM-dd", displayFormat: "medium", width: "100%" });
				} else {
					oCtrl = new Input({ value: f.value || "", width: "100%" });
				}
				mControls[f.id] = oCtrl;
				oBox.addItem(oCtrl);
			});

			var oDialog = new Dialog({
				title: oRb.getText(sTitleKey),
				contentWidth: "22rem",
				content: [oBox],
				beginButton: new Button({
					text: oRb.getText("btnConfirm"),
					type: "Emphasized",
					press: function () {
						var vals = {};
						Object.keys(mControls).forEach(function (k) { vals[k] = mControls[k].getValue(); });
						oDialog.close();
						fnOk(vals);
					}
				}),
				endButton: new Button({ text: oRb.getText("btnCancel"), press: function () { oDialog.close(); } }),
				afterClose: function () { oDialog.destroy(); }
			});
			this.getView().addDependent(oDialog);
			oDialog.open();
		},

		_today: function () {
			return new Date().toISOString().substring(0, 10);
		},

		_errText: function (e) {
			if (e && e.error && e.error.message) { return e.error.message; }
			return (e && e.message) || String(e);
		}
	});
});
