import { OpenAiRestControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useAIComment = () => {
  const [comment, setComment] = useState<string | any>('');
  const [bulkComments, setBulkComments] = useState<any>(null);
  const [loadingComment, setLoadingComment] = useState<boolean>(false);
  const [loadingCorrectGrammar, setLoadingCorrectGrammar] = useState<boolean>(false);
  const [correctedGrammar, setCorrectedGrammar] = useState<string>('');

  const generateComment = async ({
    studentId,
    termId,
    role,
  }: {
    studentId: any;
    termId: any;
    role: 'CLASS_TEACHER' | 'HEAD_TEACHER';
  }) => {
    setLoadingComment(true);
    try {
      const data = await apiWrapper(() =>
        OpenAiRestControllerService.generateCommentUsingGet({
          studentId,
          termId,
          teacherRole: role,
        }),
      );
      setComment(data);
      setLoadingComment(false);
      return data;
    } catch (error) {
      setLoadingComment(false);
      handleError(error);
      return null;
    }
  };
  const generateSubjectTeacherComment = async ({ classLevelId, studentId, subjectId, termId }) => {
    setLoadingComment(true);
    try {
      const data = await apiWrapper(() =>
        OpenAiRestControllerService.generateSubjectTeacherCommentUsingGet({
          classLevelId,
          studentId,
          subjectId,
          termId,
        }),
      );
      setComment(data);
      setLoadingComment(false);
    } catch (error) {
      setComment('');
      setLoadingComment(false);
      handleError(error);
    }
  };

  const generateBulkSubjectTeacherComment = async ({
    armId,
    classLevelId,
    subjectId,
    termId,
    callback,
  }) => {
    setLoadingComment(true);
    try {
      const data = await apiWrapper(() =>
        OpenAiRestControllerService.generateBulkSubjectTeacherCommentUsingGet({
          armId,
          classLevelId,
          subjectId,
          termId,
        }),
      );
      setBulkComments(data);
      setLoadingComment(false);
      callback?.();
    } catch (error) {
      setLoadingComment(false);
      handleError(error);
    }
  };

  const generateMonthlyReportComment = useCallback(
    async (payload: {
      classLevelId: string;
      endDate: string;
      startDate: string;
      studentId: string;
      subjectId: string;
    }) => {
      setLoadingComment(true);
      try {
        const response = await apiWrapper(() =>
          OpenAiRestControllerService.generateMadrasaSubjectTeacherCommentUsingPost(payload),
        );
        setComment(response?.comment);
        setLoadingComment(false);
        return { success: true, response: response };
      } catch (error) {
        setComment('');
        setLoadingComment(false);
        return { success: true };
      }
    },
    [],
  );

  const generateEarlyYearsSubjectTraitComment = async (request) => {
    setLoadingComment(true);
    try {
      const data = await apiWrapper(() =>
        OpenAiRestControllerService.generateEySubjectTraitCommentUsingPost({ request }),
      );
      setComment(data?.comment || '');
      setLoadingComment(false);
      return data;
    } catch (error) {
      setLoadingComment(false);
      handleError(error);
      return null;
    }
  };

  const regenerateEarlyYearsSubjectTraitComment = async (request) => {
    setLoadingComment(true);
    try {
      const data = await apiWrapper(() =>
        OpenAiRestControllerService.regenerateSubjectTraitsEarlyYearsCommentUsingPost({ request }),
      );
      setComment(data?.comment || '');
      setLoadingComment(false);
      return data;
    } catch (error) {
      setLoadingComment(false);
      handleError(error);
      return null;
    }
  };

  const generateEarlyYearsStudentTraitComment = async (request) => {
    setLoadingComment(true);
    try {
      const data = await apiWrapper(() =>
        OpenAiRestControllerService.generateEyStudentTraitCommentUsingPost({ request }),
      );
      setComment(data?.comment || '');
      setLoadingComment(false);
      return data;
    } catch (error) {
      setLoadingComment(false);
      handleError(error);
      return null;
    }
  };

  const correctGrammar = async (input: string) => {
    setLoadingCorrectGrammar(true);
    try {
      const data = await apiWrapper(() =>
        OpenAiRestControllerService.correctGrammarUsingPost({ input }),
      );
      let corrected = data?.corrected_grammer || '';
      // Remove leading 'Here is a corrected version:' or similar phrases
      corrected = corrected.replace(/^here('s| is)? (the )?corrected version:?\s*/i, '');
      setCorrectedGrammar(corrected);
      setLoadingCorrectGrammar(false);
      return corrected;
    } catch (error) {
      setLoadingCorrectGrammar(false);
      handleError(error);
      return '';
    }
  };

  const resetComment = () => {
    setComment('');
    setBulkComments(null);
  };

  return {
    loadingComment,
    comment,
    bulkComments,
    generateComment,
    generateSubjectTeacherComment,
    generateBulkSubjectTeacherComment,
    generateMonthlyReportComment,
    generateEarlyYearsSubjectTraitComment,
    regenerateEarlyYearsSubjectTraitComment,
    generateEarlyYearsStudentTraitComment,
    resetComment,
    correctGrammar,
    loadingCorrectGrammar,
    correctedGrammar,
  };
};

export default useAIComment;
