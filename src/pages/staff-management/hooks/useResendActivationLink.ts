import { Notify } from '@flexisaf/flexibull2';
import { AuthenticationRestControllerService, VerifyEmailLinkRequest } from 'generated';
import { useState } from 'react';
import { school_id } from 'utils/constants';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useResendActivationLink = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const resendActivationLink = async (email: string) => {
    setLoading(true);
    try {
      await apiWrapper(() =>
        AuthenticationRestControllerService.resendVerificationUsingPost({
          request: {
            username: email,
            verification_type: 'LINK',
          },
          xTenantId: school_id,
        }),
      );
      Notify(`Activation link sent to ${email}.`, { position: 'top-right' });
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  };

  const resendEmailVerificationLink = async (payload: VerifyEmailLinkRequest) => {
    setLoading(true);
    try {
      await apiWrapper(() =>
        AuthenticationRestControllerService.verifyEmailLinkUsingPost({
          request: payload,
          xTenantId: school_id,
        }),
      );
      Notify(`Activation link sent to ${payload?.email}.`, { position: 'top-right' });
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  };

  return {
    resendActivationLink,
    resendEmailVerificationLink,
    loadingResend: loading,
  };
};

export default useResendActivationLink;
