import { StudentResultRestControllerService, TranscriptDto } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  armId?: string;
  classLevelId?: string;
  studentId: string;
  resultConfigId?: string;
}

const useTranscriptGet = ({ armId, classLevelId, studentId, resultConfigId }: IProps) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [transcript, setSetTranscript] = useState<TranscriptDto[]>([]);

  const fetchTranscript = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        StudentResultRestControllerService.generateTranscriptDataUsingGet({
          studentId,
        }),
      );
      setSetTranscript(data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, [studentId]);

  useEffect(() => {
    if (armId && classLevelId && studentId) {
      fetchTranscript();
    }
  }, [armId, classLevelId, studentId, resultConfigId, fetchTranscript]);

  return {
    transcript,
    loadingTranscript: loading,
  };
};

export default useTranscriptGet;
