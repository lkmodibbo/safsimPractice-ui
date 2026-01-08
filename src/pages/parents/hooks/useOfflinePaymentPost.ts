import { Notify } from '@flexisaf/flexibull2';
import httpClient from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useOfflinePaymentPost = () => {
  const { loading, startLoading, stopLoading } = useLoading();

  const postPayment = async (formdata, callback) => {
    startLoading();
    try {
      await httpClient.post('/parent-offline-payment', formdata, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      stopLoading();
      Notify('Payment submitted successfully.');
      callback?.();
    } catch (error) {
      handleError(error);
      stopLoading();
    }
  };

  return {
    posting: loading,
    postPayment,
  };
};

export default useOfflinePaymentPost;
