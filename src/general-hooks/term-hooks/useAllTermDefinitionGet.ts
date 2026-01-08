import { SchoolTermDefinitionDto, SchoolTermDefinitionRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export const useAllTermDefinitionGet = () => {
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState<SchoolTermDefinitionDto[]>([]);

  const fetchAllTermDefinitions = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiWrapper(() =>
        SchoolTermDefinitionRestControllerService.getAllDefinitionsUsingGet(),
      );
      setContent(response);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, []);

  useEffect(() => {
    fetchAllTermDefinitions();
  }, [fetchAllTermDefinitions]);

  return {
    loading,
    termDefinition: content,
  };
};
