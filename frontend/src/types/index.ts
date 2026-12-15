export type AccountType = "checking" | "debit_card" | "savings" | "credit_card" | "cash" | "investment" | "other";
export type CategoryKind = "income" | "expense";
export type TransactionType = "income" | "expense" | "transfer";
export type ExchangeRateSource = "nbk" | "manual" | "csv";
export type TransactionPurpose = "ordinary" | "investment_trade" | "dividend" | "coupon" | "fee" | "tax" | "opening_balance";

export interface StatementRow {
  source_row: string; external_id: string; date: string; type: TransactionType; amount: string;
  account_currency: string; currency: string; transaction_amount: string; description: string;
  details: string | null; purpose: TransactionPurpose;
  security_symbol: string | null; category_id: number | null; importable: boolean; warning: string | null;
  // Name of the categorization rule that chose `category_id`, when one did —
  // shown next to the category so it's clear where the value came from.
  matched_rule: string | null;
}
export interface StatementPreview {
  provider: string; provider_label: string; file_name: string; rows: StatementRow[]; warnings: string[];
  requires_row_confirmation: boolean;
}
export interface StatementCommitResult { created: number; duplicates: number; ignored: number }

export type RuleMatchType = "contains" | "regex";

export interface CategorizationRule {
  id: number;
  priority: number;
  is_enabled: boolean;
  name: string;
  match_type: RuleMatchType;
  pattern: string;
  amount_min: string | null;
  amount_max: string | null;
  currency: string | null;
  account_id: number | null;
  transaction_type: TransactionType | null;
  category_id: number;
  category_name: string | null;
  category_color: string | null;
}

export interface CategorizationRuleInput {
  name: string;
  match_type: RuleMatchType;
  pattern: string;
  amount_min?: string | null;
  amount_max?: string | null;
  currency?: string | null;
  account_id?: number | null;
  transaction_type?: TransactionType | null;
  category_id: number;
  is_enabled: boolean;
}

export type CategorizationRuleUpdateInput = Partial<CategorizationRuleInput>;

export interface RuleEffectItem { rule_id: number; name: string; matched: number; samples: string[] }

export interface RuleApplyResult {
  dry_run: boolean;
  considered: number;
  matched: number;
  written: number;
  items: RuleEffectItem[];
}

export interface CategorizationMatchInput {
  description: string;
  merchant?: string | null;
  amount: string;
  currency: string;
  account_id: number;
  transaction_type: TransactionType;
}

// The shape the entry form asks about before the account is picked, when there
// is nothing to match against yet.
export type CategorizationMatchQuery = Omit<CategorizationMatchInput, "account_id"> & {
  account_id?: number;
};

// Which rule would decide a transaction of a given shape, and the category it
// would assign. A null `rule_id` means no enabled rule matched — a real answer,
// not an error.
export interface CategorizationMatch {
  rule_id: number | null;
  rule_name: string | null;
  category_id: number | null;
  category_name: string | null;
  category_color: string | null;
}
export type RecurringFrequency = "weekly" | "monthly" | "yearly";
export type SecurityTradeType = "buy" | "sell";

export interface ExchangeRate {
  requested_date: string;
  effective_date: string;
  currency: string;
  rate_to_kzt: string;
  source: string;
}

// One currency's price in another, resolved by the server. Rates are quoted
// against KZT, so the ratio of the two legs is the cross rate — arithmetic the
// transaction form used to do itself from two separate lookups.
export interface CrossRate {
  requested_date: string;
  from_currency: string;
  to_currency: string;
  rate: string;
  from_rate_to_kzt: string;
  to_rate_to_kzt: string;
  // The legs can come from different days when a currency had no quote on the
  // requested one, so each carries its own date rather than one shared field.
  from_effective_date: string;
  to_effective_date: string;
}

export interface InvestmentPortfolio { id: number; name: string; account_id: number; is_archived: boolean }
export interface SecurityTrade { id: number; type: SecurityTradeType; quantity: string; price_per_unit: string; fee: string; date: string; exchange_rate_to_kzt: string; external_id: string | null }
export interface SecurityDividend { id: number; gross_amount: string; tax_amount: string; net_amount: string; date: string; exchange_rate_to_kzt: string; external_id: string | null }
export interface SecurityPosition {
  asset_id: number; portfolio_id: number; name: string; ticker: string; isin: string | null;
  exchange: string | null; currency: string; quantity: string; average_cost: string | null;
  cost_basis: string; current_price: string | null; current_value: string | null;
  realized_profit: string; unrealized_profit: string | null; net_dividends: string; total_return: string;
  trades: SecurityTrade[]; dividends: SecurityDividend[];
}

export interface Account {
  id: number;
  name: string;
  type: AccountType;
  currency: string;
  color: string | null;
  is_archived: boolean;
}

// The Accounts management page's shape — /api/accounts' own endpoints add a
// live `balance` (summed from transactions) that a nested Transaction.account
// never carries. Keep the two separate rather than making `balance` optional
// on `Account`, so a stray `tx.account.balance` read is a compile error, not
// a silent `undefined` at runtime.
export interface AccountWithBalance extends Account {
  balance: string;
  // Decides whether the account's currency can still be edited: an account
  // whose history is recorded in one currency cannot silently become another.
  transaction_count: number;
}

export interface AccountInput {
  name: string;
  type: AccountType;
  currency?: string;
}

export interface Category {
  id: number;
  name: string;
  kind: CategoryKind;
  icon: string | null;
  color: string;
  sort_order: number;
  is_default: boolean;
  // Subcategory parent, one level deep only (a category whose own parent_id
  // is set can't itself have children — enforced backend-side).
  parent_id: number | null;
}

export interface CategoryInput {
  name: string;
  kind: CategoryKind;
  icon?: string | null;
  color: string;
  sort_order?: number;
  parent_id?: number | null;
}

// kind is fixed at creation on the backend (CategoryUpdate has no kind field).
export interface CategoryUpdateInput {
  name?: string;
  icon?: string | null;
  color?: string;
  sort_order?: number;
  parent_id?: number | null;
}

export interface Tag {
  id: number;
  name: string;
}

// One category's slice of a transaction whose amount is divided across
// several categories (one receipt, several kinds of goods) — see
// TransactionInput.splits. category is null when the split's category was
// since deleted; reading must still work even though creating/editing a
// split always requires a live category.
export interface TransactionSplit {
  id: number;
  category_id: number | null;
  category: Category | null;
  amount: string;
  note: string | null;
}

export interface TransactionSplitInput {
  category_id: number;
  amount: string;
  note?: string | null;
}

export interface Transaction {
  id: number;
  account_id: number;
  category_id: number | null;
  transfer_account_id: number | null;
  type: TransactionType;
  // What the account was actually debited, in the account's own currency —
  // the figure that moves the balance.
  amount: string;
  // The transaction's own currency and the amount in it. A transaction is not
  // forced into its account's currency: paying 5 USD with a KZT card is
  // currency="USD", transaction_amount="5.00", amount="2650.00".
  currency: string;
  transaction_amount: string;
  exchange_rate_to_kzt: string | null;
  base_amount_kzt: string | null;
  exchange_rate_source: ExchangeRateSource | null;
  transfer_amount: string | null;
  external_id: string | null;
  purpose: TransactionPurpose;
  description: string;
  merchant: string | null;
  notes: string | null;
  date: string;
  account: Account;
  category: Category | null;
  tags: Tag[];
  splits: TransactionSplit[];
}

export interface TransactionPage {
  items: Transaction[];
  total: number;
  page: number;
  page_size: number;
}

export interface TransactionInput {
  account_id: number;
  category_id: number | null;
  transfer_account_id: number | null;
  type: TransactionType;
  amount: string;
  // Omitted -> the account's currency / `amount` respectively (see the
  // backend's _currency_fields). Only a genuinely foreign-currency
  // transaction needs to send them.
  currency?: string | null;
  transaction_amount?: string | null;
  exchange_rate_to_kzt?: string | null;
  exchange_rate_source?: ExchangeRateSource | null;
  transfer_amount?: string | null;
  external_id?: string | null;
  purpose?: TransactionPurpose;
  description: string;
  merchant?: string | null;
  notes?: string | null;
  date: string;
  // Omitted -> tags untouched on update; sent (even as []) -> replaces the
  // full tag set. Always sent on create (defaults to []).
  tag_ids?: number[];
  // Omitted -> a normal single-category transaction (unchanged). 2+ entries
  // -> the amount is divided across categories instead, and category_id
  // above must then be null. On update, omitted leaves existing splits
  // untouched; sent (even as []) replaces the full split set.
  splits?: TransactionSplitInput[] | null;
}

export interface RecurringTransaction {
  id: number;
  account_id: number;
  account_name: string;
  category_id: number | null;
  category_name: string | null;
  category_color: string | null;
  category_icon: string | null;
  transfer_account_id: number | null;
  transfer_account_name: string | null;
  type: TransactionType;
  amount: string;
  description: string;
  merchant: string | null;
  notes: string | null;
  frequency: RecurringFrequency;
  anchor_date: string;
  last_posted_date: string | null;
  is_active: boolean;
  next_due_date: string;
  is_due: boolean;
  days_until_due: number;
}

export interface RecurringTransactionInput {
  account_id: number;
  category_id: number | null;
  transfer_account_id: number | null;
  type: TransactionType;
  amount: string;
  description: string;
  merchant?: string | null;
  frequency: RecurringFrequency;
  anchor_date: string;
}

// One subcategory's (or the parent's own direct, un-subcategorized) share
// of a CategoryBreakdownItem's total. Populated only when more than one
// distinct category fed the slice — a single-source category (the common
// case) leaves this off the parent item entirely.
/** A KZT ledger sum converted by the backend into the response's
 * `reporting_currency`; null when no exchange rate was available — render it
 * as unknown, never as zero or as the raw KZT figure. */
export type ReportingAmount = string | null;

export interface CategoryBreakdownChildItem {
  category_id: number;
  name: string;
  color: string;
  icon: string | null;
  amount: ReportingAmount;
}

export interface CategoryBreakdownItem {
  category_id: number | null;
  name: string;
  color: string;
  icon: string | null;
  amount: ReportingAmount;
  percent: number;
  children: CategoryBreakdownChildItem[];
}

export interface CurrencyBalance {
  currency: string;
  amount: string;
  // null when no exchange rate was available — the UI has to say so rather
  // than present a foreign balance as if it were already in the reporting
  // currency.
  amount_reporting: string | null;
  rate_to_kzt: string | null;
  rate_date: string | null;
}

export interface BalanceSummary {
  reporting_currency: string;
  total: string;
  // True when at least one currency had no usable rate — `total` then covers
  // only the currencies that did convert.
  incomplete: boolean;
  items: CurrencyBalance[];
}

export interface DashboardSummary {
  year: number;
  month: number;
  // Currency of every month amount below (the workspace reporting currency).
  reporting_currency: string;
  // True when some amount had no exchange rate and is therefore null.
  incomplete: boolean;
  real_income: ReportingAmount;
  spent: ReportingAmount;
  net: ReportingAmount;
  transferred_out: ReportingAmount;
  spending_by_category: CategoryBreakdownItem[];
  // All-time rather than month-scoped: the money currently in the accounts.
  balance: BalanceSummary;
}

export type AssetClass = "investments" | "crypto" | "real_estate" | "vehicles" | "precious_metals" | "other";
export type NetWorthRange = "30d" | "90d" | "1y" | "5y" | "all";
export type CapitalRole = "income" | "neutral" | "drain";
export type RiskLevel = "low" | "medium" | "high";
export type AssetValuationMode = "manual_only" | "straight_line" | "annual_percentage";

export interface Asset {
  id: number;
  name: string;
  asset_class: AssetClass;
  currency: string;
  notes: string | null;
  capital_role: CapitalRole;
  monthly_cash_flow: string | null;
  risk_level: RiskLevel;
  acquisition_date: string | null;
  acquisition_cost: string | null;
  residual_value: string | null;
  valuation_mode: AssetValuationMode;
  useful_life_years: number | null;
  annual_depreciation_rate: string | null;
  current_value: string;
  current_base_value_kzt: string | null;
  as_of_date: string;
  exchange_rate_to_kzt?: string | null;
  projected_value: string | null;
  accumulated_depreciation: string | null;
  latest_market_value: string | null;
  latest_market_value_date: string | null;
  unrealized_change: string | null;
}

export interface AssetInput {
  name: string;
  asset_class: AssetClass;
  currency?: string;
  notes?: string | null;
  capital_role?: CapitalRole;
  monthly_cash_flow?: string | null;
  risk_level?: RiskLevel;
  acquisition_date?: string | null;
  acquisition_cost?: string | null;
  residual_value?: string | null;
  valuation_mode?: AssetValuationMode;
  useful_life_years?: number | null;
  annual_depreciation_rate?: string | null;
  value: string;
  as_of_date: string;
}

export interface AssetUpdateInput {
  name?: string;
  asset_class?: AssetClass;
  notes?: string | null;
  capital_role?: CapitalRole;
  monthly_cash_flow?: string | null;
  risk_level?: RiskLevel;
  acquisition_date?: string | null;
  acquisition_cost?: string | null;
  residual_value?: string | null;
  valuation_mode?: AssetValuationMode;
  useful_life_years?: number | null;
  annual_depreciation_rate?: string | null;
}

export interface AssetRevaluationReminder {
  asset_id: number;
  asset_name: string;
  due_date: string;
  projected_value: string;
  latest_market_value: string;
  latest_market_value_date: string;
}

export interface AssetValuationInput {
  value: string;
  as_of_date: string;
  exchange_rate_to_kzt?: string | null;
}

export interface NetWorthPoint {
  date: string;
  value: ReportingAmount;
}

export interface NetWorthBreakdownItem {
  key: string;
  name: string;
  color: string;
  icon: string;
  amount: ReportingAmount;
  percent: number;
}

export interface CapitalRoleSummary {
  role: CapitalRole;
  label: string;
  color: string;
  total_value: ReportingAmount;
  monthly_cash_flow: string;
  count: number;
}

export interface RiskLevelItem {
  key: string;
  name: string;
  amount: ReportingAmount;
  percent: number;
}

export interface RiskLevelSummary {
  risk_level: RiskLevel;
  label: string;
  color: string;
  total_value: ReportingAmount;
  percent: number;
  items: RiskLevelItem[];
}

export interface NetWorthSummary {
  range: NetWorthRange;
  reporting_currency: string;
  incomplete: boolean;
  current: ReportingAmount;
  change_amount: ReportingAmount;
  change_percent: number | null;
  series: NetWorthPoint[];
  breakdown: NetWorthBreakdownItem[];
  capital_roles: CapitalRoleSummary[];
  risk_levels: RiskLevelSummary[];
}

export interface CategorySpendingPoint {
  year: number;
  month: number;
  amount: ReportingAmount;
}

export interface CategorySpendingReport {
  category_id: number;
  category_name: string;
  category_color: string;
  category_icon: string | null;
  start_date: string | null;
  end_date: string | null;
  reporting_currency: string;
  incomplete: boolean;
  total_amount: string;
  transaction_count: number;
  average_per_month: string;
  series: CategorySpendingPoint[];
}

export interface CashFlowPoint {
  year: number;
  month: number;
  income: ReportingAmount;
  expense: ReportingAmount;
  net: ReportingAmount;
}

export interface CashFlowResponse {
  start_date: string | null;
  end_date: string | null;
  reporting_currency: string;
  // True when some month had no rate — totals then cover only the others.
  incomplete: boolean;
  points: CashFlowPoint[];
  total_income: string;
  total_expense: string;
  total_net: string;
}

export interface CategoryRankingChildItem {
  category_id: number;
  name: string;
  color: string;
  icon: string | null;
  amount: ReportingAmount;
}

export interface CategoryRankingItem {
  category_id: number;
  name: string;
  color: string;
  icon: string | null;
  amount: ReportingAmount;
  percent: number;
  transaction_count: number;
  children: CategoryRankingChildItem[];
}

export interface CategoryRankingReport {
  start_date: string | null;
  end_date: string | null;
  reporting_currency: string;
  incomplete: boolean;
  total_amount: ReportingAmount;
  items: CategoryRankingItem[];
}

export interface Goal {
  id: number;
  name: string;
  target_amount: string;
  target_date: string | null;
  current_amount: string;
  remaining: string;
  percent: number;
  is_reached: boolean;
}

export interface GoalInput {
  name: string;
  target_amount: string;
  target_date: string | null;
}

export interface GoalContributionInput {
  amount: string;
  date: string;
  note?: string | null;
}

export interface Budget {
  id: number;
  category_id: number;
  category_name: string;
  category_color: string;
  category_icon: string | null;
  monthly_limit: string;
}

export interface BudgetInput {
  category_id: number;
  monthly_limit: string;
}

export interface BudgetStatus {
  budget_id: number;
  category_id: number;
  category_name: string;
  category_color: string;
  category_icon: string | null;
  // Typed by the user in the reporting currency; `spent` is converted into
  // the same currency by the backend, so the two compare like for like.
  monthly_limit: string;
  spent: ReportingAmount;
  remaining: ReportingAmount;
  percent: number | null;
  is_over_budget: boolean;
}

export interface BudgetStatusResponse {
  year: number;
  month: number;
  reporting_currency: string;
  incomplete: boolean;
  items: BudgetStatus[];
}

export interface EnvelopeMonthRef {
  year: number;
  month: number;
}

export interface EnvelopeWarning {
  code:
    | "overspent"
    | "underfunded"
    | "unbudgeted_spending"
    | "refund_without_envelope"
    | "available_to_assign_negative"
    | "fx_coverage_incomplete"
    | "income_before_tracking_start"
    | "closed_month_ledger_drift";
  category_id?: number | null;
  amount?: string | null;
  closed_activity_total?: string | null;
  activity_total?: string | null;
  delta?: string | null;
}

export interface EnvelopeItem {
  category_id: number;
  category_name: string;
  category_color: string;
  category_icon: string | null;
  is_unbudgeted: boolean;
  planned_amount: string;
  assigned_amount: string;
  activity: string;
  carried_in: string;
  available: string;
  is_overspent: boolean;
  rollover_positive: boolean;
  rollover_negative: boolean;
  has_row: boolean;
}

export interface EnvelopeMonth {
  year: number;
  month: number;
  tracking_start: EnvelopeMonthRef | null;
  // Currency of every amount in this month (allocations are typed in it and
  // ledger activity is converted into it by the backend).
  reporting_currency: string;
  is_closed: boolean;
  has_ledger_drift: boolean;
  fx_incomplete: boolean;
  income: string;
  // Opening balances on spendable accounts landing in this month: assignable
  // like income, but not earned this month (backend SPENDABLE_ACCOUNT_TYPES).
  starting_balance: string;
  assigned: string;
  available_to_assign: string;
  items: EnvelopeItem[];
  warnings: EnvelopeWarning[];
}

export interface EnvelopeMonthSummary extends EnvelopeMonthRef {
  is_closed: boolean;
  has_ledger_drift: boolean;
}

export interface EnvelopeAllocationInput {
  planned_amount?: string;
  assigned_amount: string;
  rollover_positive?: boolean;
  rollover_negative?: boolean;
}

export interface EnvelopeMoveInput {
  from_category_id: number;
  to_category_id: number;
  amount: string;
  note?: string | null;
}

export interface EnvelopeTemplateItemInput {
  category_id: number;
  planned_amount: string;
  rollover_positive: boolean;
  rollover_negative: boolean;
}

export interface EnvelopeTemplateItem extends EnvelopeTemplateItemInput {
  id?: number;
  category_name?: string;
}

export interface EnvelopeTemplate {
  id: number;
  name: string;
  items: EnvelopeTemplateItem[];
}

export interface EnvelopeTemplateInput {
  name: string;
  items: EnvelopeTemplateItemInput[];
}

export interface EnvelopeFundInput {
  template_id?: number | null;
  copy_plan_from?: EnvelopeMonthRef | null;
}

export interface EnvelopeFundResult extends EnvelopeMonth {
  unfunded: Array<{ category_id: number; shortfall: string }>;
}

export interface EnvelopeAuditEvent {
  id: number;
  event_type: "allocation" | "move" | "template_applied" | "month_closed" | "month_reopened";
  category_id: number | null;
  from_category_id: number | null;
  to_category_id: number | null;
  amount: string;
  note: string | null;
  created_at: string;
}

export interface AdviceItem {
  key: string;
  tone: "positive" | "neutral" | "warning";
  params: Record<string, string | number>;
}

export interface AdviceResponse {
  // Currency of every money param (amount/current/average) in `items`.
  reporting_currency: string;
  incomplete: boolean;
  items: AdviceItem[];
}

export interface FinancialAlert {
  key: string;
  severity: string;
  params: Record<string, number>;
}

export type CryptoTransactionType = "buy" | "sell";

export interface CryptoPortfolio {
  id: number;
  name: string;
  color: string | null;
  is_archived: boolean;
}

export interface CryptoPortfolioInput {
  name: string;
  is_archived?: boolean;
}

export interface CryptoHolding {
  asset_id: number;
  portfolio_id: number;
  coingecko_id: string;
  symbol: string;
  name: string;
  thumb_url: string | null;
  // Lives on the underlying Asset — edited via PATCH /assets/{asset_id},
  // same endpoint every other Asset already uses.
  risk_level: RiskLevel;
  // Free-form chain name (e.g. "Ethereum", "Tron") — not validated against
  // a fixed list, since the same coin can carry different bridge/
  // counterparty risk per chain and risk_level alone can't capture that.
  // Edited via PATCH /crypto/holdings/{asset_id}.
  network: string | null;
  // Both derived from the buy/sell log (see CryptoTransaction) — never
  // edited directly.
  quantity: string;
  avg_buy_price: string | null;
  // Cached from the last successful CoinGecko sync — null means "added but
  // never priced yet" (CoinGecko was unreachable right at creation),
  // distinct from a real zero.
  current_price: string | null;
  price_change_1h: string | null;
  price_change_24h: string | null;
  price_change_7d: string | null;
  price_change_30d: string | null;
  // Stands in for "all time" on the Best/Worst Performer stat — CoinGecko's
  // free tier caps historical lookback at 365 days regardless.
  price_change_1y: string | null;
  value: string | null;
  cost_basis: string | null;
  profit_loss: string | null;
  profit_loss_percent: number | null;
}

export interface CryptoHoldingCreateInput {
  // Omit to file the coin under the default portfolio (auto-created if
  // none exists yet — see services/crypto_service.py's
  // get_or_create_default_portfolio).
  portfolio_id?: number | null;
  coingecko_id: string;
  symbol: string;
  name: string;
  thumb_url?: string | null;
  // A holding always starts with its first buy.
  quantity: string;
  price_per_unit: string;
  date: string;
  note?: string | null;
  // Omit to default to "high" server-side — crypto's own textbook risk
  // tier — but overridable per coin (a large-cap isn't a memecoin).
  risk_level?: RiskLevel;
  // Free text, e.g. "Ethereum" or "Tron" — see CryptoHolding.network.
  network?: string | null;
}

export interface CryptoHoldingUpdateInput {
  network?: string | null;
}

export interface CryptoTransaction {
  id: number;
  asset_id: number;
  type: CryptoTransactionType;
  quantity: string;
  price_per_unit: string;
  date: string;
  note: string | null;
}

export interface CryptoTransactionInput {
  type: CryptoTransactionType;
  quantity: string;
  price_per_unit: string;
  date: string;
  note?: string | null;
}

export interface CryptoSyncResult {
  synced: boolean;
  last_synced_at: string | null;
  error_key: "unreachable" | null;
  holdings: CryptoHolding[];
}

export interface CryptoSearchResult {
  coingecko_id: string;
  symbol: string;
  name: string;
  thumb_url: string | null;
}

// Real 90-day % price change per coin, fetched on demand only while the
// 90d range is selected — see services/crypto_service.py's
// get_90d_performance for why this can't ride along with the regular sync.
export interface CryptoPerformancePoint {
  asset_id: number;
  price_change_percent: number | null;
}

export interface CryptoPerformanceResponse {
  items: CryptoPerformancePoint[];
}

// No "24h" — the price history is only as dense as the sync cadence (see
// services/crypto_service.py's AUTO_REFRESH_INTERVAL), so a 24h chart would
// be one or two points, not a smooth intraday line.
export type CryptoRange = "7d" | "30d" | "90d" | "all";

export interface CryptoHistoryPoint {
  date: string;
  value: string;
}

export interface CryptoHistoryResponse {
  range: CryptoRange;
  current: string;
  change_amount: string;
  change_percent: number | null;
  series: CryptoHistoryPoint[];
}

export interface AppSettings {
  currency: string;
  negative_cash_flow_threshold_months: number;
  net_worth_decline_threshold_months: number;
  risky_allocation_threshold_percent: number;
  idle_cash_threshold_amount: string;
  idle_cash_threshold_days: number;
  /** Read-only: the running backend release. Comes back here rather than
   * from /api/health, which is served without auth. */
  app_version: string;
}
