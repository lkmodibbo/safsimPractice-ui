import { PayrollGroupControllerService, PayrollGroupProjection } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const usePayrollGroupProjectionsGet = () => {
  const [loading, setLoading] = useState(false);
  const [payrollGroups, setPayrollGroups] = useState<PayrollGroupProjection[] | null>([]);
  const [fetch, setFetch] = useState<number>(0);

  const refetch = useCallback(() => setFetch((prev) => prev + 1), []);

  const fetchPayrollGroups = useCallback(async () => {
    setLoading(true);
    try {
      const response: PayrollGroupProjection[] = await apiWrapper(() =>
        PayrollGroupControllerService.getAllPayrollGroupProjectionsUsingGet(),
      );
      setPayrollGroups([...response]);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPayrollGroups();
  }, [fetchPayrollGroups, fetch]);

  return {
    loading,
    fetchPayrollGroups,
    payrollGroups,
    refetch,
  };
};

export default usePayrollGroupProjectionsGet;
