import { SchoolFeesPaymentsRestControllerService, YearlySchoolFeesPayment } from 'generated';
import { InitiateBulkTermPaymentRequest } from 'generated/models/InitiateBulkTermPaymentRequest';
import { useCallback } from 'react';
import { school_id } from 'utils/constants';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useInitiateBulkTermPayments = () => {
  const { loading, startLoading, stopLoading } = useLoading();

  const initiateBulkTermPayment = async (
    payload: InitiateBulkTermPaymentRequest,
    callback?: (val: any) => void,
  ) => {
    startLoading();

    try {
      const response = await apiWrapper(() =>
        SchoolFeesPaymentsRestControllerService.initOnlineSessionPaymentUsingPost({
          request: payload,
        }),
      );
      stopLoading();

      if (payload?.payment_method === 'PAYSTACK' || payload?.payment_method === 'STRIPE') {
        callback?.({
          reference: response?.safsims_transaction_ref,
          subaccounts: response?.fees_payments?.map((item) => ({
            subaccount: item?.subaccount_ref,
            share: parseInt(item.amount),
          })),
          connectId: response?.connect_id,
          clientSecret: response?.client_secret,
        });
      } else {
        window.location.href = response?.link;
      }
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  const initiateBulkYearlyPayment = useCallback(
    async ({
      payload,
      callback,
    }: {
      payload: YearlySchoolFeesPayment;
      callback?: (data: any) => void;
    }) => {
      startLoading();
      try {
        const response = await apiWrapper(() =>
          SchoolFeesPaymentsRestControllerService.initYearlyOnlinePaymentUsingPost({
            request: payload,
            xTenantId: school_id,
          }),
        );
        callback?.({
          reference: response?.safsims_transaction_ref,
          subaccounts: response?.fees_payments?.map((item) => ({
            subaccount: item?.subaccount_ref,
            share: parseInt(item.amount),
          })),
          connectId: response?.connect_id,
          clientSecret: response?.client_secret,
        });

        stopLoading();
      } catch (error) {
        stopLoading();
      }
    },
    [startLoading, stopLoading],
  );

  return {
    loading,
    initiateBulkTermPayment,
    initiateBulkYearlyPayment,
  };
};

export default useInitiateBulkTermPayments;
