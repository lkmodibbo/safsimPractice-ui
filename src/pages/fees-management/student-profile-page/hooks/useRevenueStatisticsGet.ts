import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import { RevenueStatisticsDto, RevenueStatisticsRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { MonthType } from 'utils/types';
import { handleError } from 'utils/utils';

interface IProps {
  termId: string;
  armId: string;
  classLevelId: string;
  sessionId: string;
  month?: MonthType;
  year?: number;
}

const useRevenueStatisticsGet = ({
  termId,
  armId,
  classLevelId,
  sessionId,
  month,
  year,
}: IProps) => {
  const isTermly = useIsTermlySetup();
  const [dataLoading, setDataLoading] = useState<boolean>(false);
  const [revenueStatistics, setRevenueStatistics] = useState<RevenueStatisticsDto>({});

  const fetchRevenueStatistics = useCallback(
    async ({ termId, armId, classLevelId, sessionId, month, year }) => {
      setDataLoading(true);
      try {
        const data = await apiWrapper(() =>
          RevenueStatisticsRestControllerService.getRevenueStatisticsUsingGet({
            armId,
            classLevelId,
            sessionId,
            termId,
            month: !isTermly ? month : undefined,
            year: !isTermly ? year : undefined,
          }),
        );
        setRevenueStatistics(data);
        setDataLoading(false);
      } catch (error) {
        setDataLoading(false);
        handleError(error);
      }
    },
    [isTermly],
  );

  useEffect(() => {
    if (termId || month || year)
      fetchRevenueStatistics({ sessionId, termId, armId, classLevelId, month, year });
  }, [sessionId, termId, armId, classLevelId, month, year, fetchRevenueStatistics]);

  return {
    revenueStatistics,
    dataLoading,
    fetchRevenueStatistics,
  };
};

export default useRevenueStatisticsGet;
