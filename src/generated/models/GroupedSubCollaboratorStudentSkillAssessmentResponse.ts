/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { GroupedSubCollaboratorStudentSkillAssessment } from './GroupedSubCollaboratorStudentSkillAssessment';
import type { StudentLiteDto } from './StudentLiteDto';
import type { TermLiteDto } from './TermLiteDto';

export type GroupedSubCollaboratorStudentSkillAssessmentResponse = {
  assessments?: Array<GroupedSubCollaboratorStudentSkillAssessment>;
  student?: StudentLiteDto;
  term?: TermLiteDto;
};
