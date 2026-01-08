import { Notify } from '@flexisaf/flexibull2';
import { PesapalKeysDto, PesapalRestControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { school_id } from 'utils/constants';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export const usePesapalPost = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const createPesapalAction = useCallback(async (payload: PesapalKeysDto) => {
    setLoading(true);
    try {
      const response = await apiWrapper(() =>
        PesapalRestControllerService.createPesapalKeysUsingPost({
          dto: payload,
          xTenantId: school_id,
        }),
      );

      Notify(`Pesapal Keys is successfully saved.`, {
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
    loadingCreate: loading,
    createPesapalAction,
  };
};

export const usePesapalKeyGet = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [content, setContent] = useState<PesapalKeysDto>();

  const fetchPesapalKey = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiWrapper(() =>
        PesapalRestControllerService.getPesapalKeysUsingGet({
          xTenantId: school_id,
        }),
      );
      setLoading(false);
      setContent(response);

      return { success: true, response };
    } catch (error) {
      setLoading(false);
      handleError(error);
      return { success: false, error };
    }
  }, []);

  return {
    loadingKeys: loading,
    fetchPesapalKey,
    pesapalKeys: content,
  };
};
