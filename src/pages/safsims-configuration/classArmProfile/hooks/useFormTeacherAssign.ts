import { Notify } from '@flexisaf/flexibull2';
import { AssignFormTeachersRequest, ClassInformationRestControllerService } from 'generated';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useFormTeacherAssign = () => {
  const { loading, startLoading, stopLoading } = useLoading();

  const assignTeacher = async (
    request: AssignFormTeachersRequest,
    callback?: (data?: any) => void,
  ) => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        ClassInformationRestControllerService.assignFormTeachersUsingPost({ request }),
      );
      stopLoading();
      Notify('Teacher(s) assigned successfully', { status: 'success' });
      callback?.(data);
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  return {
    loading,
    assignTeacher,
  };
};

export default useFormTeacherAssign;
