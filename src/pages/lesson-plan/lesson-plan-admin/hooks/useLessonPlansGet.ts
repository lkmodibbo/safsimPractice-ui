import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import { LessonPlanDtoRes, LessonPlanRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useLessonPlansGet = ({ weekId, subjectId, classLevelId }) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [lessonPlans, setLessonPlans] = useState<LessonPlanDtoRes[]>([]);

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

  const fetchLessonPlansByWeek = useCallback(async () => {
    setLoading(true);
    try {
      const Params = {
        offset,
        limit,
        id: weekId,
        subjectId,
        classLevelId,
        search: debouncedSearchText,
      };
      const data = await apiWrapper(() =>
        LessonPlanRestControllerService.filterSubmittedLessonPlansByWeekUsingGet(Params),
      );
      setLessonPlans(data.content || []);
      setPageable(data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, [offset, limit, setPageable, weekId, classLevelId, subjectId, debouncedSearchText]);

  useEffect(() => {
    fetchLessonPlansByWeek();
  }, [fetchLessonPlansByWeek, weekId, subjectId, classLevelId]);

  return {
    loading,
    lessonPlans,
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

export default useLessonPlansGet;
