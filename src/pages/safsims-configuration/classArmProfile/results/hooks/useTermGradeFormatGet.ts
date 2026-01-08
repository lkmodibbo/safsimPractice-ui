import { GradeGroupDto, GradingRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentTerm } from 'redux/configuration/selector';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useTermGradeFormatGet = () => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [gradeFormats, setGradeFormats] = useState<GradeGroupDto[]>([]);

  const termId = useSelector(selectCurrentTerm);

  const getGradeFormat = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await apiWrapper(() =>
        GradingRestControllerService.getTermGradingConfigurationUsingGet({
          termId,
        }),
      );
      setGradeFormats(data);
      setIsLoading(false);
    } catch (error) {
      setIsLoading(false);
      handleError(error);
    }
  }, [termId]);

  useEffect(() => {
    getGradeFormat();
  }, [termId, getGradeFormat]);

  return {
    isLoading,
    gradeFormats,
    getGradeFormat,
  };
};

export default useTermGradeFormatGet;
