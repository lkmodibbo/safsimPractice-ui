import { Notify } from '@flexisaf/flexibull2';
import { OpenAPI } from 'generated';
import { useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

import { request } from 'generated/core/request';

const useUploadScore = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [response, setResponse] = useState<any>(null);
  const uploadScores = async ({ payload, callback }: { payload: any; callback?: () => void }) => {
    setLoading(true);
    try {
      const response = await apiWrapper(() =>
        request(OpenAPI, {
          method: 'POST',
          url: '/scores/uploads/template',
          body: payload,
          errors: {
            401: `Unauthorized`,
            403: `Forbidden`,
            404: `Not Found`,
          },
        }),
      );

      setResponse(response);
      Notify('Scores upload was successfull!', { status: 'success' });
      callback?.();
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    response,
    uploadScores,
  };
};

export default useUploadScore;
