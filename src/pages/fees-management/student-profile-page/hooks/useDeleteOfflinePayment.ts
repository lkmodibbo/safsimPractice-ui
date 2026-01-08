import { Notify } from '@flexisaf/flexibull2';
import { SchoolFeesPaymentsRestControllerService } from 'generated';
import { useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  callback(): void;
}

const useDeleteOfflinePayment = (callback: () => void) => {
  const [loading, setLoading] = useState<boolean>(false);

  const deleteOfflinePayment = async (id: string) => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        SchoolFeesPaymentsRestControllerService.deleteOfflinePaymentUsingDelete({
          transactionId: id,
        }),
      );
      setLoading(false);
      if (typeof callback === 'function') {
        callback();
      }
      Notify('Offline payment deleted.', { status: 'success' });
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  };

  return {
    loading,
    deleteOfflinePayment,
  };
};

export default useDeleteOfflinePayment;
