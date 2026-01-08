import { Notify } from '@flexisaf/flexibull2';
import { StudentInvoiceSummaryRestControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface INotificationParams {
  request: {
    class_level_ids: string[];
    term_id: string;
  };
  xTenantId: string;
}

const useInvoiceNotification = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const sendInvoiceNotification = useCallback(
    async ({ request, xTenantId }: INotificationParams) => {
      setLoading(true);
      try {
        await apiWrapper(() =>
          StudentInvoiceSummaryRestControllerService.sendInvoiceNotificationUsingPost({
            request,
            xTenantId,
          }),
        );
        setLoading(false);
        Notify('Invoice notification email sent successfully.', { status: 'success' });
      } catch (error) {
        setLoading(false);
        handleError(error);
      }
    },
    [],
  );

  return {
    isSendingNotification: loading,
    sendInvoiceNotification,
  };
};

export default useInvoiceNotification;
