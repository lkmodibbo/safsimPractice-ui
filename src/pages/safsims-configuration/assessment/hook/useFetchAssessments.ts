import {
  AssessmentConfigurationDto,
  AssessmentConfigurationRestControllerService,
} from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useFetchAssessments = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [listOfAssessments, setListOfAssessments] = useState<AssessmentConfigurationDto[]>([]);

  const fetchAssessments = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        AssessmentConfigurationRestControllerService.getAssessmentConfigsUsingGet(),
      );
      setListOfAssessments(data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, []);

  useEffect(() => {
    fetchAssessments();
  }, [fetchAssessments]);

  return {
    loading,
    fetchAssessments,
    listOfAssessments,
  };
};

export default useFetchAssessments;
