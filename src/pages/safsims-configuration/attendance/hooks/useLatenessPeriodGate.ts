import { LatenessPeriodControllerService, LatenessPeriod } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useLatenessPeriodDataGet = () => {
  const [loading, setLoading] = useState(false);
  const [latenessData, setLatenessData] = useState<LatenessPeriod[] | null>(null);
  const [fetch, setFetch] = useState<number>(0);
  const refetch = () => setFetch((prev) => prev + 1);

  const fetchLatenessPeriods = useCallback(async () => {
    setLoading(true);
    try {
      const response: LatenessPeriod[] = await apiWrapper(() =>
        LatenessPeriodControllerService.findAllUsingGet1(),
      );
      setLatenessData([...response]);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLatenessPeriods();
  }, [fetchLatenessPeriods, fetch]);

  return {
    loading,
    fetchLatenessPeriods,
    latenessData,
    refetch,
  };
};

export default useLatenessPeriodDataGet;
