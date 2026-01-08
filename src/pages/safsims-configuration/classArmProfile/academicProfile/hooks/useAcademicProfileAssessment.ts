import { Notify } from '@flexisaf/flexibull2';
import {
  AcademicProfileAssessmentRequest,
  AcademicProfileAssessmentResponse,
  AcademicProfileAssessmentRestControllerService,
} from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export const useAcademicProfileAssessment = () => {
  const [loadingFetch, setLoadingFetch] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);
  const [content, setContent] = useState<AcademicProfileAssessmentResponse | null>(null);

  const fetchStudentAssessment = useCallback(
    async (payload: { profileTemplateId: string; studentId: string }) => {
      setLoadingFetch(true);
      try {
        const response = await apiWrapper(() =>
          AcademicProfileAssessmentRestControllerService.getProfileAssessmentUsingGet(payload),
        );

        setContent(response);
        setLoadingFetch(false);
        return { success: true, response };
      } catch (error) {
        handleError(error);
        setLoadingFetch(false);
        setContent(null);
        return { success: false, response: {} };
      }
    },
    [],
  );

  const fetchStudentAssessmentWithDataSource = useCallback(
    async (payload: { profileTemplateId: string; studentId: string }) => {
      setLoadingFetch(true);
      try {
        const response = await apiWrapper(() =>
          AcademicProfileAssessmentRestControllerService.getProfileAssessmentWithDataSourceValuesUsingGet(
            payload,
          ),
        );

        const sortedResponse: AcademicProfileAssessmentResponse = {
          ...response,
          sections: (response?.sections || [])
            ?.sort((a, b) => {
              if ((a?.section_order || 0) > (b?.section_order || 0)) {
                return 1;
              }
              if ((a?.section_order || 0) < (b?.section_order || 0)) {
                return -1;
              }
              return 0;
            })
            .map((section) => ({
              ...section,
              question_answer_pairs: (section?.question_answer_pairs || [])
                ?.sort((a, b) => {
                  if ((a?.question?.question_order || 0) > (b?.question?.question_order || 0)) {
                    return 1;
                  }
                  if ((a?.question?.question_order || 0) < (b?.question?.question_order || 0)) {
                    return -1;
                  }
                  return 0;
                })
                .map((questionAnswer) => ({
                  ...questionAnswer,
                  question: {
                    ...questionAnswer?.question,
                    options: (questionAnswer?.question?.options || [])?.sort((a, b) => {
                      if ((a?.option_order || 0) > (b?.option_order || 0)) {
                        return 1;
                      }
                      if ((a?.option_order || 0) < (b?.option_order || 0)) {
                        return -1;
                      }
                      return 0;
                    }),
                  },
                })),
            })),
        };

        setContent(sortedResponse);
        setLoadingFetch(false);
        return { success: true, response: sortedResponse };
      } catch (error) {
        handleError(error);
        setLoadingFetch(false);
        setContent(null);
        return { success: false, response: {} };
      }
    },
    [],
  );

  const postStudentAssessment = useCallback(async (payload: AcademicProfileAssessmentRequest) => {
    setLoadingSave(true);
    try {
      const response = await apiWrapper(() =>
        AcademicProfileAssessmentRestControllerService.saveProfileAssessmentUsingPost({
          request: payload,
        }),
      );
      setLoadingSave(false);
      Notify('Student Assessment is successfully saved.');
      return { success: true, response };
    } catch (error) {
      handleError(error);
      setLoadingSave(false);
      return { success: false, response: {} };
    }
  }, []);

  return {
    loadingFetch,
    loadingSave,
    postStudentAssessment,
    fetchStudentAssessment,
    studentAssessment: content,
    fetchStudentAssessmentWithDataSource,
  };
};
