import { StaffProjection, StaffRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useStaffLatestGet = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [latestStaff, setLatestStaff] = useState<StaffProjection>();

  const fetchLatestStaff = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() => StaffRestControllerService.getLatestStaffUsingGet());
      setLatestStaff(data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, []);

  useEffect(() => {
    fetchLatestStaff();
  }, [fetchLatestStaff]);

  return {
    latestStaff,
    loading,
  };
};

export default useStaffLatestGet;
