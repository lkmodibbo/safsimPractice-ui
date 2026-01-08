import { Notify } from '@flexisaf/flexibull2';
import { ParentSignupRequest, ParentSignupRestControllerService } from 'generated';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useParentSignup = () => {
  const { startLoading, loading, stopLoading } = useLoading();

  const startSignUp = async (request: ParentSignupRequest, callback = () => {}) => {
    startLoading();
    try {
      await ParentSignupRestControllerService.createParentUsingPost1({
        request,
      });
      stopLoading();
      Notify(
        'Your request has been submitted successfully and will be reviewed by a school admin shortly.',
        { status: 'success' },
      );
      callback?.();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  return {
    loading,
    startSignUp,
  };
};

export default useParentSignup;
