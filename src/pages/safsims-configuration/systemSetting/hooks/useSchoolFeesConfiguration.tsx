import { Notify } from '@flexisaf/flexibull2';
import { SchoolFeesConfigurationRestControllerService, UpdateFeesConfigRequest } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export const useSchoolFeesConfig = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const saveSchoolFeesConfig = useCallback(async (payload: UpdateFeesConfigRequest) => {
    setLoading(true);
    try {
      const response = await apiWrapper(() =>
        SchoolFeesConfigurationRestControllerService.updateFeesConfigUsingPut({ request: payload }),
      );

      Notify(`School fees configuration settings saved successfully.`, {
        status: 'success',
        position: 'top-right',
      });
      setLoading(false);
      return { success: true, response };
    } catch (error) {
      setLoading(false);
      handleError(error);
      return { success: false, error };
    }
  }, []);

  return {
    loadingUpdate: loading,
    saveSchoolFeesConfig,
  };
};
