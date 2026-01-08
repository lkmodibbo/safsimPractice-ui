import { SessionDto, SessionRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useAllSessionGet = () => {
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState<SessionDto[]>([]);

  const fetchAllSessions = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiWrapper(() =>
        SessionRestControllerService.getAllSessionsUsingGet(),
      );
      setContent(response);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, []);

  useEffect(() => {
    fetchAllSessions();
  }, [fetchAllSessions]);

  return {
    loading,
    fetchAllSessions,
    sessions: content,
  };
};

export default useAllSessionGet;
