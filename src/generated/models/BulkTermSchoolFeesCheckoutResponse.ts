/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { BasicStudentInfo } from './BasicStudentInfo';
import type { PaymentProviderCharge } from './PaymentProviderCharge';
import type { StudentPaymentTermBreakdown } from './StudentPaymentTermBreakdown';

export type BulkTermSchoolFeesCheckoutResponse = {
  payment_provider_charges?: Array<PaymentProviderCharge>;
  student_info?: BasicStudentInfo;
  student_payment_term_breakdown_list?: Array<StudentPaymentTermBreakdown>;
};
