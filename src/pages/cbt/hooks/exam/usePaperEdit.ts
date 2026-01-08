import { Notify } from '@flexisaf/flexibull2';
import { ExamRestControllerService, PaperDto, UpdatePaperRequest } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface data {
  request: UpdatePaperRequest;
  callback?: (paper: PaperDto) => void;
}

interface IProps {
  examId: string;
}

const usePaperEdit = ({ examId }: IProps) => {
  const [loading, setLoading] = useState<boolean>(false);

  const editPaper = useCallback(
    async ({ request, callback }: data) => {
      setLoading(true);
      try {
        const data = await apiWrapper(() =>
          ExamRestControllerService.updatePaperUsingPut({
            request,
            examId,
          }),
        );
        setLoading(false);
        Notify('Paper updated successfully.', { status: 'success' });
        callback?.(data);
      } catch (error) {
        setLoading(false);
        handleError(error);
      }
    },
    [examId],
  );

  return {
    isEditingPaper: loading,
    editPaper,
  };
};

export default usePaperEdit;
