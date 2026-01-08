import { TermDto, TermRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

// interface Props {
//   enabled?: boolean;
//   sessionId?: string;
// }

// const useGetTermsBySession = ({ enabled = true, sessionId }: Props) => {
//   const { data: terms = [], loading } = useGetRequest({
//     service: TermRestControllerService.getTermsBySessionUsingGet,
//     tag: 'TermRestControllerService',
//     payload: undefined,
//     enabled: sessionId ? enabled : false,
//   });

//   return {
//     terms,
//     loading,
//   };
// };

const useGetTermsBySession = ({ sessionId }) => {
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState<TermDto[]>([]);

  const fetchAllTermsBySessionId = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiWrapper(() =>
        TermRestControllerService.getTermsBySessionUsingGet({ sessionId }),
      );
      setContent(response);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, [sessionId]);

  useEffect(() => {
    fetchAllTermsBySessionId();
  }, [fetchAllTermsBySessionId]);

  return {
    loading,
    fetchAllTermsBySessionId,
    terms: content,
  };
};

export default useGetTermsBySession;
