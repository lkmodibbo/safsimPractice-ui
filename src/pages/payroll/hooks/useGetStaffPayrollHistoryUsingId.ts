import { PayrollRunControllerService, StaffPayrollRecordDto } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

/**
 * Hook: useGetStaffPayrollRecord
 * Fetches a single staff payroll record for a specific payroll run and staff ID.
 */
const useGetStaffPayrollRecord = (payrollRunId: string, staffId: string) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [record, setRecord] = useState<StaffPayrollRecordDto | null>(null);
  const [fetch, setFetch] = useState<number>(0);

  /** Refetch trigger */
  const refetch = useCallback(() => setFetch((prev) => prev + 1), []);

  /** Fetch function */
  const fetchStaffRecord = useCallback(async () => {
    if (!payrollRunId || !staffId) return;

    setLoading(true);
    try {
      const data: StaffPayrollRecordDto = await apiWrapper(() =>
        PayrollRunControllerService.getStaffRecordUsingGet({
          id: payrollRunId,
          staffId,
        }),
      );
      setRecord(data);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, [payrollRunId, staffId]);

  useEffect(() => {
    fetchStaffRecord();
  }, [fetchStaffRecord, fetch]);

  return {
    loadingRecord: loading,
    fetchStaffRecord,
    refetch,
    record,
  };
};

export default useGetStaffPayrollRecord;
