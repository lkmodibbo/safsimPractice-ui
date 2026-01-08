import { ParentSignupRestControllerService, ParentSignupStatistics } from 'generated';
import { useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useParentRequestStats = () => {
  const { loading, startLoading, stopLoading } = useLoading();
  const [statistics, setStats] = useState<ParentSignupStatistics | undefined>(undefined);

  const getStats = async () => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        ParentSignupRestControllerService.getParentSignupStatisticsUsingGet(),
      );
      setStats(data);
      stopLoading();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  useEffect(() => {
    getStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    loadingStats: loading,
    statistics,
  };
};

export default useParentRequestStats;
