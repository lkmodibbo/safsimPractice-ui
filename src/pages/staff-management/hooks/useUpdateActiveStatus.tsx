import { Notify } from '@flexisaf/flexibull2';
import { StaffDto, StaffRestControllerService } from 'generated';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useUpdateActiveStatus = () => {
  const { loading, startLoading, stopLoading } = useLoading();

  const updateActiveStatus = async (payload: StaffDto) => {
    startLoading();
    try {
      await apiWrapper(() =>
        StaffRestControllerService.updateStaffUsingPut({
          dto: payload,
        }),
      );
      Notify(
        `Staff ${payload.active_status === 'ACTIVE' ? 'Activated' : 'Deactivated'} successfully`,
        {
          position: 'top-right',
        },
      );
      stopLoading();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  return {
    updateActiveStatus,
    loading,
  };
};

export default useUpdateActiveStatus;
