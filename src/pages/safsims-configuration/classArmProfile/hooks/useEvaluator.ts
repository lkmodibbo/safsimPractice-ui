import { Notify } from '@flexisaf/flexibull2';
import {
  EvaluatorCommentRequest,
  EvaluatorCommentRestControllerService,
  EvaluatorStudentSkillAssessmentDto,
  EvaluatorStudentSkillAssessmentRequest,
  EvaluatorStudentSkillAssessmentRestControllerService,
} from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export const useEvaluatorComment = () => {
  const [loadingFetch, setLoadingFetch] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);

  const postEvaluatorComment = async (payload: EvaluatorCommentRequest) => {
    setLoadingSave(true);
    try {
      const response = await apiWrapper(() =>
        EvaluatorCommentRestControllerService.saveEvaluatorCommentsUsingPost({
          request: payload,
        }),
      );
      Notify(`Comments are saved successfully.`, {
        status: 'success',
        position: 'top-right',
      });
      setLoadingSave(false);
      return { success: true, response };
    } catch (error) {
      setLoadingSave(false);
      handleError(error);
      return { success: false, error };
    }
  };

  const fetchEvaluatorComment = useCallback(
    async (payload: {
      armId?: string | undefined;
      classLevelId?: string | undefined;
      termId?: string | undefined;
    }) => {
      setLoadingFetch(true);
      try {
        const response = await apiWrapper(() =>
          EvaluatorCommentRestControllerService.getEvaluatorCommentsByClassUsingGet(payload),
        );
        setLoadingFetch(false);
        return { success: true, response };
      } catch (error) {
        setLoadingFetch(false);
        handleError(error);
        return { success: false, response: [] };
      }
    },
    [],
  );

  return {
    loadingFetch,
    loadingSave,
    postEvaluatorComment,
    fetchEvaluatorComment,
  };
};

export const useEvaluatorSkills = () => {
  const [loadingFetch, setLoadingFetch] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);
  const [content, setContent] = useState<EvaluatorStudentSkillAssessmentDto[]>([]);

  const postEvaluatorSkills = async (payload: EvaluatorStudentSkillAssessmentRequest) => {
    setLoadingSave(true);
    try {
      const response = await apiWrapper(() =>
        EvaluatorStudentSkillAssessmentRestControllerService.saveSkillAssessmentsUsingPost({
          request: payload,
        }),
      );
      Notify(`Assessment are saved successfully.`, {
        status: 'success',
        position: 'top-right',
      });
      setLoadingSave(false);
      return { success: true, response };
    } catch (error) {
      setLoadingSave(false);
      handleError(error);
      return { success: false, error };
    }
  };

  const getEvaluatorSkills = useCallback(
    async (payload: {
      evaluatorRoleId: string;
      studentId: string;
      termId: string;
      skillGroupId?: string | undefined;
    }) => {
      setLoadingFetch(true);
      try {
        const response = await apiWrapper(() =>
          EvaluatorStudentSkillAssessmentRestControllerService.getSkillAssessmentsUsingGet(payload),
        );
        setLoadingFetch(false);
        setContent(response);
        return { success: true, response };
      } catch (error) {
        setLoadingFetch(false);
        handleError(error);
        setContent([]);
        return { success: false, response: [] };
      }
    },
    [],
  );

  return {
    loadingFetch,
    loadingSave,
    postEvaluatorSkills,
    getEvaluatorSkills,
    evaluatorAssessment: content,
  };
};
