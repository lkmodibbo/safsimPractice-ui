import { Notify } from '@flexisaf/flexibull2';
import {
  ClassArmSubjectTraitAssessmentResponse,
  ClassLevelSubjectTraitsResponse,
  EvaluationScoreRequest,
  ScoreEntryRestControllerService,
  StudentEvaluationScoreResponse,
  StudentEvaluationScoreRestControllerService,
  SubjectTraitAssessmentCommentsRequest,
  SubjectTraitAssessmentRequest,
  SubjectTraitAssessmentResponse,
  SubjectTraitAssessmentRestControllerService,
} from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export const useAssessmentsScorePost = () => {
  const [loading, setLoading] = useState(false);

  const saveAsessments = useCallback(async (payload) => {
    setLoading(true);
    try {
      const response = await apiWrapper(() =>
        ScoreEntryRestControllerService.saveScoresUsingPost({ request: payload }),
      );
      setLoading(false);
      return { success: true };
    } catch (err) {
      setLoading(false);
      handleError(err);
      return { success: false };
    }
  }, []);

  return {
    loadingSave: loading,
    saveAsessments,
  };
};

export const useSubjectTraitAssessmentGet = () => {
  const [loading, setLoading] = useState(false);
  const [loadingResult, setLoadingResult] = useState(false);
  const [contentFormat, setContentFormat] = useState<ClassLevelSubjectTraitsResponse>({});
  const [contentStudent, setContentStudent] = useState<SubjectTraitAssessmentResponse[]>([]);
  const [contentResult, setContentResult] = useState<ClassArmSubjectTraitAssessmentResponse>({});

  const fetchSubjectTraitAssessmentFormat = useCallback(
    async (payload: { classLevelId: string; subjectId?: string; termId: string }) => {
      setLoading(true);
      try {
        const response = await apiWrapper(() =>
          SubjectTraitAssessmentRestControllerService.getClassLevelSubjectTraitsUsingGet(payload),
        );
        setContentFormat(response);
        setLoading(false);
        return {
          success: true,
          response: response,
        };
      } catch (err) {
        setContentFormat({});
        setLoading(false);
        return {
          success: false,
          response: {},
        };
      }
    },
    [],
  );

  const fetchStudentAssessment = useCallback(
    async (payload: { armId: string; classLevelId: string; subjectId: string; termId: string }) => {
      setLoading(true);
      try {
        const response = await apiWrapper(() =>
          SubjectTraitAssessmentRestControllerService.getSavedClassLevelSubjectTraitsUsingGet(
            payload,
          ),
        );
        setContentStudent(response);
        setLoading(false);
        return {
          success: true,
          response: response,
        };
      } catch (err) {
        setContentStudent([]);
        setLoading(false);
        return {
          success: false,
          response: [],
        };
      }
    },
    [],
  );

  const fetchStudentResult = useCallback(
    async (payload: { armId: string; classLevelId: string; termId: string }) => {
      setLoadingResult(true);
      try {
        const response = await apiWrapper(() =>
          SubjectTraitAssessmentRestControllerService.getAllSavedClassLevelSubjectTraitsUsingGet(
            payload,
          ),
        );
        setContentResult(response);
        setLoadingResult(false);
        return {
          success: true,
          response: response,
        };
      } catch (err) {
        setContentResult({});
        setLoadingResult(false);
        return {
          success: false,
          response: [],
        };
      }
    },
    [],
  );

  return {
    loading: loading,
    loadingResult: loadingResult,
    subjectAssessmentFormat: contentFormat,
    studentAssessment: contentStudent,
    studentResult: contentResult,
    fetchSubjectTraitAssessmentFormat,
    fetchStudentAssessment,
    fetchStudentResult,
  };
};

export const useSubjectTraitScorePost = () => {
  const [loading, setLoading] = useState(false);

  const saveSubjectTraitAsessments = useCallback(
    async (
      payload: { termId: string; request: SubjectTraitAssessmentRequest },
      callback?: () => void,
    ) => {
      setLoading(true);

      try {
        const response = await apiWrapper(() =>
          SubjectTraitAssessmentRestControllerService.saveSubjectTraitAssessmentsUsingPost(payload),
        );
        callback?.();
        setLoading(false);
        return { success: true, response };
      } catch (err) {
        setLoading(false);
        handleError(err);
        return { success: false };
      }
    },
    [],
  );

  const saveSubjectTraitComments = useCallback(
    async (payload: SubjectTraitAssessmentCommentsRequest) => {
      setLoading(true);
      try {
        const response = await apiWrapper(() =>
          SubjectTraitAssessmentRestControllerService.saveSubjectTraitAssessmentCommentsUsingPost({
            request: payload,
          }),
        );
        Notify('Successfully saved the subject trait comment.', { status: 'success' });
        setLoading(false);
        return { success: true, response };
      } catch (err) {
        setLoading(false);
        handleError(err);
        return { success: false };
      }
    },
    [],
  );

  return {
    loadingSave: loading,
    saveSubjectTraitAsessments,
    saveSubjectTraitComments,
  };
};

export const useEvaluationAssessmentGet = () => {
  const [loading, setLoading] = useState(false);
  const [contentStudent, setContentStudent] = useState<StudentEvaluationScoreResponse[]>([]);

  //   async (payload: { armId: string; classLevelId: string; subjectId: string; termId: string }) => {
  //     setLoading(true);
  //     try {
  //       const response = await apiWrapper(() =>
  //         StudentEvaluationScoreRestControllerService.getEvaluationScoresUsingGet(payload),
  //       );
  //       setContentFormat(response);
  //       setLoading(false);
  //       return {
  //         success: true,
  //         response: response,
  //       };
  //     } catch (err) {
  //       setContentFormat({});
  //       setLoading(false);
  //       return {
  //         success: false,
  //         response: {},
  //       };
  //     }
  //   },
  //   [],
  // );

  const fetchStudentsEvaluationAssessment = useCallback(
    async (payload: { armId: string; classLevelId: string; subjectId: string; termId: string }) => {
      setLoading(true);

      try {
        const response = await apiWrapper(() =>
          StudentEvaluationScoreRestControllerService.getEvaluationScoresUsingGet(payload),
        );
        setContentStudent(response);
        setLoading(false);
        return {
          success: true,
          response: response,
        };
      } catch (err) {
        setContentStudent([]);
        setLoading(false);
        handleError(err);
        return {
          success: false,
          response: [],
        };
      }
    },
    [],
  );

  return {
    loading: loading,
    studentAssessment: contentStudent,
    fetchStudentsEvaluationAssessment,
  };
};

export const useEvalutionTraitScorePost = () => {
  const [loading, setLoading] = useState(false);

  const saveEvaluationTraitAsessments = useCallback(async (payload: EvaluationScoreRequest[]) => {
    setLoading(true);

    try {
      const response = await apiWrapper(() =>
        StudentEvaluationScoreRestControllerService.createEvaluationScoresUsingPost({
          requests: payload,
        }),
      );
      Notify('Successfully saved the Evaluation trait.', { status: 'success' });
      setLoading(false);
      return { success: true, response };
    } catch (err) {
      setLoading(false);
      handleError(err);
      return { success: false };
    }
  }, []);

  return {
    loadingSave: loading,
    saveEvaluationTraitAsessments,
  };
};
