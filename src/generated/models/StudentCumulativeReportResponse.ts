/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { AttendanceSummaryResponse } from './AttendanceSummaryResponse';
import type { BasicSchoolInformationDto } from './BasicSchoolInformationDto';
import type { ClassInformationDto } from './ClassInformationDto';
import type { CumulativeResultAndAssessmentDef } from './CumulativeResultAndAssessmentDef';
import type { EvaluatorCommentDto } from './EvaluatorCommentDto';
import type { EvaluatorStudentSkillAssessmentDto } from './EvaluatorStudentSkillAssessmentDto';
import type { GradeDto } from './GradeDto';
import type { SchoolInfoProjection } from './SchoolInfoProjection';
import type { SkillRatingDefinitionDto } from './SkillRatingDefinitionDto';
import type { StudentDto } from './StudentDto';
import type { StudentEvaluationScoreResponse } from './StudentEvaluationScoreResponse';
import type { StudentSkillAssessmentDto } from './StudentSkillAssessmentDto';
import type { StudentTraitAssessmentDto } from './StudentTraitAssessmentDto';
import type { SubCollaboratorSkillAssessmentResponse } from './SubCollaboratorSkillAssessmentResponse';
import type { SubjectTeacherDto } from './SubjectTeacherDto';
import type { TermCommentDto } from './TermCommentDto';
import type { TermDto } from './TermDto';

export type StudentCumulativeReportResponse = {
  attendance?: AttendanceSummaryResponse;
  class_information?: ClassInformationDto;
  class_size?: number;
  evaluation_scores?: Array<StudentEvaluationScoreResponse>;
  evaluator_comments?: Array<EvaluatorCommentDto>;
  evaluator_skill_assessments?: Array<EvaluatorStudentSkillAssessmentDto>;
  grades?: Array<GradeDto>;
  next_term?: TermDto;
  result?: CumulativeResultAndAssessmentDef;
  school_information?: BasicSchoolInformationDto;
  school_information2?: SchoolInfoProjection;
  skill_assessments?: Array<StudentSkillAssessmentDto>;
  skill_rating_definitions?: Array<SkillRatingDefinitionDto>;
  student?: StudentDto;
  student_trait_assessments?: Array<StudentTraitAssessmentDto>;
  sub_collaborator_skill_assessments?: Record<
    string,
    Array<SubCollaboratorSkillAssessmentResponse>
  >;
  subject_teachers?: Array<SubjectTeacherDto>;
  term?: TermDto;
  term_comments?: Array<TermCommentDto>;
};
