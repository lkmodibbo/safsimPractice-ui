import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import { InventoryItemControllerService, InventoryItemIssueOutHistoryResponse } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface UseGetItemIssueOutHistoryProps {
  itemId: string;
  startDate?: string;
  endDate?: string;
  userType?: 'PARENT' | 'STAFF' | 'STUDENT';
}

const useGetItemIssueOutHistory = ({
  itemId,
  startDate,
  endDate,
  userType,
}: UseGetItemIssueOutHistoryProps) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [issueOutData, setIssueOutData] = useState<InventoryItemIssueOutHistoryResponse[] | null>(
    [],
  );
  const [fetch, setFetch] = useState<number>(0);
  const refetch = () => setFetch((prev) => prev + 1);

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
    debouncedSearchText,
    searchText,
    setSearchText,
  } = usePaginationWrapper();

  const fetchIssueOutData = useCallback(async () => {
    if (!itemId) return;

    setLoading(true);
    try {
      const response = await apiWrapper(() =>
        InventoryItemControllerService.getItemIssueOutHistoryUsingGet({
          itemId,
          startDate,
          endDate,
          userType,
          limit,
          offset,
          search: debouncedSearchText,
        }),
      );

      setIssueOutData(response?.content || []);
      setPageable(response);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, [itemId, startDate, endDate, userType, limit, offset, debouncedSearchText, setPageable]);

  useEffect(() => {
    fetchIssueOutData();
  }, [fetchIssueOutData, fetch]);

  return {
    loading,
    issueOutData,
    refetch,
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
    debouncedSearchText,
    searchText,
    setSearchText,
  };
};

export default useGetItemIssueOutHistory;
