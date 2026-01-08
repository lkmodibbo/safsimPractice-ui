import { ClassLevelDto, ClassLevelRestControllerService } from 'generated';
import { useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useClassLevel = ({ id }: { id?: string }) => {
  const [loadingClassLevel, setLoadingClassLevel] = useState<boolean>(false);
  const [classLevelInfo, setClassLevelInfo] = useState<ClassLevelDto | undefined>(undefined);

  useEffect(() => {
    const fetchClassLevel = async () => {
      setLoadingClassLevel(true);
      try {
        const response = await apiWrapper(() =>
          ClassLevelRestControllerService.getClassLevelUsingGet({
            id: id as string,
          }),
        );
        setClassLevelInfo(response);
        setLoadingClassLevel(false);
      } catch (error) {
        handleError(error);
      }
    };

    fetchClassLevel();
  }, [id]);

  return {
    loadingClassLevel,
    classLevelInfo,
  };
};

export default useClassLevel;
