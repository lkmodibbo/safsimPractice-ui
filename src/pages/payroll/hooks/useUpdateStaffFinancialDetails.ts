import { Notify } from '@flexisaf/flexibull2';
import { PayrollRunControllerService, UpdateStaffFinancialDetailRequest } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

/**
 * Hook to update a staff's financial details
 */
const useUpdateStaffFinancialDetail = () => {
  const [loading, setLoading] = useState(false);

  const updateStaffFinancialDetail = useCallback(
    async (staffId: string, request: UpdateStaffFinancialDetailRequest, callback?: () => void) => {
      setLoading(true);
      try {
        await apiWrapper(() =>
          PayrollRunControllerService.updateStaffFinancialDetailUsingPut({
            staffId,
            request,
          }),
        );
        callback?.();
        Notify('Staff financial details updated successfully.', { status: 'success' });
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
    updateStaffFinancialDetail,
  };
};

export default useUpdateStaffFinancialDetail;
