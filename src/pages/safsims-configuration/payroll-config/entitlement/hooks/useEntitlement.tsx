import {
  CreatePayrollItemRequest,
  PayrollItemControllerService,
  PayrollItemResponse,
  UpdatePayrollItemRequest,
} from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

import { Notify } from '@flexisaf/flexibull2';

const useEntitlement = () => {
  const [loadingSave, setLoadingSave] = useState(false);
  const [loadingFetch, setLoadingFetch] = useState(false);
  const [content, setContent] = useState<PayrollItemResponse[]>([]);

  const fetchAllPayrollItems = useCallback(async () => {
    setLoadingFetch(true);
    try {
      const response = await apiWrapper(() =>
        PayrollItemControllerService.getAllPayrollItemsUsingGet({ limit: 200 }),
      );
      setContent(response?.content ?? []);
      return { success: true, response };
    } catch (err) {
      setContent([]);
      handleError(err);
      return { success: false };
    } finally {
      setLoadingFetch(false);
    }
  }, []);

  const postPayrollItem = useCallback(async (payload: CreatePayrollItemRequest) => {
    setLoadingSave(true);
    try {
      const response = await apiWrapper(() =>
        PayrollItemControllerService.createPayrollItemUsingPost({ request: payload }),
      );
      Notify(`${payload?.type} is successfully created.`);
      return { success: true, response };
    } catch (err) {
      handleError(err);
      return { success: false };
    } finally {
      setLoadingSave(false);
    }
  }, []);

  const putPayrollItem = useCallback(
    async (payload: { id: string; request: UpdatePayrollItemRequest }) => {
      setLoadingSave(true);
      try {
        const response = await apiWrapper(() =>
          PayrollItemControllerService.updatePayrollItemUsingPut(payload),
        );
        Notify('Payroll item is successfully updated.');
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

  const deleteEntitlement = useCallback(async (id: string) => {
    setLoadingSave(true);
    try {
      const response = await apiWrapper(() =>
        PayrollItemControllerService.deletePayrollItemUsingDelete({ id }),
      );
      Notify('Payroll item is successfully deleted.');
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
    postPayrollItem,
    putPayrollItem,
    deleteEntitlement,
    loadingFetch,
    fetchAllPayrollItems,
    allPayrollItems: content,
  };
};

export default useEntitlement;
