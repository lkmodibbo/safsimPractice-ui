import { Notify } from '@flexisaf/flexibull2';
import {
  ParentResultViewConfigControllerService,
  ParentResultViewConfigDto,
  UpdateParentResultViewConfigRequest,
} from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useResultViewConfig = () => {
  const [loadingFetch, setLoadingFetch] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);
  const [config, setConfig] = useState<ParentResultViewConfigDto>();

  const fetchResultViewConfig = useCallback(async ({ termId }: { termId: string }) => {
    setLoadingFetch(true);
    try {
      const response = await apiWrapper(() =>
        ParentResultViewConfigControllerService.findByTermUsingGet({ termId }),
      );
      setConfig(response);
      setLoadingFetch(false);
      return { success: true, response };
    } catch (error) {
      handleError(error);
      setLoadingFetch(false);
      return { success: false };
    }
  }, []);

  const putResultViewConfig = useCallback(async (payload: UpdateParentResultViewConfigRequest) => {
    setLoadingSave(true);
    try {
      const response = await apiWrapper(() =>
        ParentResultViewConfigControllerService.updateResultViewConfigUsingPut({
          request: payload,
        }),
      );
      setLoadingSave(false);
      Notify('Parent result view config is successfully updated.');
      return { success: true, response };
    } catch (error) {
      handleError(error);
      setLoadingSave(false);
      return { success: false };
    }
  }, []);

  return {
    loadingFetch,
    resultViewConfig: config,
    fetchResultViewConfig,
    loadingSave,
    putResultViewConfig,
  };
};

export default useResultViewConfig;
