/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type MakeSubscriptionPaymentRequest = {
  amount_paid: number;
  email?: string;
  option?: 'PREMIUM' | 'STANDARD' | 'STARTER';
  payment_method:
    | 'BANK_DEPOSIT'
    | 'BANK_TRANSFER'
    | 'CASH'
    | 'FLUTTERWAVE'
    | 'PAYSTACK'
    | 'PESAPAL'
    | 'POS'
    | 'STRIPE';
  redirect_url?: string;
  term_id: string;
};
