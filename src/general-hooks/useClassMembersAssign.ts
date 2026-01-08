import { Notify } from '@flexisaf/flexibull2';
import { ClassMemberRequest, ClassMemberRestControllerService } from 'generated';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useClassMembersAssign = () => {
  const { loading, startLoading, stopLoading } = useLoading();

  const assignClassMembers = async (
    classMemberRequest: ClassMemberRequest,
    callback?: () => void,
  ) => {
    startLoading();
    try {
      await apiWrapper(() =>
        ClassMemberRestControllerService.assignUsingPost({
          classMemberRequest,
        }),
      );
      stopLoading();
      Notify('Class member(s) assigned successfully.', { status: 'success' });
      callback?.();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  return {
    assignClassMembers,
    loading,
  };
};

export default useClassMembersAssign;
