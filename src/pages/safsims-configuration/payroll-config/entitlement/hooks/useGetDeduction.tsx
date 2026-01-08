import { PayrollItemControllerService, PayrollItemDto } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useGetDeduction = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [items, setItems] = useState<PayrollItemDto[]>([]);
  const [fetch, setFetch] = useState<number>(0);
  const refetch = () => setFetch((prev) => prev + 1);

  // const {
  //   limit,
  //   offset,
  //   setOffset,
  //   setLimit,
  //   lastPage,
  //   firstPage,
  //   totalElements,
  //   totalPages,
  //   numberOfElements,
  //   setPageable,
  //   page,
  //   setPage,
  //   pageOptions,
  //   debouncedSearchText,
  //   searchText,
  //   setSearchText,
  // } = usePaginationWrapper();

  const fetchDeductionItems = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() => PayrollItemControllerService.getAllDeductionsUsingGet());
      // setItems(data?.content || []);
      setItems(data); // TODO : Stop using dummy data
      // setPageable(data);
    } catch (error) {
      setItems([]);
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch on mount and whenever dependencies change
  useEffect(() => {
    fetchDeductionItems();
  }, [fetchDeductionItems, fetch]);

  return {
    loadingFetch: loading,
    fetchDeductionItems,
    refetch,
    deductions: items,
    // limit,
    // offset,
    // setOffset,
    // setLimit,
    // lastPage,
    // firstPage,
    // totalElements,
    // totalPages,
    // numberOfElements,
    // setPageable,
    // page,
    // setPage,
    // pageOptions,
    // debouncedSearchText,
    // searchText,
    // setSearchText,
  };
};

export default useGetDeduction;
