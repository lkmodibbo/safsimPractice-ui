import { ScoreEntryTimeFrameConfigRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useGetScoreEntryTimeframeConfig = ({ termId }) => {
  const [scoreEntryEnabled, setScoreEntryEnabled] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const getScoreEntryTimeframeConfig = useCallback(
    async (callback?: () => void) => {
      setLoading(true);
      try {
        const response = await apiWrapper(() =>
          ScoreEntryTimeFrameConfigRestControllerService.getUsingGet({
            termId,
          }),
        );
        setScoreEntryEnabled(response?.enabled);
        setLoading(false);
        callback?.();
      } catch (error) {
        setLoading(false);
        handleError(error);
      }
    },
    [termId],
  );

  useEffect(() => {
    if (termId) {
      getScoreEntryTimeframeConfig();
    }
  }, [termId, getScoreEntryTimeframeConfig]);

  return {
    getScoreEntryTimeframeConfig,
    loading,
    scoreEntryEnabled,
  };
};

export default useGetScoreEntryTimeframeConfig;
