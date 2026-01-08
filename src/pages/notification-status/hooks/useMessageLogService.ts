import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import { MessageLogRestControllerService, Page_MessageLogDto_ } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useMessageLogService = (status, userType, channel, dateDataRange) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [messageLog, setMessageLog] = useState<Page_MessageLogDto_>({});

  type queryParamsTypes = {
    channelType: undefined;
    maxDate: string;
    minDate: string;
    pageIndex: number;
    pageSize: number;
    search: string;
    status: 'UNKNOWN';
    userType: undefined;
  };

  const {
    limit,
    offset,
    setLimit,
    setOffset,
    totalElements,
    setPageable,
    page,
    pageOptions,
    searchText,
    setSearchText,
    debouncedSearchText,
  } = usePaginationWrapper();

  const fetchMessageLog = useCallback(async () => {
    setLoading(true);
    try {
      const queryParams: queryParamsTypes = {
        channelType: channel.value,
        minDate: dateDataRange[0],
        maxDate: dateDataRange[1],
        pageIndex: offset,
        pageSize: limit,
        search: debouncedSearchText,
        status: status.value,
        userType: userType.value,
      };
      const data = await apiWrapper(() =>
        MessageLogRestControllerService.getMessageLogsUsingGet(queryParams),
      );
      setMessageLog(data);
      setPageable(data);

      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, [setPageable, debouncedSearchText, status, userType, channel, dateDataRange, limit, offset]);

  useEffect(() => {
    fetchMessageLog();
  }, [fetchMessageLog]);

  return {
    loading,
    messageLog,
    searchText,
    limit,
    setSearchText,
    setLimit,
    setOffset,
    page,
    totalElements,
    pageOptions,
  };
};

export default useMessageLogService;
