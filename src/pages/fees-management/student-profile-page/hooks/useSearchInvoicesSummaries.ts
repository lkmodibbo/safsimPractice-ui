import { StudentInvoiceSummaryDto, StudentInvoiceSummaryRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';

import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';
import useDebounce from './useDebounce';

const useSearchInvoicesSummaries = ({ termId, offset, limit }) => {
  const [dataLoading, setDataLoading] = useState<boolean>(false);
  const [searchData, setSearchData] = useState<StudentInvoiceSummaryDto[]>();
  const [search, setSearch] = useState('');

  const debouncedSearch = useDebounce(search, 500);

  const fetchSearchSummaries = useCallback(async (termId, debouncedSearch) => {
    setDataLoading(true);
    try {
      const data = await apiWrapper(() =>
        StudentInvoiceSummaryRestControllerService.getAllByTermPagedUsingGet({
          termId,
          search: debouncedSearch,
          offset,
          limit,
        }),
      );
      setSearchData(data.content);
      setDataLoading(false);
    } catch (error) {
      setDataLoading(false);
      handleError(error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (debouncedSearch) {
      fetchSearchSummaries(termId, debouncedSearch);
    } else {
      setSearchData([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, termId]);

  return {
    searchData,
    dataLoading,
    fetchSearchSummaries,
    setSearch,
  };
};

export default useSearchInvoicesSummaries;
