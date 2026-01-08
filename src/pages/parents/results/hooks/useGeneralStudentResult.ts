import { useSubjectTraitAssessmentGet } from 'pages/safsims-configuration/classArmProfile/subjectsAssessments/hooks/useAssessmentScores';
import { useCallback, useEffect } from 'react';
import useAttendanceSummaryGet from './useAttendanceSummaryGet';
import useChildResultGet from './useChildResultGet';
import useChildSkillResultGet from './useChildSkillResultGet';
import useCommentGet from './useCommentGet';
import useTraitAssessmentGet from './useTraitAssessmentGet';

type IProps = {
  early_years: boolean | null;
  isAspose: boolean | undefined;
  studentId: string;
  termId: string;
  classLevelId: string;
  armId: string;
  traitGroupId?: string;
  skillGroupId?: string;
  traitId?: string;
  includeUnapproved?: boolean;
  resultConfigId?: string;
  isCumulative: boolean;
  isClassLevelView: boolean;
};
const useGeneralStudentResult = ({
  early_years,
  isAspose,
  studentId,
  termId,
  classLevelId,
  armId,
  traitGroupId,
  skillGroupId,
  traitId,
  includeUnapproved = false,
  resultConfigId,
  isCumulative,
  isClassLevelView,
}: IProps) => {
  const { loadingComment, studentEotComment, fetchEotComments } = useCommentGet();
  const { loadingChildSkillResult, childSkillResult, featchChildSkillResultGrouped } =
    useChildSkillResultGet();
  const { loadingTraitAssessment, traitAssessment, fetchParentChildTraitAssessment } =
    useTraitAssessmentGet();

  const {
    loadingChildResult,
    childResult,
    fetchChildResult,
    fetchChildCumulativeResult,
    cumulativeResult,
    childLevelResult,
    fetchChildLevelResult,
    cumulativeLevelResult,
    fetchChildLevelCumulativeResult,
  } = useChildResultGet();

  const { loadingAttendanceSummary, attendanceSummary, fetchAttendanceSummary } =
    useAttendanceSummaryGet();
  const {
    loadingResult: loadingSubjectTrait,
    studentResult: subjectTrait,
    fetchStudentResult: fetchStudentSubjectTraitResult,
  } = useSubjectTraitAssessmentGet();

  const getTraitResult = useCallback(() => {
    if (studentId && termId) {
      const payload = { studentId, termId, includeUnapproved, traitGroupId, traitId };
      fetchParentChildTraitAssessment(payload);
    }
  }, [
    fetchParentChildTraitAssessment,
    includeUnapproved,
    studentId,
    termId,
    traitGroupId,
    traitId,
  ]);

  const getSubjectTraitResult = useCallback(() => {
    if (armId && classLevelId && termId) {
      const payload = { armId, classLevelId, termId };
      fetchStudentSubjectTraitResult(payload);
    }
  }, [armId, classLevelId, fetchStudentSubjectTraitResult, termId]);

  const getSkillResult = useCallback(() => {
    if (studentId && termId) {
      const payload = { studentId, termId, skillGroupId };
      featchChildSkillResultGrouped(payload);
    }
  }, [featchChildSkillResultGrouped, skillGroupId, studentId, termId]);

  const getChildResult = useCallback(() => {
    if (studentId && termId && resultConfigId) {
      const payload = { studentId, termId, includeUnapproved: false, resultConfigId };

      if (isClassLevelView) {
        if (isCumulative) {
          fetchChildLevelCumulativeResult(payload);
        } else {
          fetchChildLevelResult(payload);
        }
      } else {
        if (isCumulative) {
          fetchChildCumulativeResult(payload);
        } else {
          fetchChildResult(payload);
        }
      }
    }
  }, [
    studentId,
    termId,
    resultConfigId,
    isClassLevelView,
    isCumulative,
    fetchChildLevelCumulativeResult,
    fetchChildLevelResult,
    fetchChildCumulativeResult,
    fetchChildResult,
  ]);

  const getComment = useCallback(() => {
    if (studentId && termId) {
      const payload = { studentId, termId, traitGroupId };
      fetchEotComments(payload);
    }
  }, [fetchEotComments, studentId, termId, traitGroupId]);

  const getAttendanceSummary = useCallback(() => {
    if (studentId && termId) {
      const payload = { studentId, termId };
      fetchAttendanceSummary(payload);
    }
  }, [fetchAttendanceSummary, studentId, termId]);

  const getGeneralStudentResult = useCallback(() => {
    if (isAspose) return;

    if (early_years === true) {
      getTraitResult();
    } else if (early_years === false) {
      getChildResult();
    } else if (early_years === null) {
      getTraitResult();
      getSubjectTraitResult();
      getChildResult();
    }
    getComment();
    getSkillResult();
    getAttendanceSummary();
  }, [
    early_years,
    getAttendanceSummary,
    getChildResult,
    getComment,
    getSkillResult,
    getSubjectTraitResult,
    getTraitResult,
    isAspose,
  ]);

  useEffect(() => {
    getGeneralStudentResult();
  }, [getGeneralStudentResult]);

  return {
    loadingComment,
    loadingChildSkillResult,
    loadingTraitAssessment,
    loadingChildResult,
    loadingAttendanceSummary,
    loadingSubjectTrait,
    studentEotComment,
    childSkillResult,
    traitAssessment,
    childResult: isClassLevelView ? childLevelResult : childResult,
    cumulativeResult: isClassLevelView ? cumulativeLevelResult : cumulativeResult,
    attendanceSummary,
    subjectTrait,
  };
};

export default useGeneralStudentResult;
