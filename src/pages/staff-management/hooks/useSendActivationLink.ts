import { Notify } from '@flexisaf/flexibull2';
import {
  AdminRestControllerService,
  ParentRestControllerService,
  SignupRestControllerService,
} from 'generated';
import { useState } from 'react';
import { school_id } from 'utils/constants';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useSendActivationLink = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const sendActivationLink = async (user_id, email, callback: any = undefined) => {
    setLoading(true);
    try {
      await apiWrapper(() =>
        SignupRestControllerService.resendVerificationLinkUsingPost({
          xTenantId: school_id,
          resendVerificationLinkRequest: { username: email, verification_type: 'LINK' },
        }),
      );
      Notify(`Activation link sent to ${email}.`, { position: 'top-right' });
      callback?.();
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  };
  const sendBulkActivationLink = async (userType: string) => {
    setLoading(true);
    try {
      await apiWrapper(() =>
        AdminRestControllerService.sendVerificationLinkBulkUsingPost({
          userType,
        }),
      );
      Notify(`Activation link sent.`, { position: 'top-right' });
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  };

  const sendBulkParentActivationLink = async () => {
    setLoading(true);
    try {
      await apiWrapper(() =>
        ParentRestControllerService.bulkActivateParentsUsingPost({
          xTenantId: school_id,
        }),
      );
      Notify(`Activation link sent.`, { position: 'top-right' });
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  };
  return {
    sendBulkActivationLink,
    sendActivationLink,
    sendingLink: loading,
    sendBulkParentActivationLink,
  };
};

export default useSendActivationLink;
