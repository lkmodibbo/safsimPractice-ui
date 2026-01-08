import {
  ProjectionConfigDto,
  ProjectionConfigRequest,
  ProjectionConfigRestControllerService,
} from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export const useProjectionConfig = () => {
  const [loadingFetch, setLoadingFetch] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);
  const [projectionConfig, setProjectionConfig] = useState<ProjectionConfigDto>({});

  const postProjectionConfig = useCallback(async (payload: ProjectionConfigRequest) => {
    setLoadingSave(true);
    try {
      const response = await apiWrapper(() =>
        ProjectionConfigRestControllerService.createUsingPost5({ request: payload }),
      );
      setLoadingSave(false);
      return { success: true, response };
    } catch (error) {
      setLoadingSave(false);
      handleError(error);
      return { success: false, response: [] };
    }
  }, []);

  const putProjectionConfig = useCallback(async (payload: ProjectionConfigDto) => {
    setLoadingSave(true);
    try {
      const response = await apiWrapper(() =>
        ProjectionConfigRestControllerService.updateUsingPut4({ request: payload }),
      );
      setLoadingSave(false);
      return { success: true, response };
    } catch (error) {
      setLoadingSave(false);
      handleError(error);
      return { success: false, response: [] };
    }
  }, []);

  const fetchProjectionConfig = useCallback(
    async ({ subjectId, classLevelId }: { subjectId: string; classLevelId: string }) => {
      setLoadingFetch(true);
      try {
        const response = await apiWrapper(() =>
          ProjectionConfigRestControllerService.getBySubjectUsingGet({ subjectId, classLevelId }),
        );
        setLoadingFetch(false);
        setProjectionConfig(response);
        return { success: true, response };
      } catch (error) {
        setLoadingFetch(false);
        handleError(error);
        return { success: false, response: [] };
      }
    },
    [],
  );

  return {
    loadingFetch,
    loadingSave,
    fetchProjectionConfig,
    projectionConfig,
    postProjectionConfig,
    putProjectionConfig,
  };
};
