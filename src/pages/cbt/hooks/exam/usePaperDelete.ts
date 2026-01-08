import { Notify } from '@flexisaf/flexibull2';
import { ExamRestControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IParams {
  paperId: string;
  callback?: () => void;
}

const usePaperDelete = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const deletePaper = useCallback(async ({ paperId, callback }: IParams) => {
    setLoading(true);
    try {
      await apiWrapper(() => ExamRestControllerService.deletePaperUsingDelete({ paperId }));
      setLoading(false);
      callback?.();
      Notify('Paper deleted successfully.', { status: 'success' });
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, []);

  return {
    isDeletingPaper: loading,
    deletePaper,
  };
};

export default usePaperDelete;
