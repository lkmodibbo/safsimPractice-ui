import { Notify } from '@flexisaf/flexibull2';
import useTagManager from 'general-hooks/useTagManager';
import { SchoolFeesPaymentsRestControllerService, SendPaymentLinkRequest } from 'generated';
import { useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  callback?: () => void;
}

const useSendPaymentLink = ({ callback }: IProps) => {
  const [loading, setLoading] = useState<boolean>(false);
  const { submitPushEvent } = useTagManager();

  const sendPaymentLink = async (sendPaymentLinkRequest: SendPaymentLinkRequest) => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        SchoolFeesPaymentsRestControllerService.sendPaymentLinkUsingPost({
          sendPaymentLinkRequest,
        }),
      );
      setLoading(false);
      submitPushEvent('adminPaymentLinkSend', 'ADMIN');
      callback?.();
      Notify('Payment link sent successfully.', { status: 'success' });
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  };

  return {
    sendPaymentLink,
    loading,
  };
};

export default useSendPaymentLink;
