export type FIX_ANY = any;

export type SelectOptionType = {
  label: string;
  value: any;
  extra?: any;
  order?: any;
  iso3?: any;
} | null;

export type MonthType =
  | 'APRIL'
  | 'AUGUST'
  | 'DECEMBER'
  | 'FEBRUARY'
  | 'JANUARY'
  | 'JULY'
  | 'JUNE'
  | 'MARCH'
  | 'MAY'
  | 'NOVEMBER'
  | 'OCTOBER'
  | 'SEPTEMBER';

export enum BillingCycleEnum {
  TERMLY = 'TERMLY',
  MONTHLY = 'MONTHLY',
}
