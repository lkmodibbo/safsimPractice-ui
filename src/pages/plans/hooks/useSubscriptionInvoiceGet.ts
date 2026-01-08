import { SubscriptionInvoiceResponse, SubscriptionPaymentRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useInvoiceDataGet = ({ sessionId }) => {
  const [loading, setLoading] = useState(false);
  const [invoiceData, setInvoiceData] = useState<SubscriptionInvoiceResponse | null>(null);

  const fetchInvoiceData = useCallback(async ({ sessionId }) => {
    setLoading(true);
    try {
      const response: SubscriptionInvoiceResponse = await apiWrapper(() =>
        SubscriptionPaymentRestControllerService.getInvoiceDataUsingGet({ sessionId }),
      );
      setInvoiceData(response);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (sessionId) {
      fetchInvoiceData({ sessionId });
    }
  }, [fetchInvoiceData, sessionId]);

  return {
    loading,
    fetchInvoiceData,
    invoiceData,
  };
};

export default useInvoiceDataGet;
