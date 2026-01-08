import { Notify } from '@flexisaf/flexibull2';
import { ClassInformationDto, ClassMemberRestControllerService } from 'generated';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useAssignStudent = () => {
  const { loading, startLoading, stopLoading } = useLoading();

  const assignStudent = async (
    student_ids: string[],
    classInfo: ClassInformationDto,
    callback?: () => void,
  ) => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        ClassMemberRestControllerService.assignUsingPost({
          classMemberRequest: {
            student_ids,
            class_information_dto: classInfo,
          },
        }),
      );
      callback?.();
      Notify('Student assigned successfully', { status: 'success' });
      stopLoading();
    } catch (error) {
      handleError(error);
      stopLoading();
    }
  };

  return {
    assignStudent,
    loading,
  };
};

export default useAssignStudent;
