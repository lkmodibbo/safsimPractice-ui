import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import { ParentSignupDto, ParentSignupRestControllerService } from 'generated';
import { useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { SelectOptionType } from 'utils/types';
import useLoading from 'utils/useLoading/useLoading';
import { handleError, returnUpdatedList } from 'utils/utils';

export type SignupRequestStatus = 'APPROVED' | 'DECLINED' | 'PENDING' | undefined;

const useParentSignupRequests = () => {
  const { loading, startLoading, stopLoading } = useLoading();
  const [signUpRequests, setSignUpRequests] = useState<ParentSignupDto[]>([]);
  const [status, setStatus] = useState<SelectOptionType>(null);

  const updateSignUpRequests = (data: ParentSignupDto) => {
    const newList = returnUpdatedList(data, signUpRequests, 'parent_id');
    setSignUpRequests([...newList]);
  };

  const {
    limit,
    offset,
    setOffset,
    setLimit,
    lastPage,
    firstPage,
    totalElements,
    totalPages,
    numberOfElements,
    setPageable,
    page,
    setPage,
    pageOptions,
    searchText,
    setSearchText,
    debouncedSearchText,
  } = usePaginationWrapper();

  const fetchRequests = async ({ offset, limit }) => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        ParentSignupRestControllerService.getParentSignupRequestsUsingGet({
          offset,
          limit,
          status: status?.value,
          search: debouncedSearchText,
        }),
      );
      setSignUpRequests(data.content || []);
      setPageable(data);
      stopLoading();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  useEffect(() => {
    fetchRequests({ offset, limit });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offset, limit, debouncedSearchText, status]);

  return {
    loading,
    signUpRequests,
    setOffset,
    setLimit,
    limit,
    totalElements,
    totalPages,
    numberOfElements,
    lastPage,
    firstPage,
    page,
    setPage,
    pageOptions,
    searchText,
    setSearchText,
    updateSignUpRequests,
    setStatus: (val) => {
      setOffset(0);
      setLimit(10);
      setStatus(val);
    },
    status,
  };
};

export default useParentSignupRequests;
