import { Notify } from '@flexisaf/flexibull2';
import {
  SmsConfigurationProjection,
  SmsConfigurationRestControllerService,
  UpdateSmsProviderKeyRequest,
} from 'generated';
import { useCallback, useState } from 'react';
import { school_id } from 'utils/constants';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export const useSmsConfiguration = () => {
  const [loadingSave, setLoadingSave] = useState(false);
  const [loadingFetch, setLoadingFetch] = useState(false);
  const [smsProviders, setSmsProviders] = useState<SmsConfigurationProjection[]>([]);

  const fetchSmsProviders = useCallback(async () => {
    setLoadingFetch(true);
    try {
      const response = await apiWrapper(() =>
        SmsConfigurationRestControllerService.getSmsProvidersUsingGet({ xTenantId: school_id }),
      );
      setSmsProviders(response);
      setLoadingFetch(false);
      return { success: true, response };
    } catch (error) {
      handleError(error);
      setSmsProviders([]);
      setLoadingFetch(false);
      return { success: false };
    }
  }, []);

  const postSmsConfiguration = useCallback(async (payload: UpdateSmsProviderKeyRequest) => {
    setLoadingSave(true);
    try {
      const response = apiWrapper(() =>
        SmsConfigurationRestControllerService.updateSmsProviderKeysUsingPost({
          request: payload,
        }),
      );
      setLoadingSave(false);
      Notify('SMS configuration saved successfully.');
      return { success: false, response };
    } catch (error) {
      handleError(error);
      setLoadingSave(false);
      return { success: false };
    }
  }, []);

  const putSmsConfigActive = useCallback(async (id: string) => {
    setLoadingSave(true);
    try {
      const response = apiWrapper(() =>
        SmsConfigurationRestControllerService.activateSmsProviderUsingPut({
          id,
          xTenantId: school_id,
        }),
      );
      setLoadingSave(false);
      Notify('SMS configuration is set as default.');
      return { success: false, response };
    } catch (error) {
      handleError(error);
      setLoadingSave(false);
      return { success: false };
    }
  }, []);

  return {
    postSmsConfiguration,
    loadingSave,
    fetchSmsProviders,
    loadingFetch,
    smsProviders,
    putSmsConfigActive,
  };
};
