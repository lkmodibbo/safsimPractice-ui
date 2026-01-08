import { Notify } from '@flexisaf/flexibull2';
import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import {
  CreateExpenseCategoryRequest,
  ExpenseCategoryControllerService,
  ExpenseCategoryDto,
  UpdateExpenseCategoryRequest,
} from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { school_id } from 'utils/constants';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export const useExpenseCategoriesGet = () => {
  const [loading, setLoading] = useState(false);
  const [expenseCategories, setExpenseCategories] = useState<ExpenseCategoryDto[] | null>(null);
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

  const fetchExpenseCategories = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        ExpenseCategoryControllerService.getExpenseCategoriesUsingGet({
          xTenantId: school_id,
          offset,
          limit,
          search: debouncedSearchText,
        }),
      );
      setExpenseCategories(data?.content || []);
      setPageable(data);
      setLoading(false);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearchText, limit, offset, setPageable]);

  useEffect(() => {
    fetchExpenseCategories();
  }, [fetchExpenseCategories, fetch]);

  return {
    loading,
    fetchExpenseCategories,
    expenseCategories,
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

export const useAllExpenseCategoriesGet = () => {
  const [loading, setLoading] = useState(false);
  const [expenseCategories, setExpenseCategories] = useState<ExpenseCategoryDto[] | null>(null);

  const fetchExpenseCategories = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        ExpenseCategoryControllerService.getExpenseCategoriesUsingGet({
          xTenantId: school_id,
          offset: 0,
          limit: -1,
        }),
      );
      setExpenseCategories(data?.content || []);
      setLoading(false);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExpenseCategories();
  }, [fetchExpenseCategories]);

  return {
    loading,
    fetchExpenseCategories,
    expenseCategories,
  };
};

export const useExpenseCategoryCreate = () => {
  const [loading, setLoading] = useState(false);

  const createExpenseCategory = useCallback(
    async (request: CreateExpenseCategoryRequest, callback?: () => void) => {
      setLoading(true);
      try {
        await apiWrapper(() =>
          ExpenseCategoryControllerService.createExpenseCategoryUsingPost({
            request,
            xTenantId: school_id,
          }),
        );
        callback?.();
        Notify('Expense category created successfully.', { status: 'success' });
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
    createExpenseCategory,
  };
};

export const useExpenseCategoryUpdate = () => {
  const [loading, setLoading] = useState(false);

  const editExpenseCategory = useCallback(
    async (id: string, request: UpdateExpenseCategoryRequest, callback?: () => void) => {
      setLoading(true);
      try {
        await apiWrapper(() =>
          ExpenseCategoryControllerService.updateExpenseCategoryUsingPut({ id, request }),
        );
        callback?.();
        Notify('Expense category updated successfully.', { status: 'success' });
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
    editExpenseCategory,
  };
};

export const useExpenseCategoryDelete = () => {
  const [loading, setLoading] = useState(false);

  const deleteExpenseCategory = useCallback(async (id: string, callback?: () => void) => {
    setLoading(true);
    try {
      await apiWrapper(() =>
        ExpenseCategoryControllerService.deleteExpenseCategoryUsingDelete({ id }),
      );
      callback?.();
      Notify('Expense category deleted successfully.', { status: 'success' });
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
    deleteExpenseCategory,
  };
};
