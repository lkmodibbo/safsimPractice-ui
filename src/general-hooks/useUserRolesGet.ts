import { RoleRestControllerService } from 'generated';
import { UmsRoleResponse } from 'generated/models/UmsRoleResponse';
import { useCallback, useEffect, useState } from 'react';
import { school_id } from 'utils/constants';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  id?: string;
}

const useUserRolesGet = ({ id }: IProps) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [roles, setRoles] = useState<UmsRoleResponse[]>([]);

  const [refetch, setRefetch] = useState(0);
  const onRefetch = useCallback(() => setRefetch((prev) => prev + 1), []);

  const fetchUserRoles = async (id: string) => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        RoleRestControllerService.getUserRolesUsingGet({
          userId: id,
          xTenantId: school_id,
        }),
      );
      setRoles(data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  };

  useEffect(() => {
    if (id) {
      fetchUserRoles(id);
    }
  }, [id, refetch]);

  return {
    roles,
    loadingRoles: loading,
    onRefetch,
  };
};

export default useUserRolesGet;
