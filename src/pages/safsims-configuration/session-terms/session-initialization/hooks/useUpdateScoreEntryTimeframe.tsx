import { Notify } from '@flexisaf/flexibull2';
import {
  ScoreEntryTimeFrameConfigRequest,
  ScoreEntryTimeFrameConfigRestControllerService,
} from 'generated';
import { useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useUpdateScoreEntryTimeframeConfig = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const updateScoreEntryTimeframeConfig = async (
    payload: ScoreEntryTimeFrameConfigRequest,
    callback?: () => void,
  ) => {
    setLoading(true);
    try {
      await apiWrapper(() =>
        ScoreEntryTimeFrameConfigRestControllerService.updateUsingPut5({
          requests: payload,
        }),
      );
      setLoading(false);
      callback?.();
      Notify('Your changes have been saved', { status: 'success' });
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  };

  return {
    updateScoreEntryTimeframeConfig,
    loading,
  };
};

export default useUpdateScoreEntryTimeframeConfig;
