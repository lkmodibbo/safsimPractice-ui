/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */

import type { AttendanceSummaryResponse } from './AttendanceSummaryResponse';
import type { ClassInformationDto } from './ClassInformationDto';
import type { ClassLevelProjection } from './ClassLevelProjection';
import type { ClassMemberProjection } from './ClassMemberProjection';
import type { CumulativeResultAndAssessmentDef } from './CumulativeResultAndAssessmentDef';
import type { EvaluatorCommentProjection } from './EvaluatorCommentProjection';
import type { EvaluatorStudentSkillAssessmentProjection } from './EvaluatorStudentSkillAssessmentProjection';
import type { GradeEntityInterfaceProjection } from './GradeEntityInterfaceProjection';
import type { NextTermProjection } from './NextTermProjection';
import type { SchoolInfoProjection } from './SchoolInfoProjection';
import type { SkillRatingDefinitionDto } from './SkillRatingDefinitionDto';
import type { StudentEvaluationScoreResponse } from './StudentEvaluationScoreResponse';
import type { StudentSkillAssessmentProjection } from './StudentSkillAssessmentProjection';
import type { StudentSubCollaboratorProjection } from './StudentSubCollaboratorProjection';
import type { StudentTraitAssessmentProjection } from './StudentTraitAssessmentProjection';
import type { SubCollaboratorStudentSkillCommentProjection } from './SubCollaboratorStudentSkillCommentProjection';
import type { SubjectTeacherProjection } from './SubjectTeacherProjection';
import type { TermCommentProjection } from './TermCommentProjection';

export type StudentCumulativeReportProjectionResponse = {
  attendance?: AttendanceSummaryResponse;
  class_information?: ClassInformationDto;
  class_level?: ClassLevelProjection;
  class_member_projection?: ClassMemberProjection;
  class_size?: number;
  country_name?: string;
  evaluation_scores?: Array<StudentEvaluationScoreResponse>;
  evaluator_comments?: Array<EvaluatorCommentProjection>;
  evaluator_skill_assessments?: Array<EvaluatorStudentSkillAssessmentProjection>;
  grade_entity_projections?: Array<GradeEntityInterfaceProjection>;
  next_term?: NextTermProjection;
  result?: CumulativeResultAndAssessmentDef;
  school_information?: SchoolInfoProjection;
  skill_assessments?: Array<StudentSkillAssessmentProjection>;
  skill_rating_definitions?: Array<SkillRatingDefinitionDto>;
  student_trait_assessments?: Array<StudentTraitAssessmentProjection>;
  sub_collaborator_skill_assessments?: Record<
    string,
    Array<SubCollaboratorStudentSkillCommentProjection>
  >;
  sub_collaborators?: Array<StudentSubCollaboratorProjection>;
  subject_teachers?: Array<SubjectTeacherProjection>;
  term_comments?: Array<TermCommentProjection>;
};
