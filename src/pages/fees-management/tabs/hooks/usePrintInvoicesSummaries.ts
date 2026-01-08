import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import {
  StudentInvoiceSummaryAndItemsDto,
  StudentInvoiceSummaryRestControllerService,
} from 'generated';
import { useCallback, useEffect, useRef, useState } from 'react';

import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const usePrintInvoicesSummaries = ({
  termId,
  paymentType,
  classLevelId,
  armId,
  month,
  year,
  search,
  parentView,
}) => {
  const [printLoading, setPrintLoading] = useState<boolean>(false);
  const [printData, setPrintData] = useState<StudentInvoiceSummaryAndItemsDto[]>([]);
  const [yearlyData, setYearlyData] = useState<StudentInvoiceSummaryAndItemsDto[]>([]);
  const [fetch, setFetch] = useState<number>(0);

  const refetch = () => setFetch((prev) => prev + 1);
  const isTermly = useIsTermlySetup();

  const fetchPrintSummaries = useCallback(async () => {
    if (!paymentType) return;

    setPrintLoading(true);
    try {
      const data = await apiWrapper(() =>
        StudentInvoiceSummaryRestControllerService.getAllByTermUnpagedUsingGet({
          termId,
          armId,
          paymentType,
          classLevelId,
          search,
          month: isTermly ? undefined : month,
          year: isTermly ? undefined : year,
        }),
      );
      setPrintData(data);
    } catch (error) {
      setPrintData([]);
      handleError(error);
    } finally {
      setPrintLoading(false);
    }
  }, [termId, armId, paymentType, classLevelId, search, month, year, isTermly]);

  const prevFiltersRef = useRef({
    termId: null,
    classLevelId: null,
    armId: null,
    month: null,
    year: null,
  });
  useEffect(() => {
    if (!parentView) return;

    const filters = { termId, classLevelId, armId, month, year };

    const filtersChanged = Object.keys(filters).some(
      (key) => filters[key] !== prevFiltersRef.current[key],
    );

    if (filtersChanged) {
      fetchPrintSummaries();
      prevFiltersRef.current = filters;
    }
  }, [parentView, termId, classLevelId, armId, month, year, fetchPrintSummaries]);

  const fetchYearlyPrintSummaries = useCallback(
    async ({ paymentType, classLevelId, armId, year, search }) => {
      setPrintLoading(true);
      try {
        const data = await apiWrapper(() =>
          StudentInvoiceSummaryRestControllerService.getAllByTermYearlyUnpagedUsingGet({
            armId,
            classLevelId,
            paymentType,
            search,
            year: isTermly ? undefined : year,
          }),
        );
        setYearlyData(data);
        setPrintLoading(false);
      } catch (error) {
        setPrintLoading(false);
        setYearlyData([]);
        handleError(error);
      }
    },
    [isTermly],
  );

  return {
    printData,
    yearlyData,
    printLoading,
    fetchPrintSummaries,
    fetchYearlyPrintSummaries,
    refetchPrintSummaries: refetch,
  };
};

export default usePrintInvoicesSummaries;
