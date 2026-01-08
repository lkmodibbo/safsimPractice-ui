import {
  AssessmentConfigurationDto,
  AssessmentConfigurationRestControllerService,
} from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useGetSingleAssessment = (id: string) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [assessment, setAssessment] = useState<AssessmentConfigurationDto | null>(null);

  const fetchAssessment = useCallback(async (id: string) => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        AssessmentConfigurationRestControllerService.getAssessmentConfigUsingGet({
          assessmentFormatId: id,
        }),
      );
      setAssessment(data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, []);

  useEffect(() => {
    if (id) {
      fetchAssessment(id);
    }
  }, [fetchAssessment, id]);

  return {
    loading,
    fetchAssessment,
    assessment,
  };
};

export default useGetSingleAssessment;
