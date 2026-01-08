import { StaffDto, StaffRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  id?: string;
}

const useStaffGet = ({ id }: IProps) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [staff, setStaff] = useState<StaffDto>();
  const [fetch, setFetch] = useState<number>(0);

  const refetchStaff = () => setFetch((prev) => prev + 1);

  const fetchStaff = useCallback(async (id: string) => {
    setLoading(true);
    try {
      const response = await apiWrapper(() => StaffRestControllerService.getStaffUsingGet({ id }));
      setStaff(response);
      setLoading(false);
      return { success: true, data: response };
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, []);

  useEffect(() => {
    if (id) {
      fetchStaff(id);
    }
  }, [id, fetch, fetchStaff]);

  return {
    loadingStaff: loading,
    staff,
    refetchStaff,
    fetchStaff,
  };
};

export default useStaffGet;
