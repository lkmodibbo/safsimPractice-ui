/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type CalculateProrateRequest = {
  calculation_type: 'DEPARTURE' | 'NEW_HIRE';
  net_pay: number;
  staff_id: string;
  start_date: string;
};
