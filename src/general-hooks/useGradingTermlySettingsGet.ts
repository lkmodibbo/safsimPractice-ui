import { GradeGroupDto, GradingRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

interface IProps {
  termId?: string;
}

const useGradingTermlySettingsGet = ({ termId }: IProps) => {
  const { loading, startLoading, stopLoading } = useLoading();
  const [gradeSettings, setGradeSettings] = useState<GradeGroupDto[]>([]);

  const fetchSettings = useCallback(
    async (termId: string) => {
      startLoading();
      try {
        const data = await apiWrapper(() =>
          GradingRestControllerService.getTermGradingConfigurationUsingGet({
            termId,
          }),
        );
        stopLoading();
        setGradeSettings(data);
      } catch (error) {
        stopLoading();
        handleError(error);
      }
    },
    [startLoading, stopLoading],
  );

  useEffect(() => {
    if (termId) {
      fetchSettings(termId);
    }
  }, [fetchSettings, termId]);

  return {
    gradeSettings,
    loading,
  };
};

export default useGradingTermlySettingsGet;
