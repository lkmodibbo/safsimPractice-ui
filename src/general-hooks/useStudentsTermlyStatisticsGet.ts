import { StudentDashboardStats, StudentRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useStudentsTermlyStatisticsGet = ({ termId }) => {
  const { startLoading, stopLoading, loading } = useLoading();
  const [studentsTermlyStats, setStudentStats] = useState<StudentDashboardStats | undefined>(
    undefined,
  );

  const fetchStudentsTermlyStats = useCallback(async () => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        StudentRestControllerService.getStudentsStatisticsTermUsingGet({ termId }),
      );
      stopLoading();
      setStudentStats(data);
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  }, [termId, startLoading, stopLoading]);

  useEffect(() => {
    if (termId) {
      fetchStudentsTermlyStats();
    }
  }, [fetchStudentsTermlyStats, termId]);

  return {
    studentsTermlyStats,
    loadingStats: loading,
  };
};

export default useStudentsTermlyStatisticsGet;
