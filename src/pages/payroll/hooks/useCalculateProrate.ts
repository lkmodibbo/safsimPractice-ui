import { Notify } from '@flexisaf/flexibull2';
import {
  CalculateProrateRequest,
  ProrateCalculationResponse,
  ProrateCalculatorControllerService,
} from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useCalculateProrate = () => {
  const [loading, setLoading] = useState(false);

  const calculateProrate = useCallback(
    async (
      request: CalculateProrateRequest,
      callback?: (data?: ProrateCalculationResponse) => void,
    ) => {
      setLoading(true);
      try {
        const response: ProrateCalculationResponse = await apiWrapper(() =>
          ProrateCalculatorControllerService.calculateProrateUsingPost({ request }),
        );
        callback?.(response);
        Notify('Prorate calculation successful.', { status: 'success' });
        return { success: true, data: response };
      } catch (error) {
        handleError(error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return {
    loading,
    calculateProrate,
  };
};

export default useCalculateProrate;
