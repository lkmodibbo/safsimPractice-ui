import useSchoolInfoGet from 'general-hooks/useSchoolInfoGet';
import {
  AcademicProfileTemplateRestControllerService,
  CollaboratorRestControllerService,
  EvaluationRestControllerService,
  EvaluatorRoleRestControllerService,
  ProjectionConfigRestControllerService,
  ScoreEntryRestControllerService,
  SubjectTraitRestControllerService,
} from 'generated';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const usePerformanceConfig = () => {
  const { fetchSchoolInfo, schoolInfo } = useSchoolInfoGet();
  const isGradeEvaluation = schoolInfo?.basic_school_information_dto?.uses_grading_evaluation;
  const isSubjectTrait = schoolInfo?.basic_school_information_dto?.uses_subject_traits;
  const isEvaluators = schoolInfo?.basic_school_information_dto?.uses_evaluator_role;
  const isCollaborators = schoolInfo?.basic_school_information_dto?.uses_collaborator_role;
  const isProjections = schoolInfo?.basic_school_information_dto?.uses_projection;
  const isAcademicProfile = schoolInfo?.basic_school_information_dto?.uses_academic_profile;
  const isSubjectScore = schoolInfo?.basic_school_information_dto?.uses_scores;

  const toggleGradingEvaluation = async () => {
    try {
      await apiWrapper(() => EvaluationRestControllerService.toggleUsesGradingEvaluationUsingPut());
      fetchSchoolInfo();
    } catch (error) {
      handleError(error);
    }
  };

  const toggleSubjectScores = async () => {
    try {
      await apiWrapper(() => ScoreEntryRestControllerService.toggleUsesScoresUsingPut());
      fetchSchoolInfo();
    } catch (error) {
      handleError(error);
    }
  };

  const toggleSubjectTraits = async () => {
    try {
      await apiWrapper(() => SubjectTraitRestControllerService.toggleUsesSubjectTraitsUsingPut());
      fetchSchoolInfo();
    } catch (error) {
      handleError(error);
    }
  };

  const toggleEvaluators = async () => {
    try {
      await apiWrapper(() => EvaluatorRoleRestControllerService.toggleUsesEvaluatorRoleUsingPut());
      fetchSchoolInfo();
    } catch (error) {
      handleError(error);
    }
  };

  const toggleCollaborators = async () => {
    try {
      await apiWrapper(() =>
        CollaboratorRestControllerService.toggleUsesCollaboratorRoleUsingPut(),
      );
      fetchSchoolInfo();
    } catch (error) {
      handleError(error);
    }
  };

  const toggleProjections = async () => {
    try {
      await apiWrapper(() => ProjectionConfigRestControllerService.toggleUsesProjectionUsingPut());
      fetchSchoolInfo();
    } catch (error) {
      handleError(error);
    }
  };

  const toggleAcademicProfile = async () => {
    try {
      await apiWrapper(() =>
        AcademicProfileTemplateRestControllerService.toggleUsesAcademicProfileUsingPut(),
      );
      fetchSchoolInfo();
    } catch (error) {
      handleError(error);
    }
  };

  return {
    isGradeEvaluation,
    isSubjectTrait,
    isEvaluators,
    isCollaborators,
    isProjections,
    isAcademicProfile,
    isSubjectScore,
    toggleGradingEvaluation,
    toggleSubjectTraits,
    toggleEvaluators,
    toggleCollaborators,
    toggleProjections,
    toggleAcademicProfile,
    toggleSubjectScores,
  };
};

export default usePerformanceConfig;
