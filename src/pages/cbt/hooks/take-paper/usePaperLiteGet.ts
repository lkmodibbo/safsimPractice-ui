import { ExamRestControllerService, PaperLiteDto } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  paperId: string;
}

const usePaperLiteGet = ({ paperId }: IProps) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [testPaper, setPaper] = useState<PaperLiteDto | undefined>();
  const [fetch, setFetch] = useState<number>(0);

  const refetch = () => setFetch((prev) => prev + 1);

  const fetchPaper = useCallback(async (paperId: string) => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        ExamRestControllerService.getLitePaperUsingGet({
          paperId,
        }),
      );
      setPaper(data);
      setLoading(false);
    } catch (error) {
      handleError(error);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (paperId) {
      fetchPaper(paperId);
    }
  }, [paperId, fetchPaper, fetch]);

  return {
    paperLite: testPaper,
    loadingPaperLite: loading,
    refetch,
  };
};

export default usePaperLiteGet;
