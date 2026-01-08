import { ClassLevelDto, ClassLevelRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  termId: string;
}

const useClassLevelsStudentCountFetch = ({ termId }: IProps) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [classLevelsWithStudentCount, setLevels] = useState<ClassLevelDto[]>([]);

  const fetchClassLevels = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        ClassLevelRestControllerService.getClassesWithStudentCountUsingGet({
          termId,
        }),
      );
      setLevels(data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, [termId]);

  useEffect(() => {
    fetchClassLevels();
  }, [fetchClassLevels]);

  return {
    classLevelsWithStudentCount,
    loading,
  };
};

export default useClassLevelsStudentCountFetch;
