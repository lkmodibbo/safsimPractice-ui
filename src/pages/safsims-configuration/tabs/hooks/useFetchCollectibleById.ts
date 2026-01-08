import { Notify } from '@flexisaf/flexibull2';
import {
  CollectibleStatistics,
  StudentCollectibleDto,
  StudentCollectibleRestControllerService,
} from 'generated';
import { useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';
import usePaginationWrapper from './../../../../general-hooks/usePaginationWrapper';

type FetchCollectibleByIdProps = {
  payableItemId?: string;
  termId?: string;
  studentId?: string;
};

const useFetchCollectibleById = ({
  payableItemId,
  termId,
  studentId,
}: FetchCollectibleByIdProps) => {
  const [stats, setStats] = useState<CollectibleStatistics>({});
  const [collectibleDto, setStudentCollectibleDto] = useState<StudentCollectibleDto[]>([]);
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
  } = usePaginationWrapper();

  const fetchCollectibleStats = async () => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        StudentCollectibleRestControllerService.getStatisticsUsingGet({
          // @ts-ignore
          payableItemId,
        }),
      );
      setStats(data || {});
      stopLoading();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  const fetchSingleCollectible = async () => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        StudentCollectibleRestControllerService.filterUsingGet({
          payableItemId,
          limit,
          offset,
          termId,
          studentId,
        }),
      );
      setStudentCollectibleDto(data.content || []);
      setPageable(data);
      stopLoading();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  const updateCollectible = async (dto, callback, fromFees) => {
    setButtonLoading(true);
    try {
      const data = await apiWrapper(() =>
        StudentCollectibleRestControllerService.updateStudentCollectibleUsingPut({
          dto,
        }),
      );
      if (!fromFees) {
        fetchSingleCollectible();
        fetchCollectibleStats();
      }
      setButtonLoading(false);
      callback();
      Notify(
        dto?.status === 'COLLECTED'
          ? 'Collectible issued out successfully.'
          : 'Collectible unissued out successfully',
        {
          position: 'top-right',
        },
      );
    } catch (error) {
      setButtonLoading(false);
      handleError(error);
    }
  };

  useEffect(() => {
    if (payableItemId) {
      fetchSingleCollectible();
      fetchCollectibleStats();
    }

    if (termId || studentId) {
      fetchSingleCollectible();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payableItemId, limit, offset, termId, studentId]);

  return {
    stats,
    loading,
    collectibleDto,
    buttonLoading,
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
    limit,
    offset,
    updateCollectible,
  };
};

export default useFetchCollectibleById;
