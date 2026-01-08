import { StaffDashboardStats, StaffRestControllerService } from 'generated';
import { useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useStaffsStatisticsGet = () => {
  const { startLoading, stopLoading, loading } = useLoading();
  const [staffsStats, setStaffStats] = useState<StaffDashboardStats | undefined>(undefined);

  const fetchStaffsStats = async () => {
    startLoading();
    try {
      const data = await apiWrapper(() => StaffRestControllerService.getStaffStatisticsUsingGet());
      stopLoading();
      setStaffStats(data);
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  useEffect(() => {
    fetchStaffsStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    staffsStats,
    loadingStats: loading,
  };
};

export default useStaffsStatisticsGet;
