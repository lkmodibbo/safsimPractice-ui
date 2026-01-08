import { Notify } from '@flexisaf/flexibull2';
import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import {
  MessageDto,
  MessageLogDto,
  MessageLogRestControllerService,
  MessageRestControllerService,
  OpenAPI,
} from 'generated';
import { request } from 'generated/core/request';
import { useCallback, useEffect, useState } from 'react';
import { useDebounce } from 'use-debounce';
import { school_id } from 'utils/constants';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

// interface IProps {
//   classLevelId: string;
// }

export const useNotificationGet = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [content, setContent] = useState<MessageDto[]>([]);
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
    searchText,
    setSearchText,
    debouncedSearchText,
  } = usePaginationWrapper();

  const fetchNotification = useCallback(async () => {
    setLoading(true);
    try {
      const queryParams = {
        xTenantId: school_id,
        offset,
        limit,
        search: debouncedSearchText,
      };
      const data = await apiWrapper(() =>
        MessageRestControllerService.getScheduledMessagesUsingGet(queryParams),
      );
      setLoading(false);
      setContent(data.content || []);
      setPageable(data);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, [offset, limit, setPageable, debouncedSearchText]);

  useEffect(() => {
    fetchNotification();
  }, [fetchNotification, fetch, debouncedSearchText]);

  const reset = () => {
    setOffset(0);
    setSearchText('');
    refetch();
  };

  return {
    isLoading: loading,
    notificationContent: content,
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
    refetch,
    reset,
  };
};

export const useOutboxGet = () => {
  const [searchText, setSearchText] = useState<string>('');
  const [debouncedSearchText] = useDebounce(searchText, 300);
  const [loading, setLoading] = useState<boolean>(false);
  const [content, setContent] = useState<MessageDto[]>([]);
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
  } = usePaginationWrapper();

  const fetchOutbox = useCallback(async () => {
    setLoading(true);
    try {
      const queryParams = {
        xTenantId: school_id,
        offset,
        limit,
        title: debouncedSearchText,
      };
      const data = await apiWrapper(() =>
        MessageRestControllerService.getSentMessagesUsingGet(queryParams),
      );
      setLoading(false);
      setContent(data.content || []);
      setPageable(data);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, [offset, limit, setPageable, debouncedSearchText]);

  useEffect(() => {
    fetchOutbox();
  }, [fetchOutbox, fetch]);

  const reset = () => {
    setOffset(0);
    setSearchText('');
    refetch();
  };

  return {
    isLoading: loading,
    outboxContent: content,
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
    refetch,
    reset,
  };
};

export const useNotificationPost = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [content, setContent] = useState<MessageDto>({});

  const createNotification = useCallback(async (payload: FormData) => {
    setLoading(true);
    try {
      // const response = await apiWrapper(() =>
      //   MessageRestControllerService.createMessageUsingPost({
      //     attachments: payload,
      //     xTenantId: school_id,
      //   }),
      // );

      const response = await apiWrapper(() =>
        request(OpenAPI, {
          method: 'POST',
          url: '/messages',
          headers: {
            'X-TENANT-ID': school_id,
          },
          body: payload,
          errors: {
            401: `Unauthorized`,
            403: `Forbidden`,
            404: `Not Found`,
          },
        }),
      );
      Notify(`Notification has been successfully created`, {
        status: 'success',
        position: 'top-right',
      });
      setContent(response as MessageDto);
      setLoading(false);
      return { success: true, response };
    } catch (error) {
      setLoading(false);
      handleError(error);
      return { success: false, error };
    }
  }, []);

  return {
    loadingCreate: loading,
    responseContent: content,
    createNotification,
  };
};

export const useNotificationPut = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [content, setContent] = useState<MessageDto>({});

  const editNotification = useCallback(async (payload: FormData) => {
    setLoading(true);
    try {
      // const response = await apiWrapper(() =>
      //   MessageRestControllerService.updateMessageUsingPut({ updateMessageRequest: payload }),
      // );
      const response = await apiWrapper(() =>
        request(OpenAPI, {
          method: 'PUT',
          url: '/messages',
          headers: {
            'X-TENANT-ID': school_id,
          },
          body: payload,
          errors: {
            401: `Unauthorized`,
            403: `Forbidden`,
            404: `Not Found`,
          },
        }),
      );
      Notify(`Notification has been successfully edited`, {
        status: 'success',
        position: 'top-right',
      });
      setContent(response as MessageDto);
      setLoading(false);
      return { success: true, response };
    } catch (error) {
      setLoading(false);
      handleError(error);
      return { success: false, error };
    }
  }, []);

  return {
    loadingEdit: loading,
    responseContent: content,
    editNotification,
  };
};

export const useNotificationSingleGet = () => {
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState<MessageDto | null>(null);

  const fetchNotificationSingle = useCallback(
    async ({ notificationId }: { notificationId: string }) => {
      setLoading(true);
      try {
        const response = await apiWrapper(() =>
          MessageRestControllerService?.getMessageUsingGet({ messageId: notificationId }),
        );
        setContent(response);
        setLoading(false);
        return { success: true, response };
      } catch (error) {
        setLoading(false);
        setContent(null);
        handleError(error);
        return { success: false };
      }
    },
    [],
  );
  return {
    loading,
    notificationData: content,
    fetchNotificationSingle,
  };
};

export const useDeliveryReportGet = ({ messageId, batchId }) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [content, setContent] = useState<MessageLogDto[]>([]);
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
    searchText,
    setSearchText,
    debouncedSearchText,
  } = usePaginationWrapper();

  const fetchDeliveryReport = useCallback(async () => {
    setLoading(true);
    try {
      const queryParams = {
        xTenantId: school_id,
        offset,
        limit,
        messageId,
        batchId,
      };

      const data = await apiWrapper(() =>
        MessageLogRestControllerService.getMessageLogsUsingGet(queryParams),
      );
      setLoading(false);
      setContent(data.content || []);
      setPageable(data);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, [offset, limit, setPageable, messageId, batchId]);

  useEffect(() => {
    fetchDeliveryReport();
  }, [fetchDeliveryReport, fetch, debouncedSearchText]);

  const reset = () => {
    setOffset(0);
    setSearchText('');
    refetch();
  };

  return {
    isLoading: loading,
    deliveryContent: content,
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
    refetch,
    reset,
  };
};
