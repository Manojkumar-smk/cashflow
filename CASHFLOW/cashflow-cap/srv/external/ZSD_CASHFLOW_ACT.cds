/* checksum : 7ed1c8e71898f84a956495bbec6ce683 */
@cds.external : true
type ZSD_CASHFLOW_ACT.SAP__Message {
  code : String not null;
  message : String not null;
  target : String;
  additionalTargets : many String not null;
  transition : Boolean not null;
  @odata.Type : 'Edm.Byte'
  numericSeverity : Integer not null;
  longtextUrl : String;
};

@cds.external : true
@CodeList.CurrencyCodes.Url : '../../../../default/iwbep/common/0001/$metadata'
@CodeList.CurrencyCodes.CollectionPath : 'Currencies'
@Aggregation.ApplySupported.Transformations : [ 'aggregate', 'groupby', 'filter' ]
@Aggregation.ApplySupported.Rollup : #None
@Common.ApplyMultiUnitBehaviorForSortingAndFiltering : true
@Capabilities.FilterFunctions : [
  'eq',
  'ne',
  'gt',
  'ge',
  'lt',
  'le',
  'and',
  'or',
  'contains',
  'startswith',
  'endswith',
  'any',
  'all'
]
@Capabilities.SupportedFormats : [ 'application/json', 'application/pdf' ]
@PDF.Features.DocumentDescriptionReference : '../../../../default/iwbep/common/0001/$metadata'
@PDF.Features.DocumentDescriptionCollection : 'MyDocumentDescriptions'
@PDF.Features.ArchiveFormat : true
@PDF.Features.Border : true
@PDF.Features.CoverPage : true
@PDF.Features.FitToPage : true
@PDF.Features.FontName : true
@PDF.Features.FontSize : true
@PDF.Features.Margin : true
@PDF.Features.Padding : true
@PDF.Features.Signature : true
@PDF.Features.HeaderFooter : true
@PDF.Features.ResultSizeDefault : 20000
@PDF.Features.ResultSizeMaximum : 20000
@Capabilities.KeyAsSegmentSupported : true
@Capabilities.AsynchronousRequestsSupported : true
service ZSD_CASHFLOW_ACT {};

@cds.external : true
@cds.persistence.skip : true
@Common.Label : 'Action Audit Log'
@Capabilities.SearchRestrictions.Searchable : false
@Capabilities.InsertRestrictions.Insertable : false
@Capabilities.DeleteRestrictions.Deletable : false
@Capabilities.UpdateRestrictions.Updatable : false
@Capabilities.UpdateRestrictions.QueryOptions.SelectSupported : true
@Capabilities.FilterRestrictions.FilterExpressionRestrictions : [ { Property: amount, AllowedExpressions: 'MultiValue' } ]
entity ZSD_CASHFLOW_ACT.ActionLog {
  @Common.Label : 'UUID'
  @Common.QuickInfo : '16 Byte UUID in 16 Bytes (Raw Format)'
  key action_id : UUID not null;
  action_type : String(20) not null;
  company_code : String(4) not null;
  @Common.IsDigitSequence : true
  fiscal_year : String(4) not null;
  document_no : String(10) not null;
  @Common.IsDigitSequence : true
  line_item : String(6) not null;
  party_type : String(10) not null;
  party_id : String(10) not null;
  old_status : String(10) not null;
  new_status : String(10) not null;
  old_due_date : Date;
  new_due_date : Date;
  posted_doc_no : String(10) not null;
  @Measures.ISOCurrency : currency
  amount : Decimal(precision: 15) not null;
  @Common.IsCurrency : true
  currency : String(3) not null;
  reason : String(100) not null;
  source : String(20) not null;
  ai_run_id : String(36) not null;
  executed_by : String(12) not null;
  executed_at : Decimal(precision: 15) not null;
};

@cds.external : true
@cds.persistence.skip : true
@Common.Label : 'Cash Doc Lines - Action-Only Write BO'
@Common.Messages : SAP__Messages
@Capabilities.SearchRestrictions.Searchable : false
@Capabilities.InsertRestrictions.Insertable : false
@Capabilities.DeleteRestrictions.Deletable : false
@Capabilities.UpdateRestrictions.Updatable : false
@Capabilities.UpdateRestrictions.QueryOptions.SelectSupported : true
@Capabilities.FilterRestrictions.FilterExpressionRestrictions : [ { Property: amount_local_ccy, AllowedExpressions: 'MultiValue' } ]
entity ZSD_CASHFLOW_ACT.CashDocLines {
  key company_code : String(4) not null;
  @Common.IsDigitSequence : true
  key fiscal_year : String(4) not null;
  key document_no : String(10) not null;
  @Common.IsDigitSequence : true
  key line_item : String(6) not null;
  account_type : String(1) not null;
  gl_account_no : String(10) not null;
  gl_account_desc : String(60) not null;
  customer_id : String(10) not null;
  vendor_id : String(10) not null;
  sap_doc_type : String(2) not null;
  debit_credit_ind : String(1) not null;
  posting_date : Date;
  invoice_date : Date;
  due_date : Date;
  @Measures.ISOCurrency : currency
  amount_local_ccy : Decimal(precision: 15) not null;
  @Common.IsCurrency : true
  currency : String(3) not null;
  clearing_date : Date;
  clearing_doc_no : String(10) not null;
  reference_doc_type : String(2) not null;
  reference_doc_no : String(10) not null;
  plant : String(4) not null;
  business_area : String(4) not null;
  profit_center : String(15) not null;
  cost_center : String(15) not null;
  line_item_desc : String(100) not null;
  status : String(10) not null;
  SAP__Messages : many ZSD_CASHFLOW_ACT.SAP__Message not null;
} actions {
  action postVendorPayment(
    payment_date : Date,
    bank_account_id : String(10) not null,
    source : String(20) not null,
    ai_run_id : String(36) not null
  ) returns ZSD_CASHFLOW_ACT.CashDocLines not null;
  action flagCollectionsRisk(
    reason : String(100) not null,
    source : String(20) not null,
    ai_run_id : String(36) not null
  ) returns ZSD_CASHFLOW_ACT.CashDocLines not null;
  action unblockPayment() returns ZSD_CASHFLOW_ACT.CashDocLines not null;
  action blockPayment(
    reason : String(100) not null,
    source : String(20) not null,
    ai_run_id : String(36) not null
  ) returns ZSD_CASHFLOW_ACT.CashDocLines not null;
  action delayVendorPayment(
    new_due_date : Date,
    reason : String(100) not null,
    source : String(20) not null,
    ai_run_id : String(36) not null
  ) returns ZSD_CASHFLOW_ACT.CashDocLines not null;
  action postCustomerPayment(
    payment_date : Date,
    bank_account_id : String(10) not null,
    source : String(20) not null,
    ai_run_id : String(36) not null
  ) returns ZSD_CASHFLOW_ACT.CashDocLines not null;
};

