import {
  ClassLevelSubjectGradeComparativeAnalysisResponse,
  StudentResultRestControllerService,
} from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useGradeAnalysis = ({ termId, classLevelId }) => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [gradeAnalysis, setGradeAnalysis] = useState<
    ClassLevelSubjectGradeComparativeAnalysisResponse[]
  >([]);

  const fetchGradeAnalysis = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await apiWrapper(() =>
        StudentResultRestControllerService.getSubjectGradeComparativeAnalysisUsingGet({
          classLevelId,
          termId,
        }),
      );
      setGradeAnalysis(data);
      setIsLoading(false);
    } catch (error) {
      handleError(error);
      setIsLoading(false);
    }
  }, [classLevelId, termId]);

  useEffect(() => {
    if (termId) {
      fetchGradeAnalysis();
    }
  }, [fetchGradeAnalysis, termId, classLevelId]);

  return {
    gradeAnalysisLoading: isLoading,
    gradeAnalysis,
  };
};

export default useGradeAnalysis;
