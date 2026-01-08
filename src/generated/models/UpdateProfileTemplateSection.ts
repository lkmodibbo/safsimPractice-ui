/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { ProfileTemplateQuestion } from './ProfileTemplateQuestion';
import type { UpdateProfileTemplateQuestion } from './UpdateProfileTemplateQuestion';

export type UpdateProfileTemplateSection = {
  new_questions?: Array<ProfileTemplateQuestion>;
  order: number;
  section_id: string;
  title: string;
  updated_questions: Array<UpdateProfileTemplateQuestion>;
};
