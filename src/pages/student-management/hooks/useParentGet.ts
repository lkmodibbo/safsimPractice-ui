import { Page_ParentDto_, ParentRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useGetParents = () => {
  const [loading, setLoading] = useState(false);
  const [allParents, setAllParents] = useState<Page_ParentDto_ | null>(null);
  const [fetch, setFetch] = useState<number>(0);
  const refetch = () => setFetch((prev) => prev + 1);

  const getParents = useCallback(async () => {
    setLoading(true);
    try {
      const response: Page_ParentDto_ = await apiWrapper(() =>
        ParentRestControllerService.getAllParentUsingGet({ offset: 0, limit: -1 }),
      );
      setAllParents(response);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getParents();
  }, [getParents, fetch]);

  return {
    loading,
    getParents,
    allParents,
    refetch,
  };
};

export default useGetParents;
