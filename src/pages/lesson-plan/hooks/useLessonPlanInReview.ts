import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import { LessonPlanDtoRes, LessonPlanRestControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

type PayloadType = {
  subjectId?: string;
  classLevelId?: string;
  creatorId?: string;
  termId?: string;
  weekId?: string;
  status?: 'APPROVED' | 'CHANGE_REQUESTED' | 'DRAFT' | 'IN_REVIEW';
};

const useFetchLessonPlanInReview = (id) => {
  const { loading, startLoading, stopLoading } = useLoading();
  const [planstoReview, setPlansToReview] = useState<LessonPlanDtoRes[]>([]);
  const {
    limit,
    offset,
    setOffset,
    setLimit,
    totalElements,
    setPageable,
    page,
    setPage,
    pageOptions,
    searchText,
    setSearchText,
    debouncedSearchText,
  } = usePaginationWrapper();

  const fetchLessonPlansToReview = useCallback(
    async (payload?: PayloadType) => {
      startLoading();

      try {
        const data = await apiWrapper(() =>
          LessonPlanRestControllerService.fetchLessonPlansInReviewUsingGet({
            id,
            limit,
            offset,
            search: debouncedSearchText,
            subjectId: payload?.subjectId,
            classLevelId: payload?.classLevelId,
            creatorId: payload?.creatorId,
            termId: payload?.termId,
            weekId: payload?.weekId,
            status: payload?.status,
          }),
        );
        setPlansToReview(data?.content || []);
        setPageable(data);
        stopLoading();
      } catch (error) {
        stopLoading();
        handleError(error);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [offset, limit, setPageable, debouncedSearchText],
  );

  return {
    loading,
    fetchLessonPlansToReview,
    planstoReview,
    limit,
    offset,
    setOffset,
    setLimit,
    totalElements,
    setPageable,
    page,
    setPage,
    pageOptions,
    searchText,
    setSearchText,
    debouncedSearchText,
  };
};

export default useFetchLessonPlanInReview;
