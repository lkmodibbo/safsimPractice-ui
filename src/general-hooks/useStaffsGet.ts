import { StaffDto, StaffRestControllerService } from 'generated';
import { useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';
import usePaginationWrapper from './usePaginationWrapper';

export type StaffType = 'ACADEMIC' | 'NON_ACADEMIC' | undefined;

type StaffProps = {
  activeStatus?: 'ACTIVE' | 'INACTIVE';
  staffType?: 'ACADEMIC' | 'NON_ACADEMIC';
  sortBy?: string;
  sortDir?: string;
};

const useStaffsGet = ({ activeStatus, staffType, sortBy, sortDir }: StaffProps) => {
  const { startLoading, stopLoading, loading } = useLoading();
  const [staffs, setStaffs] = useState<StaffDto[]>([]);

  const {
    limit,
    offset,
    setOffset,
    setLimit,
    totalElements,
    setPageable,
    page,
    pageOptions,
    searchText,
    debouncedSearchText,
    setSearchText,
  } = usePaginationWrapper();

  const fetchStaffs = async () => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        StaffRestControllerService.getAllStaffUsingGet({
          offset,
          limit,
          search: debouncedSearchText,
          staffType,
          activeStatus,
          sortBy,
          sortDir,
        }),
      );
      setStaffs(data.content || []);
      setPageable(data);
      stopLoading();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  useEffect(() => {
    fetchStaffs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [limit, offset, staffType, activeStatus, sortBy, sortDir, debouncedSearchText]);

  return {
    staffs,
    loading,
    setOffset,
    setLimit,
    totalElements,
    page,
    pageOptions,
    staffType,
    searchText,
    setSearchText,
    limit,
  };
};

export default useStaffsGet;
