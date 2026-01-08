import {
  ShareResultLinkRequest,
  MessageRestControllerService,
  StudentResultRestControllerService,
} from 'generated';

import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';
import { school_id } from 'utils/constants';
import { Notify } from '@flexisaf/flexibull2';

export const useShareResultViaEmailPost = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const postResultViaEmail = useCallback(async (payload: ShareResultLinkRequest) => {
    setLoading(true);
    try {
      const response = await apiWrapper(() =>
        StudentResultRestControllerService.shareResultLinkUsingPost({
          shareResultLinkRequest: payload,
        }),
      );
      Notify(`Result has been sent to the email(s)`, {
        status: 'success',
        position: 'top-right',
      });
      setLoading(false);
      return { success: true, response };
    } catch (error) {
      setLoading(false);
      handleError(error);
      return { success: false, error };
    }
  }, []);

  return {
    loadingShare: loading,
    postResultViaEmail,
  };
};
