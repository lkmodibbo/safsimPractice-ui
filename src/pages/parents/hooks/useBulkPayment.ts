import useIsTermlySetup from 'general-hooks/useIsTermlySetup';
import { CheckoutRestControllerService, SchoolFeesCheckoutResponse } from 'generated';
import { useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { MonthType } from 'utils/types';
import { handleError } from 'utils/utils';

interface IProps {
  studentIds?: string[];
  termId?: string;
  month?: MonthType;
  year?: number;
}

const useBulkPayment = ({ studentIds, termId, month, year }: IProps) => {
  const isTermly = useIsTermlySetup();
  const [loading, setLoading] = useState<boolean>(false);
  const [checkout, setCheckout] = useState<SchoolFeesCheckoutResponse[]>([]);
  const [fetch, setFetch] = useState<number>(0);
  const refetch = () => setFetch(fetch + 1);

  const getBulkPaymentInfo = async (studentIds, termId, month, year) => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        CheckoutRestControllerService.getInvoiceBreakDownUsingPost1({
          request: {
            student_ids: studentIds,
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
  };

  useEffect(() => {
    if (studentIds && studentIds?.length && (termId || (month && year))) {
      getBulkPaymentInfo(studentIds, termId, month, year);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentIds, termId, month, year, fetch]);

  return {
    bulkCheckout: checkout,
    loading,
    refetch,
  };
};

export default useBulkPayment;
