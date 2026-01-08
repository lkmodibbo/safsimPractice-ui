import { Notify } from '@flexisaf/flexibull2';
import { AuthenticationRestControllerService } from 'generated';
import { school_id } from 'utils/constants';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

interface IProps {
  callback?: () => void;
  token: string;
  user_id?: string;
  email?: string;
}

const useVerifyOtp = () => {
  const { loading, startLoading, stopLoading } = useLoading();

  const verifyOtp = async ({ token, user_id, email, callback }: IProps) => {
    startLoading();
    try {
      await AuthenticationRestControllerService.confirmUserUsingPost({
        confirmUserRequest: { token, user_id, email },
        xTenantId: school_id,
      });
      stopLoading();
      Notify('Account verified successfully.');
      callback?.();
    } catch (error) {
      stopLoading();
      const err = handleError(error);
      if (err?.statusCode === 401) {
        Notify('Invalid code', { status: 'error' });
      }
    }
  };

  return {
    verifyOtp,
    loading,
  };
};

export default useVerifyOtp;
