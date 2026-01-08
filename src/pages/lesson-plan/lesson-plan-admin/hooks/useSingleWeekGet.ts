import { WeekDto, WeekRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useSingleWeekGet = ({ weekId }) => {
  const [dataLoading, setDataLoading] = useState<boolean>(false);
  const [week, setWeek] = useState<WeekDto>();

  const getWeek = useCallback(async (weekId: string) => {
    setDataLoading(true);
    try {
      const data = await apiWrapper(() =>
        WeekRestControllerService.getWeekUsingGet({
          weekId,
        }),
      );
      setWeek(data);
      setDataLoading(false);
    } catch (error) {
      setDataLoading(false);
      handleError(error);
    }
  }, []);

  useEffect(() => {
    if (weekId) {
      getWeek(weekId);
    }
  }, [getWeek, weekId]);

  return {
    getWeek,
    week,
    dataLoading,
  };
};

export default useSingleWeekGet;
