import { PayrollRunControllerService, PayrollRunDto } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const usePayrollRunGet = (id: string) => {
  const [loading, setLoading] = useState(false);
  const [payrollRun, setPayrollRun] = useState<PayrollRunDto | null>(null);
  const [fetch, setFetch] = useState<number>(0);

  const refetch = useCallback(() => setFetch((prev) => prev + 1), []);

  const fetchPayrollRun = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const response: PayrollRunDto = await apiWrapper(() =>
        PayrollRunControllerService.getPayrollRunUsingGet({ id }),
      );
      setPayrollRun(response);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchPayrollRun();
  }, [fetchPayrollRun, fetch]);

  return {
    loading,
    payrollRun,
    fetchPayrollRun,
    refetch,
  };
};

export default usePayrollRunGet;
