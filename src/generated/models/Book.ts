/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { Chapter } from './Chapter';

export type Book = {
  chapters?: Array<Chapter>;
  id: string;
  name: string;
};
