import { Notify } from '@flexisaf/flexibull2';
import { TermResultApprovalRestControllerService } from 'generated';
import { useDispatch } from 'react-redux';
import { handleFeedBackAction } from 'redux/parent/actions';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useGlobalResultApproval = (callback: () => void) => {
  const { startLoading, stopLoading, loading } = useLoading();
  const dispatch = useDispatch();

  const approveAllResults = async (termId: string) => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        TermResultApprovalRestControllerService.approveAllResultsUsingPut({
          termId,
        }),
      );
      stopLoading();
      Notify('Results approved.', { status: 'success' });
      dispatch(handleFeedBackAction(true));
      callback();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };
  return {
    loading,
    approveAllResults,
  };
};

export default useGlobalResultApproval;
