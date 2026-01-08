import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import { RevenueStatisticsRestControllerService, RevenueSummaryDto } from 'generated';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { MonthType } from 'utils/types';
import { handleError } from 'utils/utils';

interface Props {
  termId?: string;
  month?: MonthType;
  year?: number;
}

type MonthMapProp =
  | 'January'
  | 'February'
  | 'March'
  | 'April'
  | 'May'
  | 'June'
  | 'July'
  | 'August'
  | 'September'
  | 'October'
  | 'November'
  | 'December';

const useRevenueSummaryGet = ({ termId, month, year }: Props) => {
  const isTermly = useIsTermlySetup();
  const [dataLoading, setDataLoading] = useState<boolean>(false);
  const [revenueSummary, setRevenueSummary] = useState<RevenueSummaryDto>({});

  const { monthly_payment_distribution, level_payment_distribution } = revenueSummary;
  const mDistribution = monthly_payment_distribution || [];
  const lDistribution = level_payment_distribution || [];

  const sorted_monthly_payment_distribution = useMemo(() => {
    const monthMap: Record<MonthMapProp, number> = {
      January: 1,
      February: 2,
      March: 3,
      April: 4,
      May: 5,
      June: 6,
      July: 7,
      August: 8,
      September: 9,
      October: 10,
      November: 11,
      December: 12,
    };
    return monthly_payment_distribution && monthly_payment_distribution?.length > 0
      ? monthly_payment_distribution?.sort((a, b) => {
          return monthMap[a.month!] - monthMap[b.month!];
        })
      : [];
  }, [monthly_payment_distribution]);

  const xData = useMemo(() => {
    return sorted_monthly_payment_distribution.length > 0
      ? sorted_monthly_payment_distribution?.map((item) => {
          return item.month;
        })
      : [];
  }, [sorted_monthly_payment_distribution]);

  const yData = useMemo(() => {
    return sorted_monthly_payment_distribution.length > 0
      ? sorted_monthly_payment_distribution?.map((item) => {
          return { uv: item.no_of_payments };
        })
      : [];
  }, [sorted_monthly_payment_distribution]);

  const xData1 = useMemo(() => {
    return level_payment_distribution && level_payment_distribution?.length > 0
      ? level_payment_distribution?.map((item) => {
          return item?.class_level?.short_name;
        })
      : [];
  }, [level_payment_distribution]);

  const yData1 = useMemo(() => {
    return level_payment_distribution && level_payment_distribution?.length > 0
      ? level_payment_distribution?.map((item) => {
          return { paid: item.paid, outstanding: item.outstanding };
        })
      : [];
  }, [level_payment_distribution]);

  const fetchRevenueSummary = useCallback(
    async ({ termId, month, year }: Props) => {
      setDataLoading(true);
      try {
        const data = await apiWrapper(() =>
          RevenueStatisticsRestControllerService.getRevenueSummaryUsingGet({
            termId: isTermly ? termId : undefined,
            month: !isTermly ? month : undefined,
            year: !isTermly ? year : undefined,
          }),
        );
        setRevenueSummary(data);
        setDataLoading(false);
      } catch (error) {
        setDataLoading(false);
        handleError(error);
      }
    },
    [isTermly],
  );

  useEffect(() => {
    if ((isTermly && termId) || (!isTermly && month && year)) {
      fetchRevenueSummary({ termId, month, year });
    }
  }, [fetchRevenueSummary, termId, month, year, isTermly]);

  return {
    revenueSummary,
    dataLoading,
    fetchRevenueSummary,
    xData,
    yData,
    xData1,
    yData1,
    monthly_payment_distribution,
    level_payment_distribution,
    mDistribution,
    lDistribution,
  };
};

export default useRevenueSummaryGet;
