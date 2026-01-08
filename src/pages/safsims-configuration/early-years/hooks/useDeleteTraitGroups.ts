import { Notify } from '@flexisaf/flexibull2';
import { TraitRestControllerService } from 'generated';
import { useDispatch } from 'react-redux';
import { fetchAllTraitGroupStart } from 'redux/early-years/actions';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useDeleteTraitGroup = (callback: () => void) => {
  const { loading, startLoading, stopLoading } = useLoading();
  const dispatch = useDispatch();

  const deleteTraitsGroup = async (traitGroupId: string) => {
    startLoading();
    try {
      const resp = await apiWrapper(() =>
        TraitRestControllerService.deleteTraitsGroupAndDefinitionsUsingDelete({ traitGroupId }),
      );
      Notify('Trait Group deleted successfully', { status: 'success' });
      dispatch(fetchAllTraitGroupStart());
      callback?.();
      stopLoading();
    } catch (err) {
      stopLoading();
      handleError(err);
    }
  };

  return {
    deleteBtnLoader: loading,
    deleteTraitsGroup,
  };
};

export default useDeleteTraitGroup;
