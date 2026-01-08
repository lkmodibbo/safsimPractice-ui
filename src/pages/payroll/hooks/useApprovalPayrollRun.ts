import { Notify } from '@flexisaf/flexibull2';
import { PayrollRunControllerService, PayrollRunDto } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useApprovePayrollRun = () => {
  const [loading, setLoading] = useState(false);

  const approvePayrollRun = useCallback(
    async (id: string, callback?: (data?: PayrollRunDto) => void) => {
      setLoading(true);
      try {
        const response: PayrollRunDto = await apiWrapper(() =>
          PayrollRunControllerService.approvePayrollRunUsingPost({ id }),
        );
        callback?.(response);
        Notify('Payroll run approved successfully.', { status: 'success' });
        return { success: true, data: response };
      } catch (error) {
        handleError(error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return {
    loading,
    approvePayrollRun,
  };
};

export default useApprovePayrollRun;
