import { Notify } from '@flexisaf/flexibull2';
import { AssignSubjectTeachersRequest, SubjectRestControllerService } from 'generated';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useSubjectTeacherAssign = () => {
  const { loading, startLoading, stopLoading } = useLoading();

  const assignSubjectTeachers = async (
    requests: AssignSubjectTeachersRequest[],
    callback?: () => void,
  ) => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        SubjectRestControllerService.updateSubjectTeachersUsingPut({
          requests,
        }),
      );
      stopLoading();
      Notify('Teacher(s) assigned successfully', { status: 'success' });
      callback?.();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  return {
    assignSubjectTeachers,
    loading,
  };
};

export default useSubjectTeacherAssign;
