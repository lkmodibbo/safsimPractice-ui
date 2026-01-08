import { Notify } from '@flexisaf/flexibull2';
import { CreatePayrollRunRequest, PayrollRunControllerService, PayrollRunDto } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useCreatePayrollRun = () => {
  const [loading, setLoading] = useState(false);

  const createPayrollRun = useCallback(
    async (request: CreatePayrollRunRequest, callback?: (data?: PayrollRunDto) => void) => {
      setLoading(true);
      try {
        const response: PayrollRunDto = await apiWrapper(() =>
          PayrollRunControllerService.createPayrollRunUsingPost({ request }),
        );
        callback?.(response);
        Notify('Payroll run created successfully.', { status: 'success' });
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
    createPayrollRun,
  };
};

export default useCreatePayrollRun;
