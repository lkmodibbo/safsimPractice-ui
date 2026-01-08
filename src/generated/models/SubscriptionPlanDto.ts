/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type SubscriptionPlanDto = {
  currency_student_count_amount_map?: Record<string, Record<string, number>>;
  features?: Array<
    | 'ATTENDANCE'
    | 'CBT'
    | 'EXPENSES'
    | 'FEES_MANAGEMENT'
    | 'INVENTORY_MANAGEMENT'
    | 'LESSON_PLAN'
    | 'MESSAGING'
    | 'PARENT_MANAGEMENT'
    | 'PAYROLL'
    | 'RESULT_MANAGEMENT'
    | 'STAFF_MANAGEMENT'
    | 'STUDENT_MANAGEMENT'
  >;
  grade?: number;
  id?: string;
  max_student_count?: number;
};
