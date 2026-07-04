/* checksum : 79425999d5252b9b2e7e0b545a7cfbf2 */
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
service ZSD_CASHFLOW_READ {};

@cds.external : true
@cds.persistence.skip : true
@Common.Label : 'Bank Balance Snapshots'
@Capabilities.SearchRestrictions.Searchable : false
@Capabilities.InsertRestrictions.Insertable : false
@Capabilities.DeleteRestrictions.Deletable : false
@Capabilities.UpdateRestrictions.Updatable : false
@Capabilities.UpdateRestrictions.QueryOptions.SelectSupported : true
@Capabilities.FilterRestrictions.FilterExpressionRestrictions : [
  { Property: available_balance, AllowedExpressions: 'MultiValue' },
  { Property: ledger_balance, AllowedExpressions: 'MultiValue' },
  { Property: overdraft_limit, AllowedExpressions: 'MultiValue' },
  { Property: minimum_balance_required, AllowedExpressions: 'MultiValue' }
]
entity ZSD_CASHFLOW_READ.BankBalances {
  key bank_account_id : String(10) not null;
  key value_date : Date not null;
  bank_name : String(40) not null;
  account_type : String(10) not null;
  gl_clearing_account : String(10) not null;
  @Measures.ISOCurrency : currency
  available_balance : Decimal(precision: 15) not null;
  @Measures.ISOCurrency : currency
  ledger_balance : Decimal(precision: 15) not null;
  @Measures.ISOCurrency : currency
  overdraft_limit : Decimal(precision: 15) not null;
  @Measures.ISOCurrency : currency
  minimum_balance_required : Decimal(precision: 15) not null;
  @Common.IsCurrency : true
  currency : String(3) not null;
  is_primary_account : String(1) not null;
};

@cds.external : true
@cds.persistence.skip : true
@Common.Label : 'Collections History Trend'
@Capabilities.SearchRestrictions.Searchable : false
@Capabilities.InsertRestrictions.Insertable : false
@Capabilities.DeleteRestrictions.Deletable : false
@Capabilities.UpdateRestrictions.Updatable : false
@Capabilities.UpdateRestrictions.QueryOptions.SelectSupported : true
entity ZSD_CASHFLOW_READ.CollectionsTrend {
  key customer_id : String(10) not null;
  @Common.IsDigitSequence : true
  key period_month : String(6) not null;
  invoices_issued : Integer not null;
  total_invoiced_amount : Decimal(15, 2) not null;
  total_collected_amount : Decimal(15, 2) not null;
  on_time_payment_count : Integer not null;
  late_payment_count : Integer not null;
  dispute_count : Integer not null;
  avg_days_to_pay : Integer not null;
  payment_trend_flag : String(10) not null;
};

@cds.external : true
@cds.persistence.skip : true
@Common.Label : 'Customer Lookup'
@Capabilities.SearchRestrictions.Searchable : false
@Capabilities.InsertRestrictions.Insertable : false
@Capabilities.DeleteRestrictions.Deletable : false
@Capabilities.UpdateRestrictions.Updatable : false
@Capabilities.UpdateRestrictions.QueryOptions.SelectSupported : true
entity ZSD_CASHFLOW_READ.Customers {
  key customer_id : String(10) not null;
  customer_name : String(40) not null;
  payment_terms : String(4) not null;
};

@cds.external : true
@cds.persistence.skip : true
@Common.Label : 'GL Account Lookup'
@Capabilities.SearchRestrictions.Searchable : false
@Capabilities.InsertRestrictions.Insertable : false
@Capabilities.DeleteRestrictions.Deletable : false
@Capabilities.UpdateRestrictions.Updatable : false
@Capabilities.UpdateRestrictions.QueryOptions.SelectSupported : true
entity ZSD_CASHFLOW_READ.GLAccounts {
  key gl_account : String(10) not null;
  gl_account_desc : String(60) not null;
  account_category : String(20) not null;
};

@cds.external : true
@cds.persistence.skip : true
@Common.Label : 'Open AR/AP Items for Cash Forecasting'
@Capabilities.SearchRestrictions.Searchable : false
@Capabilities.InsertRestrictions.Insertable : false
@Capabilities.DeleteRestrictions.Deletable : false
@Capabilities.UpdateRestrictions.Updatable : false
@Capabilities.UpdateRestrictions.QueryOptions.SelectSupported : true
@Capabilities.FilterRestrictions.FilterExpressionRestrictions : [ { Property: amount_local_ccy, AllowedExpressions: 'MultiValue' } ]
entity ZSD_CASHFLOW_READ.OpenItems {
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
  invoice_date : Date;
  due_date : Date;
  @Measures.ISOCurrency : currency
  amount_local_ccy : Decimal(precision: 15) not null;
  @Common.IsCurrency : true
  currency : String(3) not null;
  reference_doc_type : String(2) not null;
  reference_doc_no : String(10) not null;
  plant : String(4) not null;
  business_area : String(4) not null;
  profit_center : String(15) not null;
  line_item_desc : String(100) not null;
  status : String(10) not null;
};

@cds.external : true
@cds.persistence.skip : true
@Common.Label : 'Party Risk Flags (AI-derived)'
@Capabilities.SearchRestrictions.Searchable : false
@Capabilities.InsertRestrictions.Insertable : false
@Capabilities.DeleteRestrictions.Deletable : false
@Capabilities.UpdateRestrictions.Updatable : false
@Capabilities.UpdateRestrictions.QueryOptions.SelectSupported : true
entity ZSD_CASHFLOW_READ.PartyRisk {
  key party_type : String(10) not null;
  key party_id : String(10) not null;
  credit_risk_flag : String(1) not null;
  vendor_criticality : String(1) not null;
  late_payment_penalty_pct : Decimal(5, 2) not null;
  avg_hist_delay_days : Integer not null;
};

@cds.external : true
@cds.persistence.skip : true
@Common.Label : 'Vendor Lookup'
@Capabilities.SearchRestrictions.Searchable : false
@Capabilities.InsertRestrictions.Insertable : false
@Capabilities.DeleteRestrictions.Deletable : false
@Capabilities.UpdateRestrictions.Updatable : false
@Capabilities.UpdateRestrictions.QueryOptions.SelectSupported : true
entity ZSD_CASHFLOW_READ.Vendors {
  key vendor_id : String(10) not null;
  vendor_name : String(40) not null;
  payment_terms : String(4) not null;
};

