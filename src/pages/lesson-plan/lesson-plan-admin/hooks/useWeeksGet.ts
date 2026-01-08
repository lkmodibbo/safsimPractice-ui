import { WeekDto, WeekRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useWeeksGet = ({ termId }) => {
  const [dataLoading, setDataLoading] = useState<boolean>(false);
  const [weeks, setWeeks] = useState<WeekDto[]>([]);
  const [fetch, setFetch] = useState(0);
  const refetch = () => setFetch((prev) => prev + 1);

  const getWeeks = useCallback(async () => {
    setDataLoading(true);
    try {
      const data = await apiWrapper(() =>
        WeekRestControllerService.getWeeksUsingGet({
          termId,
        }),
      );
      setWeeks(data);
      setDataLoading(false);
    } catch (error) {
      setDataLoading(false);
      setWeeks([]);
      handleError(error);
    }
  }, [termId]);

  useEffect(() => {
    getWeeks();
  }, [getWeeks, termId, fetch]);

  return {
    getWeeks,
    weeks,
    dataLoading,
    refetchWeeks: refetch,
  };
};

export const useWeeksGetByTermId = ({ termId }: { termId: string | undefined }) => {
  const [dataLoading, setDataLoading] = useState<boolean>(false);
  const [weeks, setWeeks] = useState<WeekDto[]>([]);
  const [fetch, setFetch] = useState(0);
  const refetch = () => setFetch((prev) => prev + 1);

  const getWeeks = useCallback(async (termId: string) => {
    setDataLoading(true);
    try {
      const data = await apiWrapper(() =>
        WeekRestControllerService.getWeeksUsingGet({
          termId,
        }),
      );
      setWeeks(data);
      setDataLoading(false);
    } catch (error) {
      setDataLoading(false);
      setWeeks([]);
      handleError(error);
    }
  }, []);

  useEffect(() => {
    if (termId) {
      getWeeks(termId);
    }
  }, [getWeeks, termId, fetch]);

  return {
    getWeeks,
    weeks,
    dataLoading,
    refetchWeeks: refetch,
  };
};

export default useWeeksGet;
