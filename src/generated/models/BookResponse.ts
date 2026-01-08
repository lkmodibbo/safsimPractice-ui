/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ChapterData } from './ChapterData';

export type BookResponse = {
  chapters?: Array<ChapterData>;
  id?: string;
  title?: string;
};
