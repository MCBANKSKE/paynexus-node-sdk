import type { HttpClient } from '../http.js';
import type {
  ApiResponse,
  CountryInfo,
  InitiatePaymentParams,
  ListPaymentsParams,
  Payment,
  PaymentData,
  RequestOptions,
  StatusByCheckoutIdParams,
} from '../types.js';

export class PaymentsResource {
  constructor(private readonly http: HttpClient) {}

  /**
   * Start a mobile-money payment in Kenya, Uganda or Tanzania.
   *
   * Pass `country` (and optionally `provider`) or a `payment_account_id`.
   * Without either, PayNexus charges through M-Pesa Kenya as before.
   * Show `customer_message` to the customer: for MTN invoice routing it
   * contains the invoice number to pay.
   */
  async initiate(params: InitiatePaymentParams, options?: RequestOptions): Promise<ApiResponse<PaymentData>> {
    return this.http.post<PaymentData>('/payments/initiate', params as unknown as Record<string, unknown>, options);
  }

  /**
   * Get payment status by its PayNexus reference string.
   */
  async getByReference(reference: string, options?: RequestOptions): Promise<ApiResponse<Payment>> {
    return this.http.get<Payment>(`/payments/${encodeURIComponent(reference)}`, undefined, options);
  }

  /**
   * Get payment status by its numeric ID.
   */
  async getById(id: number, options?: RequestOptions): Promise<ApiResponse<Payment>> {
    return this.http.get<Payment>(`/payments/${id}/status-by-id`, undefined, options);
  }

  /**
   * Get payment status by M-Pesa CheckoutRequestID.
   */
  async getByCheckoutId(params: StatusByCheckoutIdParams, options?: RequestOptions): Promise<ApiResponse<Payment>> {
    return this.http.post<Payment>('/payments/status-by-checkout-id', params as unknown as Record<string, unknown>, options);
  }

  /**
   * Countries and providers PayNexus supports (public endpoint).
   */
  async countries(options?: RequestOptions): Promise<ApiResponse<CountryInfo[]>> {
    return this.http.get<CountryInfo[]>('/countries', undefined, options);
  }

  /**
   * List payments for the authenticated merchant.
   */
  async list(params?: ListPaymentsParams, options?: RequestOptions): Promise<ApiResponse<Payment[]>> {
    return this.http.get<Payment[]>('/payments', params as unknown as Record<string, string | number | undefined>, options);
  }
}
