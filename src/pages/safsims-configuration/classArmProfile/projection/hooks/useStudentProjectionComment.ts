import { Notify } from '@flexisaf/flexibull2';
import {
  AdminProjectionCommentResponse,
  ProjectionCommentDto,
  ProjectionCommentRequest,
  ProjectionCommentRestControllerService,
} from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { MonthType } from 'utils/types';
import { handleError } from 'utils/utils';

type StudentProgressStats = {
  total: number;
  onTrack: number;
};

export const useStudentProjectionComment = () => {
  const [loadingFetch, setLoadingFetch] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);
  const [content, setContent] = useState<ProjectionCommentDto>({});
  const [allContent, setAllContent] = useState<AdminProjectionCommentResponse[]>([]);
  const [allPagination, setAllPagination] = useState<{
    total: number;
    offset: number;
    limit: number;
  }>({ total: 0, offset: 0, limit: 10 });

  const fetchStudentMonthlyReportComment = useCallback(
    async (payload: { month: MonthType; year: number; studentId: string; subjectId: string }) => {
      setLoadingFetch(true);
      try {
        const response = await apiWrapper(() =>
          ProjectionCommentRestControllerService.getCommentsUsingGet(payload),
        );
        setContent(response);
        setLoadingFetch(false);
        return { success: true, response };
      } catch (error) {
        setLoadingFetch(false);
        setContent({});
        handleError(error);
        return { success: false, response: [] };
      }
    },
    [],
  );

  const postStudentMonthlyReportComment = useCallback(async (payload: ProjectionCommentRequest) => {
    setLoadingSave(true);
    try {
      const response = await apiWrapper(() =>
        ProjectionCommentRestControllerService.saveOrUpdateCommentsUsingPost({ request: payload }),
      );
      setLoadingSave(false);
      Notify('Comment is successfully saved.');
      return { success: true, response };
    } catch (error) {
      setLoadingSave(false);
      handleError(error);
      return { success: false, response: [] };
    }
  }, []);

  const fetchAllStudentMonthlyReportComment = useCallback(
    async (payload: {
      month: MonthType;
      year: number;
      subjectId: string;
      classLevelId: string;
      armId: string;
      limit: number;
      offset: number;
      serach?: string;
    }) => {
      setLoadingFetch(true);
      try {
        const response = await apiWrapper(() =>
          ProjectionCommentRestControllerService.getAdminViewCommentStatusUsingGet(payload),
        );
        setAllContent(response?.content ?? []);
        setAllPagination((prev) => ({ ...prev, total: response?.total_elements ?? 0 }));
        setLoadingFetch(false);
        return { success: true, response };
      } catch (error) {
        setLoadingFetch(false);
        setAllContent([]);
        setAllPagination((prev) => ({ ...prev, total: 0 }));

        if (!(error?.status === 409 && error?.body?.message === 'Term not found.')) {
          handleError(error);
        }

        return { success: false, response: [] };
      }
    },
    [],
  );
  return {
    fetchStudentMonthlyReportComment,
    fetchAllStudentMonthlyReportComment,
    postStudentMonthlyReportComment,
    monthlyComment: content,
    allMonthlyComments: allContent,
    allPagination,
    loadingSave,
    loadingFetch,
  };
};
