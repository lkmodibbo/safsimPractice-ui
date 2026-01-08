import { Notify } from '@flexisaf/flexibull2';
import { SubjectRestControllerService, UpdateSubjectRequest } from 'generated';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useSubjectUpdate = () => {
  const { loading, startLoading, stopLoading } = useLoading();

  const updateSubject = async (request: UpdateSubjectRequest, callback?: (data?: any) => void) => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        SubjectRestControllerService.updateSubjectUsingPut({
          request,
        }),
      );
      stopLoading();
      Notify('Subject updated', { status: 'success' });
      callback?.(data);
    } catch (error) {
      handleError(error);
      stopLoading();
    }
  };

  return {
    updateSubject,
    loading,
  };
};

export default useSubjectUpdate;
