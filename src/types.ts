// ── Client configuration ──────────────────────────────────────────────

export interface PayNexusConfig {
  /** Secret API key (sk_...) for authenticated requests. */
  secretKey: string;
  /** Webhook secret (whsec_...) used for signature verification. */
  webhookSecret?: string;
  /** Base URL of the PayNexus API. Defaults to https://api.paynexus.co.ke/api */
  baseUrl?: string;
  /** Request timeout in milliseconds. Defaults to 30 000. */
  timeout?: number;
}

// ── Generic API envelope ──────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  pagination?: Pagination;
}

export interface Pagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number | null;
  to: number | null;
}

// ── Payments ──────────────────────────────────────────────────────────

/** Countries PayNexus takes payments in. */
export type Country = 'KE' | 'UG' | 'TZ';

/** Mobile-money providers: M-Pesa (Kenya), Airtel (KE/UG/TZ), MTN (Uganda), Vodacom M-Pesa (Tanzania). */
export type Provider = 'mpesa' | 'airtel' | 'mtn' | 'vodacom';

/** How money reaches the merchant. */
export type RoutingMode = 'direct' | 'merchant_keys' | 'invoice_payee' | 'collect_payout';

export interface InitiatePaymentParams {
  /** Amount in the country's currency (KES, UGX or TZS). */
  amount: number;
  /** Customer mobile number, e.g. 0712345678, 0772123456 or +255754123456. */
  phone: string;
  /**
   * ID of the merchant payment account to charge through. When omitted,
   * PayNexus uses your first active account for `country` (and `provider`).
   */
  payment_account_id?: number;
  /** Country of the payment. Defaults to KE. */
  country?: Country;
  /** Provider to use in that country. Defaults to the country's first provider you have an account for. */
  provider?: Provider;
  /** Optional description shown to the customer. */
  description?: string;
  /** Your own reference (invoice or order number), up to 20 characters. */
  account_reference?: string;
  /** Free-form data stored with the payment. */
  metadata?: Record<string, unknown>;
}

export interface PaymentData {
  payment_id: number;
  reference: string;
  country: Country;
  provider: Provider;
  routing_mode: RoutingMode;
  /** Provider request id (M-Pesa CheckoutRequestID, MTN reference id, ...). */
  checkout_request_id: string | null;
  merchant_request_id: string | null;
  amount: number | string;
  currency: string;
  phone: string;
  status: PaymentStatus;
  /** MTN invoice number the customer pays against (invoice routing only). */
  invoice_id: string | null;
  /** Text to show the customer, e.g. "Approve the MTN MoMo prompt on your phone". */
  customer_message: string | null;
}

export interface Payment {
  id: number;
  reference: string;
  status: PaymentStatus;
  amount: string;
  currency: string;
  phone: string;
  payment_method: string;
  country?: Country;
  provider?: Provider;
  routing_mode?: RoutingMode | null;
  invoice_id?: string | null;
  provider_request_id: string | null;
  provider_reference: string | null;
  provider_transaction_id: string | null;
  description: string | null;
  payer_name: string | null;
  failure_reason: string | null;
  payment_account?: PaymentAccountSummary;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
  failed_at: string | null;
}

export interface PaymentAccountSummary {
  id: number;
  provider: string;
  account_name: string;
  type: string;
}

/** `flagged`: the provider reported a different amount than requested; held for review. */
export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'flagged' | 'cancelled' | 'expired';

export interface CountryInfo {
  code: Country;
  name: string;
  currency: string;
  dial_code: string;
  min_amount: number | null;
  max_amount: number | null;
  providers: { code: Provider; name: string; routing_modes: RoutingMode[] }[];
}

export interface StatusByCheckoutIdParams {
  checkout_request_id: string;
}

export interface ListPaymentsParams {
  status?: PaymentStatus;
  payment_method?: string;
  from_date?: string;
  to_date?: string;
  per_page?: number;
  page?: number;
}

// ── Webhooks ──────────────────────────────────────────────────────────

export type WebhookEvent =
  | 'payment.completed'
  | 'payment.failed'
  | 'payment.flagged'
  | 'payment.initiated'
  | 'payout.completed'
  | 'payout.failed'
  | 'invoice.created'
  | 'invoice.paid'
  | 'invoice.overdue'
  | 'account.created'
  | 'account.updated'
  | 'subscription.created'
  | 'subscription.canceled';

export interface RegisterWebhookParams {
  name: string;
  url: string;
  events?: WebhookEvent[];
}

export interface UpdateWebhookParams {
  name?: string;
  url?: string;
  events?: WebhookEvent[];
  active?: boolean;
}

export interface Webhook {
  id: number;
  name: string;
  url: string;
  secret?: string;
  events: WebhookEvent[];
  status: string;
  active: boolean;
  last_triggered_at: string | null;
  last_success_at: string | null;
  failure_count?: number;
  created_at?: string;
}

export interface WebhookPayload {
  event: WebhookEvent;
  timestamp: string;
  data: Record<string, unknown>;
}

// ── Merchant ──────────────────────────────────────────────────────────

export interface Merchant {
  id: number;
  business_name: string | null;
  status: string;
  subscription_status: string;
  subscription_plan: string | null;
  created_at: string;
}

export interface Business {
  id: number;
  business_name: string;
  business_description: string | null;
  business_email: string | null;
  business_phone: string | null;
  business_website: string | null;
  slug: string | null;
  status: string;
  created_at: string;
}

export interface PaymentAccount {
  id: number;
  provider: string;
  type: string;
  account_name: string;
  account_number: string | null;
  till_number: string | null;
  business_number: string | null;
  currency: string;
  environment: string;
  status: string;
  created_at: string;
}

// ── API Keys ──────────────────────────────────────────────────────────

export interface CreateApiKeyParams {
  name: string;
  payment_account_id: number;
  permissions?: string[];
  allowed_ips?: string[];
  allowed_domains?: string[];
  expires_at?: string;
}

export interface UpdateApiKeyParams {
  name?: string;
  permissions?: string[];
  allowed_ips?: string[];
  allowed_domains?: string[];
  status?: 'active' | 'inactive' | 'revoked';
  expires_at?: string;
}

export interface ApiKey {
  id: number;
  name: string;
  api_key?: string;
  permissions: string[] | null;
  allowed_ips: string[] | null;
  allowed_domains: string[] | null;
  status?: string;
  payment_account?: {
    id: number;
    provider: string;
    account_name: string;
  };
  last_used_at?: string | null;
  expires_at: string | null;
  created_at: string;
  updated_at?: string;
}

// ── Request options ───────────────────────────────────────────────────

export interface RequestOptions {
  signal?: AbortSignal;
  timeout?: number;
}
