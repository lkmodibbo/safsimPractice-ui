import { ParentLinkedStudentsResponse, ParentRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useGetParentsLinked = () => {
  const [loading, setLoading] = useState(false);
  const [allLinkedParents, setAllLinkedParents] = useState<ParentLinkedStudentsResponse[] | null>(
    null,
  );
  const [fetch, setFetch] = useState<number>(0);
  const refetch = () => setFetch((prev) => prev + 1);

  const getParents = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiWrapper(() =>
        ParentRestControllerService.getAllLinkedParentsLiteUsingGet(),
      );
      setAllLinkedParents(response);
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
    allLinkedParents,
    refetch,
  };
};

export default useGetParentsLinked;
