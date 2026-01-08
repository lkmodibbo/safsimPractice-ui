import { Notify } from '@flexisaf/flexibull2';
import { CreatePaperRequest, ExamRestControllerService, PaperDto } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface data {
  createPaperRequest: CreatePaperRequest;
  examId: any;
  callback?: (paper: PaperDto) => void;
}

const useAddPaper = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const addPaper = useCallback(async ({ createPaperRequest, examId, callback }: data) => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        ExamRestControllerService.addPaperUsingPost({
          createPaperRequest,
          examId,
        }),
      );
      setLoading(false);
      Notify('Paper added successfully.', { status: 'success' });
      callback?.(data);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, []);

  return {
    isAddingPaper: loading,
    addPaper,
  };
};

export default useAddPaper;
