/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { Book } from './Book';
import type { Verse } from './Verse';

export type Chapter = {
  book?: Book;
  english_name: string;
  english_name_translation: string;
  id: string;
  name: string;
  number: number;
  verses?: Array<Verse>;
};
