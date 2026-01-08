/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { SectionResponse } from './SectionResponse';

export type DateReport = {
  date?: string;
  date_lines_read?: number;
  date_pages_read?: number;
  sections?: Array<SectionResponse>;
};
