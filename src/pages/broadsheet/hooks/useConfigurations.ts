import { ResultGenerationConfigDto, ResultGenerationConfigRestControllerService } from 'generated';
import { useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

type configurationsProps = {
  report_template_id: any;
  id: string;
  config_name: string;
  active: boolean;
};

const useConfigurations = ({ level_id, termId }) => {
  const [loading, setLoading] = useState(false);

  const [configurations, setConfigurations] = useState<ResultGenerationConfigDto[]>([]);

  const fetchConfigurations = async () => {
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
  };

  useEffect(() => {
    if (level_id && termId) {
      fetchConfigurations();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level_id, termId]);

  return {
    configurations,
    loading,
  };
};

export default useConfigurations;
