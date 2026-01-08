import { useCallback, useEffect, useState } from 'react';
import httpClient from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  query: string;
  method?: string;
  limit?: number;
}

const usePagination = ({ query, method = 'get', limit = 10 }: IProps) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [last, setLast] = useState<boolean>(false);
  const [result, setResult] = useState<any>([]);
  const [offset, setOffset] = useState<number>(0);
  const [lastFetched, setLastfetched] = useState<number | undefined>(undefined);

  const makeRequest = useCallback(
    async (limit: number, offset: number) => {
      setLoading(true);
      try {
        const { data } = await httpClient[method](`${query}`, {
          params: {
            offset,
            limit,
          },
        });
        setLoading(false);
        setLast(data.last);
        if (offset > (lastFetched || 0) || offset === 0) {
          setResult((prev) => [...prev, ...data.content]);
          setLastfetched(offset);
        }
      } catch (error) {
        setLoading(false);
        handleError(error);
      }
    },
    [method, query, lastFetched],
  );

  useEffect(() => {
    makeRequest(limit, offset);
  }, [limit, offset, makeRequest]);

  return {
    loading,
    result,
    limit,
    offset,
    setOffset,
    last,
  };
};

export default usePagination;
