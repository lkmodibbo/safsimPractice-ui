import { useCallback, useState } from 'react';

import {
  CreateCumulativePercentageRequest,
  CumulativePercentageControllerService,
  CumulativePercentageDto,
} from 'generated';

import { Notify } from '@flexisaf/flexibull2';

import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useTermlyScoreConfig = () => {
  const [loadingFetch, setLoadingFetch] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);
  const [content, setContent] = useState<CumulativePercentageDto>();

  const fetchTermlyScoreConfig = useCallback(async ({ sessionId }: { sessionId: string }) => {
    setLoadingFetch(true);
    try {
      const response = await apiWrapper(() =>
        CumulativePercentageControllerService.getBySessionUsingGet({ sessionId }),
      );
      setContent(response);
      setLoadingFetch(false);
      return { success: true, response };
    } catch (error) {
      handleError(error);
      setContent(undefined);
      setLoadingFetch(false);
      return { success: false };
    }
  }, []);

  const postTermlyScoreConfig = useCallback(async (payload: CreateCumulativePercentageRequest) => {
    setLoadingSave(true);
    try {
      const response = await apiWrapper(() =>
        CumulativePercentageControllerService.createCumulativePercentageUsingPost({
          request: payload,
        }),
      );
      setLoadingSave(false);
      Notify('Termly score settings is successfully saved.');
      return { success: true, response };
    } catch (error) {
      handleError(error);
      setLoadingSave(false);
      return { success: false };
    }
  }, []);

  const putTermlyScoreConfig = useCallback(
    async (payload: { request: CreateCumulativePercentageRequest; id: string }) => {
      setLoadingSave(true);
      try {
        const response = await apiWrapper(() =>
          CumulativePercentageControllerService.updateCumulativePercentageUsingPut(payload),
        );
        setLoadingSave(false);
        Notify('Termly score settings is successfully updated.');
        return { success: true, response };
      } catch (error) {
        handleError(error);
        setLoadingSave(false);
        return { success: false };
      }
    },
    [],
  );

  return {
    fetchTermlyScoreConfig,
    loadingFetch,
    loadingSave,
    scoreConfig: content,
    putTermlyScoreConfig,
    postTermlyScoreConfig,
  };
};

export default useTermlyScoreConfig;
