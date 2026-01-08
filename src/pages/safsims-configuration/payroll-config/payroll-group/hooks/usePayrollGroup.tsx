import {
  CreatePayrollGroupRequest,
  PayrollGroupControllerService,
  UpdatePayrollGroupRequest,
} from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

import { Notify } from '@flexisaf/flexibull2';

const usePayrollGroup = () => {
  const [loadingSave, setLoadingSave] = useState(false);
  const [loadingFetch, setLoadingFetch] = useState(false);

  const fetchPayrollGroup = useCallback(
    async (payload: { limit?: number; offset?: number; search?: string }) => {
      setLoadingFetch(true);
      try {
        const response = await apiWrapper(() =>
          PayrollGroupControllerService.getAllPayrollGroupsUsingGet(payload),
        );
        Notify('Payroll Group is successfully created.');
        return { success: true, response };
      } catch (err) {
        handleError(err);
        return { success: false };
      } finally {
        setLoadingFetch(false);
      }
    },
    [],
  );

  const postPayrollGroup = useCallback(async (payload: CreatePayrollGroupRequest) => {
    setLoadingSave(true);
    try {
      const response = await apiWrapper(() =>
        PayrollGroupControllerService.createPayrollGroupUsingPost({ request: payload }),
      );
      Notify('PayrollGroup is successfully created.');
      return { success: true, response };
    } catch (err) {
      handleError(err);
      return { success: false };
    } finally {
      setLoadingSave(false);
    }
  }, []);

  const putPayrollGroup = useCallback(
    async (payload: { id: string; request: UpdatePayrollGroupRequest }) => {
      setLoadingSave(true);
      try {
        const response = await apiWrapper(() =>
          PayrollGroupControllerService.updatePayrollGroupUsingPut(payload),
        );
        Notify('Payroll Group is successfully updated.');
        return { success: true, response };
      } catch (err) {
        handleError(err);
        return { success: false };
      } finally {
        setLoadingSave(false);
      }
    },
    [],
  );

  const deletePayrollGroup = useCallback(async (payload: { id: string }) => {
    setLoadingSave(true);
    try {
      const response = await apiWrapper(() =>
        PayrollGroupControllerService.deletePayrollGroupUsingDelete(payload),
      );
      Notify('Payroll Group is successfully deleted.');
      return { success: true, response };
    } catch (err) {
      handleError(err);
      return { success: false };
    } finally {
      setLoadingSave(false);
    }
  }, []);

  return {
    loadingSave,
    postPayrollGroup,
    putPayrollGroup,
    deletePayrollGroup,
    loadingFetch,
    fetchPayrollGroup,
  };
};

export default usePayrollGroup;
