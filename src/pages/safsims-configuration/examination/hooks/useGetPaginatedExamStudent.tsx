import { useCallback, useEffect, useState } from 'react';

import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import {
  ExaminerMadrasaExamStatusResponse,
  MadrasaExamAssessmentRestControllerService,
} from 'generated';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useGetPaginatedExamStudent = ({
  examinerId,
  termId,
  classLevelId,
}: {
  examinerId?: string;
  termId: string;
  classLevelId?: string;
}) => {
  const { loading, startLoading, stopLoading } = useLoading();
  const [students, setStudents] = useState<ExaminerMadrasaExamStatusResponse[]>([]);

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

  const fetchStudents = useCallback(
    async ({
      limit,
      offset,
      debouncedSearchText,
      termId,
      classLevelId,
      examinerId,
    }: {
      limit?: number;
      offset?: number;
      termId: string;
      examinerId: string;
      classLevelId: string;
      debouncedSearchText?: string;
    }) => {
      startLoading();
      try {
        const data = await apiWrapper(() =>
          MadrasaExamAssessmentRestControllerService.getStudentsMadrasaExamReadinessForExaminerUsingGet(
            {
              limit,
              offset,
              termId,
              classLevelId,
              examinerId,
              search: debouncedSearchText,
            },
          ),
        );

        setPageable(data);
        setStudents(data?.content || []);
        stopLoading();
      } catch (error) {
        stopLoading();
        handleError(error);
      }
    },
    [setPageable, startLoading, stopLoading],
  );

  useEffect(() => {
    if (termId && classLevelId && examinerId) {
      fetchStudents({
        limit,
        offset,
        debouncedSearchText,
        termId,
        classLevelId,
        examinerId,
      });
    }
  }, [examinerId, limit, offset, debouncedSearchText, fetchStudents, termId, classLevelId]);

  return {
    loading,
    students,
    fetchStudents,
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

export default useGetPaginatedExamStudent;
