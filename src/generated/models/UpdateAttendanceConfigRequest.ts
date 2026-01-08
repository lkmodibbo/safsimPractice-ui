/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

export type UpdateAttendanceConfigRequest = {
  class_level_id: string;
  days: Array<'FRIDAY' | 'MONDAY' | 'SATURDAY' | 'SUNDAY' | 'THURSDAY' | 'TUESDAY' | 'WEDNESDAY'>;
  term_id: string;
  type: 'AFTERNOON' | 'BOTH' | 'MORNING';
};
