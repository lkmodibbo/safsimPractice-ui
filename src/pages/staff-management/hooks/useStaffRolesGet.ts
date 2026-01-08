import { StaffRestControllerService, UserResponse } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { school_id } from 'utils/constants';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useStaffRolesGet = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [staffRoles, setStaffRoles] = useState<UserResponse[]>([]);
  const [fetch, setFetch] = useState<number>(0);

  const refetch = () => setFetch((prev) => prev + 1);

  const fetchStaffRoles = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        StaffRestControllerService.fetchAllStaffWithRoleByOrganisationUsingGet({
          organisationName: school_id,
        }),
      );
      setStaffRoles(data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, []);

  useEffect(() => {
    fetchStaffRoles();
  }, [fetchStaffRoles, fetch]);

  return {
    staffRoles,
    loadingStaffRoles: loading,
    fetchStaffRoles,
    refetch,
  };
};

export default useStaffRolesGet;
