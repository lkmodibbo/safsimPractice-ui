import { Notify } from '@flexisaf/flexibull2';
import { ProrateCalculatorControllerService, StaffPayrollRecordDto } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export interface ApplyProrateParams {
  reason: 'DEPARTURE' | 'NEW_HIRE';
  staffRecordId: string;
  startDate: string;
}

const useApplyProrateToStaffRecord = () => {
  const [loading, setLoading] = useState(false);

  const applyProrateToStaffRecord = useCallback(
    async (params: ApplyProrateParams, callback?: (data?: StaffPayrollRecordDto) => void) => {
      setLoading(true);
      try {
        const response: StaffPayrollRecordDto = await apiWrapper(() =>
          ProrateCalculatorControllerService.applyProrateToStaffRecordUsingPost(params),
        );
        callback?.(response);
        Notify('Prorate applied successfully.', { status: 'success' });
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
    applyProrateToStaffRecord,
  };
};

export default useApplyProrateToStaffRecord;
