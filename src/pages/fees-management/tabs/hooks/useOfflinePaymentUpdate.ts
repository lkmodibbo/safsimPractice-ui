import { Notify } from '@flexisaf/flexibull2';
import { ParentOfflinePaymentRestControllerService } from 'generated';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

interface IProps {
  id: string;
  status: 'APPROVED' | 'DECLINED' | 'PENDING';
  callback?: () => void;
}

const useOfflinePaymentUpdate = () => {
  const { loading, startLoading, stopLoading } = useLoading();

  const handleApproval = async ({ id, status, callback }: IProps) => {
    startLoading();
    try {
      await apiWrapper(() =>
        // @ts-ignore
        ParentOfflinePaymentRestControllerService.updateParentOfflinePaymentStatusUsingPut({
          id,
          request: {
            status,
          },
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

export default useOfflinePaymentUpdate;
