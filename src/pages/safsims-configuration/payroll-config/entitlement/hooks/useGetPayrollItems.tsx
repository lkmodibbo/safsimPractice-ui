import { PayrollItemControllerService, PayrollItemDto } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useGetPayrollItems = ({ type }: { type: 'ENTITLEMENT' | 'DEDUCTION' }) => {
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

  const fetchPayrollItems = useCallback(async () => {
    setLoading(true);
    try {
      if (type === 'ENTITLEMENT') {
        const entitlement_data = await apiWrapper(() =>
          PayrollItemControllerService.getAllEntitlementsUsingGet(),
        );
        setItems(entitlement_data);
      }
      if (type === 'DEDUCTION') {
        const deduction_data = await apiWrapper(() =>
          PayrollItemControllerService.getAllDeductionsUsingGet(),
        );
        setItems(deduction_data);
      }
    } catch (error) {
      setItems([]);
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, [type]);

  // Fetch on mount and whenever dependencies change
  useEffect(() => {
    fetchPayrollItems();
  }, [fetchPayrollItems, fetch]);

  return {
    loadingFetch: loading,
    fetchPayrollItems,
    refetch,
    items,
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

export default useGetPayrollItems;
