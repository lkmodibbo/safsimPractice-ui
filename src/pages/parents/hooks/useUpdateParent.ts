import { Notify } from '@flexisaf/flexibull2';
import { ParentRequest, ParentRestControllerService } from 'generated';
import { useDispatch } from 'react-redux';
import { updateUserData } from 'redux/users/actions';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useUpdateParent = (modalCallback: () => void) => {
  const { loading, startLoading, stopLoading } = useLoading();
  const dispatch = useDispatch();

  const updateParent = async (request: ParentRequest) => {
    startLoading();

    try {
      const data = await apiWrapper(() =>
        ParentRestControllerService.updateParentUsingPut({ request }),
      );
      stopLoading();
      Notify('Profile updated succesfully.', { status: 'success' });
      modalCallback();
      dispatch(updateUserData(request));
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  return {
    updateLoader: loading,
    updateParent,
  };
};

export default useUpdateParent;
