import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import {
  MadrasaExamAssessmentRestControllerService,
  TeacherMadrasaExamStatusResponse,
} from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useGetPaginatedExamReady = ({
  classLevelId,
  subjectId,
  termId,
  armId,
  withoutPagination,
}: {
  withoutPagination?: boolean;
  classLevelId?: string;
  subjectId?: string;
  termId?: string;
  armId?: string;
}) => {
  const { loading, startLoading, stopLoading } = useLoading();
  const [list, setList] = useState<TeacherMadrasaExamStatusResponse[]>([]);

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

  const fetchTeacherExamReady = useCallback(
    async ({ limit, offset, debouncedSearchText, classLevelId, subjectId, termId, armId }) => {
      startLoading();
      try {
        const data = await apiWrapper(() =>
          MadrasaExamAssessmentRestControllerService.getStudentsMadrasaExamReadinessForTeacherUsingGet(
            {
              limit,
              offset,
              search: debouncedSearchText,
              armId: armId,
              classLevelId: classLevelId,
              subjectId: subjectId,
              termId: termId,
            },
          ),
        );

        setPageable(data);
        setList(data?.content || []);
        stopLoading();
      } catch (error) {
        stopLoading();
        handleError(error);
      }
    },
    [setPageable, startLoading, stopLoading],
  );

  useEffect(() => {
    if (classLevelId && subjectId && termId && armId) {
      fetchTeacherExamReady({
        limit: withoutPagination ? -1 : limit,
        offset,
        debouncedSearchText,
        classLevelId,
        subjectId,
        termId,
        armId,
      });
    }
  }, [
    armId,
    classLevelId,
    debouncedSearchText,
    fetchTeacherExamReady,
    limit,
    offset,
    subjectId,
    termId,
    withoutPagination,
  ]);

  return {
    loading,
    fetchTeacherExamReady,
    examReadyList: list,
    setSearchText,
    searchText,
    limit,
    offset,
    setOffset,
    setLimit,
    totalElements,
    setPageable,
    page,
    setPage,
    pageOptions,
  };
};

export default useGetPaginatedExamReady;
