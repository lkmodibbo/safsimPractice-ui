import { Notify } from '@flexisaf/flexibull2';
import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import {
  CreateExpenseItemRequest,
  ExpenseItemControllerService,
  ExpenseItemDto,
  UpdateExpenseItemRequest,
} from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { school_id } from 'utils/constants';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export const useExpenseItemsGet = () => {
  const [loading, setLoading] = useState(false);
  const [expenseItems, setExpenseItems] = useState<ExpenseItemDto[] | null>(null);
  const [fetch, setFetch] = useState<number>(0);
  const refetch = () => setFetch((prev) => prev + 1);

  const {
    limit,
    offset,
    setOffset,
    setLimit,
    totalElements,
    setPageable,
    page,
    pageOptions,
    searchText,
    debouncedSearchText,
    setSearchText,
  } = usePaginationWrapper();

  const fetchExpenseItems = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        ExpenseItemControllerService.getAllExpenseItemsUsingGet({
          xTenantId: school_id,
          offset,
          limit,
          search: debouncedSearchText,
        }),
      );
      setExpenseItems(data?.content || []);
      setPageable(data);
      setLoading(false);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearchText, limit, offset, setPageable]);

  useEffect(() => {
    fetchExpenseItems();
  }, [fetchExpenseItems, fetch]);

  return {
    loading,
    fetchExpenseItems,
    expenseItems,
    refetch,
    limit,
    offset,
    setOffset,
    setLimit,
    totalElements,
    setPageable,
    page,
    pageOptions,
    searchText,
    debouncedSearchText,
    setSearchText,
  };
};
export const useAllExpenseItemsGet = () => {
  const [loading, setLoading] = useState(false);
  const [expenseItems, setExpenseItems] = useState<ExpenseItemDto[] | null>(null);

  const fetchExpenseItems = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        ExpenseItemControllerService.getAllExpenseItemsUsingGet({
          xTenantId: school_id,
          offset: 0,
          limit: -1,
        }),
      );
      setExpenseItems(data?.content || []);
      setLoading(false);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExpenseItems();
  }, [fetchExpenseItems]);

  return {
    loading,
    fetchExpenseItems,
    expenseItems,
  };
};

export const useExpenseItemCreate = () => {
  const [loading, setLoading] = useState(false);

  const createExpenseItem = useCallback(
    async (request: CreateExpenseItemRequest, callback?: () => void) => {
      setLoading(true);
      try {
        await apiWrapper(() =>
          ExpenseItemControllerService.createExpenseItemUsingPost({
            request,
          }),
        );
        callback?.();
        Notify('Expense item created successfully.', { status: 'success' });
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
    createExpenseItem,
  };
};

export const useExpenseItemUpdate = () => {
  const [loading, setLoading] = useState(false);

  const editExpenseItem = useCallback(
    async (id: string, request: UpdateExpenseItemRequest, callback?: () => void) => {
      setLoading(true);
      try {
        await apiWrapper(() =>
          ExpenseItemControllerService.updateExpenseItemUsingPut({ id, request }),
        );
        callback?.();
        Notify('Expense item updated successfully.', { status: 'success' });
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
    editExpenseItem,
  };
};

export const useExpenseItemDelete = () => {
  const [loading, setLoading] = useState(false);

  const deleteExpenseItem = useCallback(async (id: string, callback?: () => void) => {
    setLoading(true);
    try {
      await apiWrapper(() => ExpenseItemControllerService.deleteExpenseItemUsingDelete({ id }));
      callback?.();
      Notify('Expense item deleted successfully.', { status: 'success' });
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
    deleteExpenseItem,
  };
};
