import { Notify } from '@flexisaf/flexibull2';
import { IssueOutItemRequest, StockTransactionControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useIssueOutItem = () => {
  const [loading, setLoading] = useState(false);

  const issueOutItem = useCallback(async (request: IssueOutItemRequest, callback?: () => void) => {
    setLoading(true);
    try {
      await apiWrapper(() => StockTransactionControllerService.issueOutItemUsingPost({ request }));
      callback?.();
      Notify('Item issued out successfully.', { status: 'success' });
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
    issueOutItem,
  };
};

export default useIssueOutItem;
