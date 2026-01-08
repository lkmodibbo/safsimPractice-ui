/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type PaymentProviderCharge = {
  other_charges?: number;
  payment_method?:
    | 'BANK_DEPOSIT'
    | 'BANK_TRANSFER'
    | 'CASH'
    | 'FLUTTERWAVE'
    | 'PAYSTACK'
    | 'PESAPAL'
    | 'POS'
    | 'STRIPE';
  payment_provider_charge?: number;
};
