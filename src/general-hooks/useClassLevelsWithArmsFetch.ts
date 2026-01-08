import { ClassLevelDto, ClassLevelRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  termId: string;
  fetch?: boolean;
}

const useClassLevelsWithArmsFetch = ({ termId, fetch = true }: IProps) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [classLevels, setClassLevels] = useState<ClassLevelDto[]>([]);

  const fetchClassLevelsWithArms = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        ClassLevelRestControllerService.getClassesWithArmInfosUsingGet({
          termId,
        }),
      );
      setClassLevels(data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, [termId]);

  useEffect(() => {
    if (termId && fetch) {
      fetchClassLevelsWithArms();
    }
  }, [fetchClassLevelsWithArms, termId, fetch]);

  return {
    loadingClassLevels: loading,
    fetchClassLevelsWithArms,
    classLevelsWithArms: classLevels,
  };
};

export default useClassLevelsWithArmsFetch;
