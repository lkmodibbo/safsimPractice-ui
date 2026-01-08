import useConfigurations from 'pages/broadsheet/hooks/useConfigurationsParentSide';
import { useEffect, useMemo, useState } from 'react';

type IProps = {
  level_id: string;
  studentId: string;
  termId: string;
};

const useFilteredConfig = ({ level_id, studentId, termId }: IProps) => {
  const { configurations, loading: configLoading } = useConfigurations({
    level_id,
    student_id: studentId,
    termId,
  });

  const initialConfig = useMemo(() => {
    return configurations.find((config) => config?.visible_to_parents);
  }, [configurations]);

  const [filteredConfig, setFilteredConfig] = useState(initialConfig);

  useEffect(() => {
    setFilteredConfig(initialConfig);
  }, [initialConfig]);

  return { configurations, filteredConfig, setFilteredConfig, configLoading };
};

export default useFilteredConfig;
