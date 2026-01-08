import { Notify } from '@flexisaf/flexibull2';
import { DeleteSubjectRequest, SubjectRestControllerService } from 'generated';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useBulkSubjectDelete = (fetchSubjectsFunc: () => void, callBack: () => void) => {
  const { loading, startLoading, stopLoading } = useLoading();

  const bulkDeleteSubject = async (request: DeleteSubjectRequest) => {
    startLoading();

    try {
      const data = await apiWrapper(() =>
        SubjectRestControllerService.bulkDeleteSubjectUsingDelete({ request }),
      );
      stopLoading();
      Notify('Subjects deleted successfully', { status: 'success' });
      fetchSubjectsFunc();
      callBack();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };
  return {
    bulkDeleteSubject,
    deleteLoader: loading,
  };
};

export default useBulkSubjectDelete;
