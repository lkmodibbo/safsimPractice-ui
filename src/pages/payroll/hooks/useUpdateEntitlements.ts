import { Notify } from '@flexisaf/flexibull2';
import { PayrollRunControllerService, UpdateStaffPayrollRecordRequest } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

/**
 * Hook to update a staff payroll record
 */
const useUpdateStaffPayrollRecord = () => {
  const [loading, setLoading] = useState(false);

  const updateStaffPayrollRecord = useCallback(
    async (
      id: string,
      staffId: string,
      request: UpdateStaffPayrollRecordRequest,
      callback?: () => void,
    ) => {
      setLoading(true);
      try {
        await apiWrapper(() =>
          PayrollRunControllerService.updateStaffPayrollRecordUsingPut({
            id,
            staffId,
            request,
          }),
        );
        callback?.();
        Notify('Staff payroll record updated successfully.', { status: 'success' });
        return { success: true };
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
    updateStaffPayrollRecord,
  };
};

export default useUpdateStaffPayrollRecord;
