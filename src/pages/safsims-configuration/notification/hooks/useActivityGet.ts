import { SchoolEventDto, SchoolEventRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  startDate?: string;
  endDate?: string;
}

const useActivityGet = ({ startDate, endDate }: IProps) => {
  const [dataLoading, setDataLoading] = useState<boolean>(false);
  const [activities, setActivities] = useState<SchoolEventDto[]>([]);

  const fetchActivities = useCallback(async ({ startDate, endDate }) => {
    setDataLoading(true);
    try {
      const data = await apiWrapper(() =>
        SchoolEventRestControllerService.getSchoolEventsUsingGet({
          startDate,
          endDate,
        }),
      );
      setActivities(data);
      setDataLoading(false);
    } catch (error) {
      setDataLoading(false);
      handleError(error);
    }
  }, []);

  useEffect(() => {
    if (startDate && endDate) {
      fetchActivities({ startDate, endDate });
    }
  }, [fetchActivities, startDate, endDate]);

  return {
    activities,
    dataLoading,
    fetchActivities,
  };
};

export default useActivityGet;
