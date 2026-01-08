/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ProfileTemplateQuestion } from './ProfileTemplateQuestion';

export type ProfileTemplateSection = {
  order: number;
  questions: Array<ProfileTemplateQuestion>;
  title: string;
};
