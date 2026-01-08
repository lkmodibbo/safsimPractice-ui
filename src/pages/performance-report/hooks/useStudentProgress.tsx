import {
  MadrasaStudentProgressResponse,
  StudentProjectionAssessmentRestControllerService,
} from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { useDebounce } from 'use-debounce';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface UseStudentProgressProps {
  armId: string;
  classLevelId: string;
  sessionId: string;
  subjectId: string;
}

const useStudentProgress = ({
  armId,
  classLevelId,
  sessionId,
  subjectId,
}: UseStudentProgressProps) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [progress, setProgress] = useState<MadrasaStudentProgressResponse | null>(null);
  const [searchText, setSearchText] = useState<string>('');
  const [debouncedSearchText] = useDebounce(searchText, 300);

  const fetchProgress = useCallback(async () => {
    if (!armId || !classLevelId || !sessionId || !subjectId) return;

    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        StudentProjectionAssessmentRestControllerService.getStudentProgress2UsingGet({
          armId,
          classLevelId,
          sessionId,
          subjectId,
          search: debouncedSearchText,
        }),
      );
      setProgress(data);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, [armId, classLevelId, sessionId, subjectId, debouncedSearchText]);

  useEffect(() => {
    fetchProgress();
  }, [fetchProgress]);

  return {
    loading,
    progress,
    fetchProgress,
    searchText,
    setSearchText,
    setProgress,
  };
};

export default useStudentProgress;
