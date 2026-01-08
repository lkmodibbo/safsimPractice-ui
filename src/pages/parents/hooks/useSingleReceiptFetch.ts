import { PaymentReceiptDto, SchoolFeesPaymentsRestControllerService } from 'generated';
import { useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  id?: string;
}

const useSingleReceiptFetch = ({ id }: IProps) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [receipt, setReceipt] = useState<PaymentReceiptDto | undefined>(undefined);

  const fetchReceipt = async (id: string) => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        SchoolFeesPaymentsRestControllerService.getPaymentReceiptUsingGet({ transactionId: id }),
      );
      setReceipt(data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  };

  useEffect(() => {
    if (id) {
      fetchReceipt(id);
    }
  }, [id]);

  return {
    receipt,
    loading,
    setReceipt,
  };
};

export default useSingleReceiptFetch;
