import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import { CheckoutRestControllerService, SchoolFeesCheckoutResponse } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { MonthType } from 'utils/types';
import { handleError } from 'utils/utils';

interface IProps {
  studentId?: string;
  sessionId?: string;
  termId?: string;
  month?: MonthType;
  year?: number;
}

const useCheckoutDetailsGet = ({ studentId, termId, month, year }: IProps) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [checkout, setCheckout] = useState<SchoolFeesCheckoutResponse>();
  const [fetch, setFetch] = useState<number>(0);
  const refetch = () => setFetch(fetch + 1);

  const isTermly = useIsTermlySetup();

  const getCheckoutDetails = useCallback(
    async (studentId, termId, month, year) => {
      setLoading(true);
      try {
        const data: SchoolFeesCheckoutResponse = await apiWrapper(() =>
          CheckoutRestControllerService.getInvoiceBreakDownUsingPost({
            request: {
              student_id: studentId,
              term_id: !isTermly ? undefined : termId,
              month: isTermly ? undefined : month,
              year: isTermly ? undefined : year,
            },
          }),
        );
        setCheckout(data);
        setLoading(false);
      } catch (error) {
        setLoading(false);
        handleError(error);
      }
    },
    [isTermly],
  );

  useEffect(() => {
    if (studentId && termId) {
      getCheckoutDetails(studentId, termId, month, year);
    }
  }, [studentId, termId, month, year, getCheckoutDetails, fetch]);

  return {
    checkout,
    loadingCheckout: loading,
    refetchCheckout: refetch,
  };
};

export default useCheckoutDetailsGet;
