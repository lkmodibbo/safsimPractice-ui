import { CheckoutRestControllerService } from 'generated';
import { BulkTermSchoolFeesCheckoutRequest } from 'generated/models/BulkTermSchoolFeesCheckoutRequest';
import { BulkTermSchoolFeesCheckoutResponse } from 'generated/models/BulkTermSchoolFeesCheckoutResponse';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  studentIds?: string[];
  termIds?: string[];
}

const useBulkTermPayment = ({ studentIds, termIds }: IProps) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [checkout, setCheckout] = useState<BulkTermSchoolFeesCheckoutResponse[]>([]);
  const [fetch, setFetch] = useState<number>(0);
  const refetch = () => setFetch(fetch + 1);

  const payload: BulkTermSchoolFeesCheckoutRequest[] = useMemo(
    () =>
      studentIds && termIds
        ? studentIds.map((student) => ({
            student_id: student,
            term_ids: termIds,
          }))
        : [],
    [studentIds, termIds],
  );

  const getBulkTermPaymentInfo = useCallback(async () => {
    if (!payload.length) return;

    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        CheckoutRestControllerService.getBulkTermInvoiceBreakdownUsingPost({
          requests: payload,
        }),
      );
      setCheckout(data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, [payload]);

  useEffect(() => {
    if (studentIds?.length && termIds?.length) {
      getBulkTermPaymentInfo();
    }
  }, [studentIds, termIds, fetch, getBulkTermPaymentInfo]);

  return {
    bulkTermPaymentInfo: checkout,
    loading,
    refetch,
    getBulkTermPaymentInfo,
  };
};

export default useBulkTermPayment;
