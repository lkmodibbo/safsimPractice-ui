/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { PensionContributionItem } from './PensionContributionItem';

export type PensionContributionReport = {
  payroll_run_id?: string;
  pension_items?: Array<PensionContributionItem>;
  period?: string;
  total_pension_contribution?: number;
  total_staff?: number;
};
