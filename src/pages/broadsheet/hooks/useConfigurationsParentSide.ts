import { ResultGenerationConfigDto, ResultGenerationConfigRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

type configurationsProps = {
  report_template_id: any;
  id: string;
  config_name: string;
  active: boolean;
};

const useConfigurations = ({ level_id, student_id, termId }) => {
  const [loading, setLoading] = useState(false);

  const [configurations, setConfigurations] = useState<ResultGenerationConfigDto[]>([]);

  const fetchConfigurations = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        ResultGenerationConfigRestControllerService.getClassLevelConfigsUsingGet({
          classLevelId: level_id,
          termId: termId,
        }),
      );
      setConfigurations(data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, [level_id, termId]);

  useEffect(() => {
    setConfigurations([]);
    if (level_id && student_id && termId) {
      fetchConfigurations();
    }
  }, [student_id, termId, level_id, fetchConfigurations]);

  return {
    configurations,
    loading,
  };
};

export default useConfigurations;
