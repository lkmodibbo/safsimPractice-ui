import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import {
  ClassProjectionOverviewResponse,
  StudentProjectionAssessmentRestControllerService,
} from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface UseClassOverviewProps {
  armId: string;
  classLevelId: string;
  month:
    | 'APRIL'
    | 'AUGUST'
    | 'DECEMBER'
    | 'FEBRUARY'
    | 'JANUARY'
    | 'JULY'
    | 'JUNE'
    | 'MARCH'
    | 'MAY'
    | 'NOVEMBER'
    | 'OCTOBER'
    | 'SEPTEMBER';
  subjectId: string;
  year: number;
  limit?: number;
  offset?: number;
  search?: string;
}

const useClassOverview = ({
  armId,
  classLevelId,
  month,
  subjectId,
  year,
  search,
}: UseClassOverviewProps) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [overview, setOverview] = useState<ClassProjectionOverviewResponse[] | null>(null);

  const {
    limit,
    offset,
    setOffset,
    setLimit,
    lastPage,
    firstPage,
    totalElements,
    totalPages,
    numberOfElements,
    setPageable,
    page,
    setPage,
    pageOptions,
    debouncedSearchText,
    searchText,
    setSearchText,
  } = usePaginationWrapper();

  useEffect(() => {
    setLimit(20);
  }, [setLimit]);

  const fetchClassOverview = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        StudentProjectionAssessmentRestControllerService.getClassOverviewUsingGet({
          armId,
          classLevelId,
          month,
          subjectId,
          year,
          limit,
          offset,
          search: debouncedSearchText,
        }),
      );
      setOverview(data?.content || []);
      setPageable(data);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, [
    armId,
    classLevelId,
    month,
    subjectId,
    year,
    limit,
    offset,
    debouncedSearchText,
    setPageable,
  ]);

  useEffect(() => {
    if (armId && classLevelId && subjectId && month && year) {
      fetchClassOverview();
    }
  }, [
    fetchClassOverview,
    armId,
    classLevelId,
    month,
    subjectId,
    year,
    offset,
    limit,
    debouncedSearchText,
  ]);

  return {
    loadingClassOverview: loading,
    fetchClassOverview,
    classOverview: overview,
    limit,
    offset,
    setOffset,
    setLimit,
    lastPage,
    firstPage,
    totalElements,
    totalPages,
    numberOfElements,
    setPageable,
    page,
    setPage,
    pageOptions,
    debouncedSearchText,
    searchText,
    setSearchText,
  };
};

export default useClassOverview;
