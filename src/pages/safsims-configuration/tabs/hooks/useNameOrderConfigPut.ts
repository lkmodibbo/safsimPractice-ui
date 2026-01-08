import { Notify } from '@flexisaf/flexibull2';
import { NameOrderRequest, NameOrderRestControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useNameOrderConfigPut = () => {
  const [loadingUpdateNameOrderConfig, setLoadingUpdateNameOrderConfig] = useState<boolean>(false);

  const updateNameOrderConfig = useCallback(async ({ payload }: { payload: NameOrderRequest }) => {
    setLoadingUpdateNameOrderConfig(true);
    try {
      const response = await apiWrapper(() =>
        NameOrderRestControllerService.updateNameOrderUsingPut({
          request: payload,
        }),
      );

      setLoadingUpdateNameOrderConfig(false);
      Notify('Re-arrangement of Name Order was Updated Successfully.', { status: 'success' });
      return { success: true, response };
    } catch (error) {
      handleError(error);
      setLoadingUpdateNameOrderConfig(false);

      return { success: false, response: undefined };
    }
  }, []);

  return {
    loadingUpdateNameOrderConfig,
    updateNameOrderConfig,
  };
};

export default useNameOrderConfigPut;
