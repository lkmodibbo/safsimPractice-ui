import {
  StudentProjectionAssessmentProgressResponse,
  StudentProjectionAssessmentReportResponse,
  StudentProjectionAssessmentRestControllerService,
} from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

type StudentProgressStats = {
  total: number;
  onTrack: number;
};

export const useStudentProjection = () => {
  const [loadingFetch, setLoadingFetch] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);
  const [content, setContent] = useState<StudentProjectionAssessmentProgressResponse[]>([]);
  const [stats, setStats] = useState<StudentProgressStats>({ total: 0, onTrack: 0 });

  const [loadingReport, setLoadingReport] = useState(false);
  const [reportContent, setReportContent] = useState<StudentProjectionAssessmentReportResponse>({});

  const fetchStudentProjectionProgress = useCallback(
    async (payload: { armId: string; classLevelId: string; subjectId: string; termId: string }) => {
      setLoadingFetch(true);
      try {
        const response = await apiWrapper(() =>
          StudentProjectionAssessmentRestControllerService.getClassProgressUsingGet(payload),
        );
        setLoadingFetch(false);
        setContent(response);
        let onTrack = 0;
        response?.forEach((student) => {
          if (student?.is_on_track) {
            onTrack += 1;
          }
        });
        setStats({ total: response?.length, onTrack });
        return { success: true, response };
      } catch (error) {
        setLoadingFetch(false);
        handleError(error);
        setStats({ total: 0, onTrack: 0 });
        setContent([]);
        return { success: false, response: [] };
      }
    },
    [],
  );

  const fetchStudentProjectionReport = useCallback(
    async (payload: {
      classLevelId: string;
      endDate: string;
      startDate: string;
      studentId: string;
      subjectId: string;
    }) => {
      setLoadingReport(true);
      try {
        const response = await apiWrapper(() =>
          StudentProjectionAssessmentRestControllerService.getReportTableUsingGet(payload),
        );
        setLoadingReport(false);
        setReportContent(response);
        return { success: true, response };
      } catch (error) {
        setLoadingReport(false);
        handleError(error);
        setReportContent({});
        return { success: false, response: [] };
      }
    },
    [],
  );

  return {
    loadingFetch,
    studentProgressList: content,
    studentProgressStats: stats,
    fetchStudentProjectionProgress,
    fetchStudentProjectionReport,
    studentReport: reportContent,
    loadingReport,
  };
};
