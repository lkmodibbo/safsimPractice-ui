import { Notify } from '@flexisaf/flexibull2';
import { CreateExpenseCategorySubheadRequest, ExpenseCategoryControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export const useExpenseSubheadCreate = () => {
  const [loading, setLoading] = useState(false);

  const addExpenseSubhead = useCallback(
    async (id: string, request: CreateExpenseCategorySubheadRequest, callback?: () => void) => {
      setLoading(true);
      try {
        await apiWrapper(() =>
          ExpenseCategoryControllerService.addExpenseCategorySubheadUsingPost({ id, request }),
        );
        callback?.();
        Notify('Expense subhead added successfully.', { status: 'success' });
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
    addExpenseSubhead,
  };
};

export const useExpenseSubheadUpdate = () => {
  const [loading, setLoading] = useState(false);

  const editExpenseSubhead = useCallback(
    async (
      request: CreateExpenseCategorySubheadRequest,
      subheadId: string,
      callback?: () => void,
    ) => {
      setLoading(true);
      try {
        await apiWrapper(() =>
          ExpenseCategoryControllerService.editExpenseCategorySubheadUsingPut({
            request,
            subheadId,
          }),
        );
        callback?.();
        Notify('Expense subhead updated successfully.', { status: 'success' });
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
    editExpenseSubhead,
  };
};

export const useExpenseSubheadDelete = () => {
  const [loading, setLoading] = useState(false);

  const deleteExpenseSubhead = useCallback(async (id: string, callback?: () => void) => {
    setLoading(true);
    try {
      await apiWrapper(() =>
        ExpenseCategoryControllerService.deleteExpenseCategorySubheadUsingDelete({ id }),
      );
      callback?.();
      Notify('Expense subhead deleted successfully.', { status: 'success' });
      return { success: true };
    } catch (error) {
      handleError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    deleteExpenseSubhead,
  };
};
