import { Notify } from '@flexisaf/flexibull2';
import { PayableItemDto, PayableItemRestControllerService } from 'generated';
import { useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';
import usePaginationWrapper from './../../../../general-hooks/usePaginationWrapper';

const useCollectibles = () => {
  const [collectibles, setCollectibles] = useState<PayableItemDto[]>([]);
  const { loading, startLoading, stopLoading } = useLoading();
  const [buttonLoading, setButtonLoading] = useState<boolean>(false);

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

  const fetchCollectibles = async () => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        PayableItemRestControllerService.getPayableItemsUsingGet({
          search: debouncedSearchText,
        }),
      );
      setCollectibles(data || []);
      stopLoading();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  const createCollectibles = async (payableItemRequest, callback) => {
    setButtonLoading(true);
    try {
      const data = await apiWrapper(() =>
        PayableItemRestControllerService.createPayableItemUsingPost({
          payableItemRequest,
        }),
      );
      setButtonLoading(false);
      Notify('Collectible added successfully.', { position: 'top-right' });
      fetchCollectibles();
      callback();
    } catch (error) {
      setButtonLoading(false);
      handleError(error);
    }
  };

  const editCollectibles = async (payableItemRequest, callback) => {
    setButtonLoading(true);
    try {
      const data = await apiWrapper(() =>
        PayableItemRestControllerService.updatePayableItemUsingPut({
          payableItemDto: payableItemRequest,
        }),
      );
      setButtonLoading(false);
      Notify('Collectible edited successfully.', { position: 'top-right' });
      fetchCollectibles();
      callback();
    } catch (error) {
      setButtonLoading(false);
      handleError(error);
    }
  };
  const deleteCollectibles = async (id, callback) => {
    setButtonLoading(true);
    try {
      const data = await apiWrapper(() =>
        PayableItemRestControllerService.deletePayableItemUsingDelete({
          id,
        }),
      );
      setButtonLoading(false);
      Notify('Collectible deleted successfully.', { position: 'top-right' });
      fetchCollectibles();
      callback();
    } catch (error) {
      setButtonLoading(false);
      handleError(error);
    }
  };

  useEffect(() => {
    fetchCollectibles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offset, limit, debouncedSearchText]);

  return {
    collectibles: collectibles.filter((item) => item.collectible),
    loading,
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
    setSearchText,
    searchText,
    createCollectibles,
    editCollectibles,
    deleteCollectibles,
    buttonLoading,
  };
};

export default useCollectibles;
