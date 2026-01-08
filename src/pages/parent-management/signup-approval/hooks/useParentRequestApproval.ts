import { Notify } from '@flexisaf/flexibull2';
import { ParentSignupRestControllerService, UpdateSignupRequestStatus } from 'generated';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';
import { school_id } from 'utils/constants';

interface IProps {
  id: string;
  status: UpdateSignupRequestStatus;
  callback?: () => void;
}

const useParentRequestApproval = () => {
  const { loading, startLoading, stopLoading } = useLoading();

  const handleApproval = async ({ id, status, callback }: IProps) => {
    startLoading();
    try {
      await apiWrapper(() =>
        ParentSignupRestControllerService.updateSignupRequestStatusUsingPut({
          id,
          status,
          xTenantId: school_id,
        }),
      );
      stopLoading();
      Notify('Your changes have been saved', { status: 'success' });
      callback?.();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  return {
    loading,
    handleApproval,
  };
};

export default useParentRequestApproval;
