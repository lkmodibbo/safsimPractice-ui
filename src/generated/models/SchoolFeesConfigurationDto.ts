/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { StaffLiteDto } from './StaffLiteDto';

export type SchoolFeesConfigurationDto = {
  date_created?: string;
  date_modified?: string;
  enable_manual_payment?: boolean;
  enable_minimum_part_payment?: boolean;
  enable_part_payment?: boolean;
  enable_recurring_payment?: boolean;
  flexisaf_amount?: number;
  flexisaf_charge_bearer?: 'PAYER' | 'SCHOOL';
  id?: string;
  minimum_part_payment_percentage?: number;
  modified_by?: StaffLiteDto;
  payment_provider_charge_bearer?: 'PAYER' | 'SCHOOL';
  school_additional_charge?: number;
};
