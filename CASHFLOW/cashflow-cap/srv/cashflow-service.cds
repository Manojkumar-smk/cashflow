using { ZSD_CASHFLOW_READ as ext } from './external/ZSD_CASHFLOW_READ';
using { ZSD_CASHFLOW_ACT  as act } from './external/ZSD_CASHFLOW_ACT';

/**
 * One CAP service in front of the two S/4 bindings.
 * Phase 1 (now): plain projections for the UI + a deterministic cashPosition
 * function (no AI). Phase 2 (later): OpenAI calls slot into the handlers below.
 */
@path: '/cashflow'
service CashflowService {

  // ---- Read side (projected from the S/4 read binding) ----
  @readonly entity OpenItems       as projection on ext.OpenItems;
  @readonly entity BankBalances    as projection on ext.BankBalances;
  @readonly entity CollectionsTrend as projection on ext.CollectionsTrend;
  @readonly entity PartyRisk       as projection on ext.PartyRisk;
  @readonly entity Customers       as projection on ext.Customers;
  @readonly entity Vendors         as projection on ext.Vendors;
  @readonly entity GLAccounts      as projection on ext.GLAccounts;

  // ---- Audit trail (from the S/4 act binding) ----
  @readonly entity ActionLog       as projection on act.ActionLog;

  // ---- Deterministic forecast point (manual precursor to Skill 1) ----
  type CashPoint {
    posDate        : Date;
    inflow         : Decimal(15,2);
    outflow        : Decimal(15,2);
    netFlow        : Decimal(15,2);
    runningBalance : Decimal(15,2);
    belowMinimum   : Boolean;
  }
  type CashPositionResult {
    openingBalance     : Decimal(15,2);
    minimumRequired    : Decimal(15,2);
    totalInflow        : Decimal(15,2);
    totalOutflow       : Decimal(15,2);
    shortfallDate      : Date;
    shortfallAmount    : Decimal(15,2);
    currency           : String(3);
    curve              : many CashPoint;
  }
  function cashPosition(horizonDays : Integer) returns CashPositionResult;

  // ---- Action pass-throughs (optional; UI may also call the act binding directly) ----
  // These forward to the S/4 bound actions today; in Phase 2 they become the
  // BPA-gated write surface after an AI recommendation is approved.
  action delayVendorPayment(companyCode: String, fiscalYear: String, documentNo: String, lineItem: String, newDueDate: Date, reason: String) returns String;
  action flagCollectionsRisk(companyCode: String, fiscalYear: String, documentNo: String, lineItem: String, reason: String) returns String;
  action blockPayment(companyCode: String, fiscalYear: String, documentNo: String, lineItem: String, reason: String) returns String;
  action unblockPayment(companyCode: String, fiscalYear: String, documentNo: String, lineItem: String) returns String;
}
