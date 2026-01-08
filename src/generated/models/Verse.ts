/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { Chapter } from './Chapter';

export type Verse = {
  book_order: number;
  book_part: number;
  chapter?: Chapter;
  id: string;
  page_number: number;
  text: string;
  verse_order: number;
};
