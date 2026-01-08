import { Notify } from '@flexisaf/flexibull2';
import { useCallback, useState } from 'react';
import httpClient from 'utils/http-client';
import { handleError } from 'utils/utils';

const useExpenseCreate = () => {
  const [loading, setLoading] = useState(false);

  const createExpense = useCallback(async (payload: FormData, callback?: () => void) => {
    setLoading(true);
    try {
      await httpClient.post('/expenses', payload);
      callback?.();
      Notify('Expense created successfully.', { status: 'success' });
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
    createExpense,
  };
};

export default useExpenseCreate;
