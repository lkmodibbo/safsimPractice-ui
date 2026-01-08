import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import { LessonPlanDtoRes, LessonPlanRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useLateLessonPlansGet = ({ weekId }) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [lateLessonPlans, setLateLessonPlans] = useState<LessonPlanDtoRes[]>([]);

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

  const fetchLateLessonPlans = useCallback(async () => {
    setLoading(true);
    try {
      const Params = {
        offset,
        limit,
        id: weekId,
      };
      const data = await apiWrapper(() =>
        LessonPlanRestControllerService.getLateSubmisionsUsingGet(Params),
      );
      setLateLessonPlans(data.content || []);
      setPageable(data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, [offset, limit, setPageable, weekId]);

  useEffect(() => {
    fetchLateLessonPlans();
  }, [fetchLateLessonPlans, weekId]);

  return {
    loading,
    lateLessonPlans,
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

export default useLateLessonPlansGet;
