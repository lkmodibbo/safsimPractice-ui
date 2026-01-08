import { AssignUserRoleRequest, RoleRestControllerService } from 'generated';
import { school_id } from 'utils/constants';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useAssignUserRole = () => {
  const { loading, startLoading, stopLoading } = useLoading();

  const assignRole = async (payload: AssignUserRoleRequest, callback?: () => void) => {
    startLoading();
    try {
      const response = await apiWrapper(() =>
        RoleRestControllerService.assignUserRolesUsingPut({
          request: payload,
          xTenantId: school_id,
        }),
      );
      callback?.();
      stopLoading();
      return { success: true, response };
    } catch (error) {
      stopLoading();
      handleError(error);
      return { success: false };
    }
  };

  return {
    assignRole,
    loading,
  };
};

export default useAssignUserRole;
