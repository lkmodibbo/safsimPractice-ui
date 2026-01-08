import { Notify } from '@flexisaf/flexibull2';
import {
  SendOutstandingInvoiceNotificationRequest,
  StudentBillRestControllerService,
} from 'generated';
import { school_id } from 'utils/constants';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useSendOutstandingBill = () => {
  const { loading, startLoading, stopLoading } = useLoading();
  const tenantId = school_id;

  const sendOutstandingBill = async (
    sendOutstandingBillRequest: SendOutstandingInvoiceNotificationRequest,
    callback?: () => void,
  ) => {
    startLoading();
    try {
      await apiWrapper(() =>
        StudentBillRestControllerService.sendOutstandingInvoiceNotificationUsingPost({
          request: sendOutstandingBillRequest,
          xTenantId: tenantId,
        }),
      );
      stopLoading();
      Notify('Email notification has been sent successfully.', { status: 'success' });
      callback?.();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  return {
    sendOutstandingBill,
    loading,
  };
};

export default useSendOutstandingBill;
