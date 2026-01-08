import { Notify } from '@flexisaf/flexibull2';
import { AuthenticationRestControllerService } from 'generated';
import { school_id } from 'utils/constants';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useResendLink = () => {
  const { loading, startLoading, stopLoading } = useLoading();

  const resendLink = async (username) => {
    startLoading();
    try {
      await apiWrapper(() =>
        AuthenticationRestControllerService.resendVerificationUsingPost({
          request: { username, verification_type: 'PINCODE' },
          xTenantId: school_id,
        }),
      );
      stopLoading();
      Notify('OTP sent successfully.');
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  return {
    resendLink,
    loading,
  };
};

export default useResendLink;
