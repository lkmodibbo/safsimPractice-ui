import { Notify } from '@flexisaf/flexibull2';
import {
  StudentProjectionAssessmentRequest,
  StudentProjectionAssessmentResponse,
  StudentProjectionAssessmentRestControllerService,
  StudentProjectionAssessmentStartWeekRequest,
  StudentProjectionAssessmentStartWeekRestControllerService,
  StudentProjectionDailySummaryResponse,
} from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export const useStudentProjectionAssessment = () => {
  const [loadingFetch, setLoadingFetch] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);
  const [content, setContent] = useState<StudentProjectionAssessmentResponse[]>([]);
  const [contentCalendar, setContentCalendar] = useState<StudentProjectionDailySummaryResponse[]>(
    [],
  );

  const fetchStudentProjectionAssessment = useCallback(
    async (payload: {
      date: string;
      studentId: string;
      subjectId: string;
      termId: string;
      classLevelId: string;
    }) => {
      setLoadingFetch(true);
      try {
        const response = await apiWrapper(() =>
          StudentProjectionAssessmentRestControllerService.getStudentAssessmentUsingGet(payload),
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

  const postStudentProjectionAssessment = useCallback(
    async (payload: StudentProjectionAssessmentRequest) => {
      setLoadingSave(true);
      try {
        const response = await apiWrapper(() =>
          StudentProjectionAssessmentRestControllerService.recordStudentAssessmentUsingPost({
            request: payload,
          }),
        );
        setLoadingSave(false);
        Notify('Assessment saved successfully.');
        return { success: true, response };
      } catch (error) {
        setLoadingSave(false);
        handleError(error);
        return { success: false, response: [] };
      }
    },
    [],
  );

  const deleteStudentProjectionAssessment = useCallback(
    async (payload: {
      classLevelId: string;
      date: string;
      studentId: string;
      subjectId: string;
      weeklyAssessmentId: string;
    }) => {
      setLoadingSave(true);
      try {
        const response = await apiWrapper(() =>
          StudentProjectionAssessmentRestControllerService.deleteStudentAssessmentUsingDelete(
            payload,
          ),
        );
        setLoadingSave(false);
        Notify('Assessment successfully deleted.');
        return { success: true, response };
      } catch (error) {
        setLoadingSave(false);
        handleError(error);
        return { success: false, response: [] };
      }
    },
    [],
  );

  const fetchStudentProjectionCalendar = useCallback(
    async (payload: {
      endDate: string;
      startDate: string;
      studentId: string;
      subjectId: string;
      classLevelId: string;
    }) => {
      setLoadingFetch(true);
      try {
        const response = await apiWrapper(() =>
          StudentProjectionAssessmentRestControllerService.getPagesReadByDateUsingGet(payload),
        );
        setLoadingFetch(false);
        setContentCalendar(response);
        return { success: true, response };
      } catch (error) {
        setLoadingFetch(false);
        handleError(error);
        setContentCalendar([]);
        return { success: false, response: [] };
      }
    },
    [],
  );

  const postStudentProjectionStart = useCallback(
    async (payload: StudentProjectionAssessmentStartWeekRequest) => {
      setLoadingSave(true);
      try {
        const response = await apiWrapper(() =>
          StudentProjectionAssessmentStartWeekRestControllerService.assignStudentStartWeekUsingPost(
            {
              request: payload,
            },
          ),
        );
        setLoadingSave(false);
        return { success: true, response };
      } catch (error) {
        setLoadingSave(false);
        handleError(error);
        return { success: false, response: [] };
      }
    },
    [],
  );

  return {
    loadingFetch,
    loadingSave,
    studentAssessmentList: content,
    fetchStudentProjectionAssessment,
    postStudentProjectionAssessment,
    deleteStudentProjectionAssessment,
    fetchStudentProjectionCalendar,
    contentCalendar,
    postStudentProjectionStart,
  };
};
