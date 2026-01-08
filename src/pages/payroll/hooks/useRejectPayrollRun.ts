import { Notify } from '@flexisaf/flexibull2';
import {
  ApproveRejectPayrollRunRequest,
  PayrollRunControllerService,
  PayrollRunDto,
} from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useRejectPayrollRun = () => {
  const [loading, setLoading] = useState(false);

  const rejectPayrollRun = useCallback(
    async (
      id: string,
      request: ApproveRejectPayrollRunRequest,
      callback?: (data?: PayrollRunDto) => void,
    ) => {
      setLoading(true);
      try {
        const response: PayrollRunDto = await apiWrapper(() =>
          PayrollRunControllerService.rejectPayrollRunUsingPost({ id, request }),
        );
        callback?.(response);
        Notify('Payroll run rejected successfully.', { status: 'warning' });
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
    rejectPayrollRun,
  };
};

export default useRejectPayrollRun;
