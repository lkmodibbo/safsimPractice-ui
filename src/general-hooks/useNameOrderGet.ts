import { NameOrderDto, NameOrderRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { setNameOrderConfig } from 'utils/nameOrderConfig';
import { handleError } from 'utils/utils';

const useNameOrderGet = () => {
  const [loadingNameOrderConfig, setLoadingNameOrderConfig] = useState<boolean>(false);
  const [nameOrderConfiguration, setNameOrderConfiguration] = useState<NameOrderDto | undefined>(
    undefined,
  );

  const fetchNameOrder = useCallback(async () => {
    setLoadingNameOrderConfig(true);
    try {
      const response = await apiWrapper(() =>
        NameOrderRestControllerService.getNameOrderUsingGet(),
      );

      setNameOrderConfiguration(response);
      setLoadingNameOrderConfig(false);

      setNameOrderConfig({ config: response });

      return { success: true, response };
    } catch (error) {
      handleError(error);
      setLoadingNameOrderConfig(false);

      return { success: false, response: undefined };
    }
  }, []);

  useEffect(() => {
    fetchNameOrder();
  }, [fetchNameOrder]);

  return {
    loadingNameOrderConfig,
    nameOrderConfiguration,
    fetchNameOrder,
  };
};

export default useNameOrderGet;
