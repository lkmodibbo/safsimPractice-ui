import { Notify } from '@flexisaf/flexibull2';
import { StudentResultRestControllerService } from 'generated';
import { useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  callback?: () => void;
}

const useSendReportLink = ({ callback }: IProps) => {
  const [loading, setLoading] = useState<boolean>(false);

  // const sendReportLink = async (sendResultLinkRequest: SendResultLinkRequest) => {  // #TODO :  Update payload  type to be SendResultLinkRequest instead of any
  const sendReportLink = async (sendResultLinkRequest: any) => {
    setLoading(true);
    try {
      await apiWrapper(() =>
        StudentResultRestControllerService.sendResultLinkUsingPost({
          sendResultLinkRequest,
        }),
      );
      setLoading(false);
      callback?.();
      Notify('Report link sent.', { status: 'success' });
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  };

  return {
    sendReportLink,
    loading,
  };
};

export default useSendReportLink;
