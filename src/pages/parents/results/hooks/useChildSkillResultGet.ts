import {
  CognitiveSkillAssessmentRestControllerService,
  GroupedStudentSkillAssessmentResponse,
} from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

type IProps = {
  studentId: string;
  termId: string;
  skillGroupId?: string;
};

const useChildSkillResultGet = () => {
  const [loadingChildSkillResult, setLoadingChildSkillResult] = useState<boolean>(false);
  const [childSkillResult, setChildSkillResult] = useState<
    GroupedStudentSkillAssessmentResponse | undefined
  >(undefined);

  const featchChildSkillResultGrouped = useCallback(
    async ({ studentId, termId, skillGroupId }: IProps) => {
      setLoadingChildSkillResult(true);
      try {
        const response = await apiWrapper(() =>
          CognitiveSkillAssessmentRestControllerService.getStudentSkillAssessmentsGroupedUsingGet({
            studentId,
            termId,
            skillGroupId,
          }),
        );

        setChildSkillResult(response);

        return { success: true, response };
      } catch (error) {
        handleError(error);

        return { success: false, response: [] };
      } finally {
        setLoadingChildSkillResult(false);
      }
    },
    [],
  );

  return {
    loadingChildSkillResult,
    childSkillResult,
    featchChildSkillResultGrouped,
  };
};

export default useChildSkillResultGet;
